
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM


# ① モデルの準備
model_id = "Qwen/Qwen3-0.6B"

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

tokenizer = AutoTokenizer.from_pretrained(model_id)

model = AutoModelForCausalLM.from_pretrained(
    model_id,
    torch_dtype=torch.float32,
).to(device)

model.eval()


# ② 学習データ
question = "雨が降る仕組みを説明してください。"

answer = (
    "地表の水が蒸発して水蒸気になり、"
    "上空で冷やされることで小さな水滴や氷の粒になります。"
    "それらが集まって大きくなり、地上に落下すると雨になります。"
)

messages = [
    {
        "role": "user",
        "content": question,
    }
]

text = tokenizer.apply_chat_template(
    messages,
    tokenize=False,
    add_generation_prompt=True,
    enable_thinking=False,
)

inputs = tokenizer(
    text,
    return_tensors="pt",
    add_special_tokens=False,
)

inputs = {
    key: value.to(device)
    for key, value in inputs.items()
}


# ③ 文章生成用の関数
def generate_text():
    model.eval()

    with torch.inference_mode():
        generated_ids = model.generate(
            **inputs,
            max_new_tokens=100,
            do_sample=False,
        )

    new_ids = generated_ids[0, inputs["input_ids"].shape[1]:]

    return tokenizer.decode(
        new_ids,
        skip_special_tokens=True,
    )


# ④ 学習前の回答
print("--- 学習前の回答 ---")
print(generate_text())


# ⑤ 正解の回答をToken IDに変換
answer_ids = tokenizer(
    answer,
    return_tensors="pt",
    add_special_tokens=False,
)["input_ids"].to(device)

# 回答の最後にEOS Tokenを追加
eos_ids = torch.tensor(
    [[tokenizer.eos_token_id]],
    device=device,
    dtype=torch.long,
)

answer_ids = torch.cat(
    [answer_ids, eos_ids],
    dim=1,
)


# ⑥ 質問と正解の回答を結合
prompt_ids = inputs["input_ids"]

train_ids = torch.cat(
    [prompt_ids, answer_ids],
    dim=1,
)

train_attention_mask = torch.ones_like(train_ids)

prompt_length = prompt_ids.shape[1]

print("\n--- 学習データ ---")
print("質問のshape:", prompt_ids.shape)
print("正解のshape:", answer_ids.shape)
print("学習データのshape:", train_ids.shape)

print("\n--- 学習データの全文 ---")
print(
    tokenizer.decode(
        train_ids[0],
        skip_special_tokens=False,
    )
)


# ⑦ 元のParameterをすべて固定
for p in model.parameters():
    p.requires_grad_(False)


# ⑧ 学習するWeightを指定
layer = model.model.layers[27]

trainable_weight = layer.mlp.down_proj.weight

trainable_weight.requires_grad_(True)

print("\n--- 学習対象 ---")

for name, p in model.named_parameters():
    if p.requires_grad:
        print(name, p.shape, p.requires_grad)

print(
    "学習する数値の個数:",
    trainable_weight.numel(),
)


# ⑨ OptimizerとLoss関数
optimizer = torch.optim.Adam(
    [trainable_weight],
    lr=0.0001,
)

loss_fn = torch.nn.CrossEntropyLoss()


# ⑩ 学習ループ
model.train()

for step in range(1, 101):

    optimizer.zero_grad()

    # Forward
    outputs = model(
        input_ids=train_ids,
        attention_mask=train_attention_mask,
        use_cache=False,
    )

    logits = outputs.logits

    # 正解の回答を予測するLogitsだけを取得
    answer_logits = logits[
        :,
        prompt_length - 1 : -1,
        :
    ]

    # Cross Entropy Lossを計算
    loss = loss_fn(
        answer_logits.reshape(-1, answer_logits.shape[-1]),
        answer_ids.reshape(-1),
    )

    # Backward
    loss.backward()

    # Weight全体の勾配のノルム
    grad_norm = trainable_weight.grad.norm().item()

    # Weightを更新
    optimizer.step()

    if step == 1:
        print("\n--- Tensorのshape ---")
        print("logits:", logits.shape)
        print("answer_logits:", answer_logits.shape)
        print("answer_ids:", answer_ids.shape)
        print("Weightの勾配:", trainable_weight.grad.shape)

    print(
        f"Step {step:02d}: "
        f"Loss={loss.item():.6f}, "
        f"grad_norm={grad_norm:.6f}"
    )



# 学習後のToken予測を確認する
model.eval()

with torch.no_grad():
    final_logits = model(
        input_ids=train_ids,
        attention_mask=train_attention_mask,
        use_cache=False,
    ).logits

    final_answer_logits = final_logits[
        :,
        prompt_length - 1 : -1,
        :
    ]

    # 各位置で最もスコアが高いToken ID
    predicted_ids = final_answer_logits.argmax(dim=-1)

    # 正解Token IDと比較
    correct = predicted_ids == answer_ids

    final_loss = loss_fn(
        final_answer_logits.reshape(
            -1, final_answer_logits.shape[-1]
        ),
        answer_ids.reshape(-1),
    )

print("\n--- 学習後のToken予測 ---")

print("最終Loss:", final_loss.item())
print("正解Token数:", correct.sum().item())
print("全Token数:", answer_ids.numel())

print(
    "正解率:",
    correct.float().mean().item() * 100,
    "%"
)

print("\n--- 各Tokenの予測結果 ---")

for idx in range(answer_ids.shape[1]):
    target_id = answer_ids[0, idx].item()
    predicted_id = predicted_ids[0, idx].item()

    print(
        f"位置 {idx:02d}:",
        "正解:", repr(tokenizer.decode([target_id])),
        "予測:", repr(tokenizer.decode([predicted_id])),
        "一致:", target_id == predicted_id,
    )

# ⑪ 学習後の回答
print("\n--- 正解の回答 ---")
print(answer)

print("\n--- 学習後の回答 ---")
print(generate_text())
