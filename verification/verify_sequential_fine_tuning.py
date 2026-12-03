"""Run the published experiment 024 and check its data and training contracts.

Run with HF_HUB_OFFLINE=1 to use a previously cached Qwen3 model.
The example changes weights in memory only; this process never saves a model.
"""
import contextlib
import io
import json
import runpy
from pathlib import Path

import torch

ROOT = Path(__file__).resolve().parents[1]
with contextlib.redirect_stdout(io.StringIO()) as log:
    ns = runpy.run_path(str(ROOT / "public/examples/fine-tuning-sequential.py"))

model, optimizer = ns["model"], ns["optimizer"]
weight = ns["trainable_weight"]
assert ns["global_step"] == 200
assert model.model.layers[27].mlp.down_proj.weight is weight
assert [p for p in model.parameters() if p.requires_grad] == [weight]
assert optimizer.param_groups[0]["params"][0] is weight
assert len(optimizer.state) == 1
assert optimizer.state[weight]["step"].item() == 200
assert weight.shape == weight.grad.shape == (1024, 3072)
assert torch.isfinite(weight.grad).all()

results = []
model.eval()
with torch.no_grad():
    for data in ns["train_dataset"]:
        # Forward may produce a new prediction, but must not overwrite the data.
        references = {k: id(v) for k, v in data.items()}
        ids = data["answer_ids"].clone()
        answer_logits = ns["get_answer_logits"](data)
        assert {k: id(v) for k, v in data.items()} == references
        assert torch.equal(ids, data["answer_ids"])
        assert data["train_ids"].shape[0] == 1
        assert data["attention_mask"].eq(1).all()
        assert ids[0, -1].item() == ns["tokenizer"].eos_token_id
        assert answer_logits.shape[1] == ids.shape[1]
        labels = data["train_ids"].clone()
        labels[:, :data["prompt_length"]] = -100
        builtin = model(input_ids=data["train_ids"],
                        attention_mask=data["attention_mask"],
                        labels=labels, use_cache=False).loss
        manual = ns["loss_fn"](answer_logits.reshape(-1, answer_logits.shape[-1]),
                               ids.reshape(-1))
        assert torch.allclose(builtin, manual, atol=1e-5)
        predicted = answer_logits.argmax(-1)
        generated = ns["generate_text"](data["inputs"])
        results.append({
            "question": data["question"], "loss": manual.item(),
            "correct": (predicted == ids).sum().item(), "tokens": ids.numel(),
            "eos_correct": predicted[0, -1].item() == ids[0, -1].item(),
            "exact_match": generated == data["answer"],
        })

assert sum(r["tokens"] for r in results) == 160
assert all(torch.isfinite(torch.tensor(r["loss"])) for r in results)
print(json.dumps({"torch": torch.__version__, "updates": 200,
                  "results": results}, ensure_ascii=False, indent=2))
