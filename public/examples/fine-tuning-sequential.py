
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


# ② 学習データ（Dataset）
dataset = [
    {
        "question": "雨が降る仕組みを説明してください。",
        "answer": (
            "地表の水が蒸発して水蒸気になり、"
            "上空で冷やされることで小さな水滴や氷の粒になります。"
            "それらが集まって大きくなり、地上に落下すると雨になります。"
        ),
    },
    {
        "question": "なぜ空は青く見えるのですか？",
        "answer": (
            "太陽光が大気中の分子によって散乱されるためです。"
            "青い光は赤い光よりも散乱されやすいため、"
            "空は青く見えます。"
        ),
    },
    {
        "question": "なぜ海の水はしょっぱいのですか？",
        "answer": (
            "海水には塩化ナトリウムなどの塩類が溶けているためです。"
            "岩石などから溶け出した成分が川を通じて海に運ばれ、"
            "長い時間をかけて蓄積されてきました。"
        ),
    },
    {
        "question": "なぜ月は光って見えるのですか？",
        "answer": (
            "月は自ら光を出しているのではなく、"
            "太陽の光を反射しているため、"
            "地球から光って見えます。"
        ),
    },
]


# ③ 質問をToken化する関数
def prepare_prompt(question):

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

    return inputs


# ④ 学習データを準備する関数
def prepare_training_data(question, answer):

    inputs = prepare_prompt(question)

    prompt_ids = inputs["input_ids"]

    answer_ids = tokenizer(
        answer,
        return_tensors="pt",
        add_special_tokens=False,
    )["input_ids"].to(device)

    # EOSを追加
    eos_ids = torch.tensor(
        [[tokenizer.eos_token_id]],
        device=device,
        dtype=torch.long,
    )

    answer_ids = torch.cat(
        [answer_ids, eos_ids],
        dim=1,
    )

    # 質問と正解回答を結合
    train_ids = torch.cat(
        [prompt_ids, answer_ids],
        dim=1,
    )

    train_attention_mask = torch.ones_like(train_ids)

    prompt_length = prompt_ids.shape[1]

    return {
        "question": question,
        "answer": answer,
        "inputs": inputs,
        "answer_ids": answer_ids,
        "train_ids": train_ids,
        "attention_mask": train_attention_mask,
        "prompt_length": prompt_length,
    }


# ⑤ すべての学習データをToken化
train_dataset = []

for data in dataset:

    prepared_data = prepare_training_data(
        data["question"],
        data["answer"],
    )

    train_dataset.append(prepared_data)


# 学習データの確認
print("--- Dataset ---")
print("データ数:", len(train_dataset))

for idx, data in enumerate(train_dataset):

    print(f"\n--- データ {idx + 1} ---")
    print("質問:", data["question"])
    print("質問Token数:", data["prompt_length"])
    print("正解Token数:", data["answer_ids"].numel())
    print("学習データのshape:", data["train_ids"].shape)


# ⑥ 文章を生成する関数
def generate_text(inputs):

    model.eval()

    with torch.inference_mode():

        generated_ids = model.generate(
            **inputs,
            max_new_tokens=100,
            do_sample=False,
        )

    new_ids = generated_ids[
        0,
        inputs["input_ids"].shape[1]:
    ]

    return tokenizer.decode(
        new_ids,
        skip_special_tokens=True,
    )


# ⑦ 学習前の回答
print("\n--- 学習前の回答 ---")

for data in train_dataset:

    print("\n質問:", data["question"])
    print("回答:", generate_text(data["inputs"]))


# ⑧ 学習対象のParameterを指定
for p in model.parameters():
    p.requires_grad_(False)

layer = model.model.layers[27]

trainable_weight = layer.mlp.down_proj.weight

trainable_weight.requires_grad_(True)

print("\n--- 学習対象 ---")

for name, p in model.named_parameters():
    if p.requires_grad:
        print(name, p.shape, p.requires_grad)


# ⑨ OptimizerとLoss関数
optimizer = torch.optim.Adam(
    [trainable_weight],
    lr=0.0001,
)

loss_fn = torch.nn.CrossEntropyLoss()


# ⑩ 回答部分のLogitsを取得する関数
def get_answer_logits(data):

    outputs = model(
        input_ids=data["train_ids"],
        attention_mask=data["attention_mask"],
        use_cache=False,
    )

    logits = outputs.logits

    answer_logits = logits[
        :,
        data["prompt_length"] - 1 : -1,
        :
    ]

    return answer_logits


# ⑪ 学習ループ
NUM_EPOCHS = 50

global_step = 0

model.train()

for epoch in range(1, NUM_EPOCHS + 1):

    total_loss = 0.0

    for data in train_dataset:

        global_step += 1

        optimizer.zero_grad()

        # Forward
        answer_logits = get_answer_logits(data)

        answer_ids = data["answer_ids"]

        # Loss
        loss = loss_fn(
            answer_logits.reshape(
                -1, answer_logits.shape[-1]
            ),
            answer_ids.reshape(-1),
        )

        # Backward
        loss.backward()

        # Weight更新
        optimizer.step()

        total_loss += loss.item()

        if epoch == 1:

            print(
                f"Epoch {epoch:02d}, "
                f"Step {global_step:03d}, "
                f"Loss={loss.item():.6f}"
            )

    average_loss = total_loss / len(train_dataset)

    print(
        f"Epoch {epoch:02d}: "
        f"Total Steps={global_step:03d}, "
        f"Average Loss={average_loss:.6f}"
    )


# ⑫ 学習後のToken予測を確認
model.eval()

print("\n--- 学習後のToken予測 ---")

total_correct_tokens = 0
total_tokens = 0

with torch.no_grad():

    for data in train_dataset:

        answer_logits = get_answer_logits(data)

        answer_ids = data["answer_ids"]

        final_loss = loss_fn(
            answer_logits.reshape(
                -1, answer_logits.shape[-1]
            ),
            answer_ids.reshape(-1),
        )

        predicted_ids = answer_logits.argmax(dim=-1)

        correct = predicted_ids == answer_ids

        correct_tokens = correct.sum().item()
        token_count = answer_ids.numel()

        accuracy = correct_tokens / token_count * 100

        total_correct_tokens += correct_tokens
        total_tokens += token_count

        print("\n質問:", data["question"])
        print("最終Loss:", final_loss.item())

        print(
            "正解Token数:",
            correct_tokens,
            "/",
            token_count,
        )

        print(f"正解率: {accuracy:.2f}%")


print("\n--- Dataset全体の正解率 ---")

print(
    "正解Token数:",
    total_correct_tokens,
    "/",
    total_tokens,
)

print(
    "正解率:",
    total_correct_tokens / total_tokens * 100,
    "%"
)


# ⑬ 学習後の回答
print("\n--- 学習後の回答 ---")

for data in train_dataset:

    print("\n質問:", data["question"])

    print("正解:", data["answer"])

    generated_text = generate_text(data["inputs"])

    print("生成:", generated_text)

    print(
        "文章が完全一致するか:",
        generated_text == data["answer"],
    )
