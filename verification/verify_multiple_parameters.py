"""Execute the published joint-training recipe on cached Qwen3, including rollback."""
import contextlib
import io
import json
import runpy
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Reuse the model/input and single-scale baseline verification.
with contextlib.redirect_stdout(io.StringIO()):
    setup = runpy.run_path(str(ROOT / 'verification/verify_scale_training.py'))
torch = setup['torch']
ns = setup['ns']
model = ns['model']
recipes = setup['recipes']
parameters = list(model.parameters())
flags = [p.requires_grad for p in parameters]
versions = [p._version for p in parameters]
originals = {i: model.model.layers[i].mlp for i in [20, 27]}
observed = []
ScaledMLP = ns['ScaledMLP']
normal_forward = ScaledMLP.forward

def observe(self, x):
    if isinstance(self.scale, torch.nn.Parameter):
        assert sum(p.requires_grad for p in model.parameters()) == 2
        assert [id(p) for p in ns['optimizer'].param_groups[0]['params']] == [
            id(ns['student_mlps'][i].scale) for i in [20, 27]]
        observed.append(id(self.scale))
    return normal_forward(self, x)

ScaledMLP.forward = observe
log = io.StringIO()
try:
    with contextlib.redirect_stdout(log):
        exec(recipes['train-multiple-scales'], ns)
finally:
    ScaledMLP.forward = normal_forward

students = ns['student_mlps']
assert len(set(observed)) == 2
assert students[20].scale is not students[27].scale
assert ns['target_logits'].requires_grad is False
assert len(ns['optimizer'].state) == 2
for idx, student in students.items():
    p = student.scale
    assert p.grad is not None and torch.isfinite(p.grad)
    assert p.item() != 1.0 and p.numel() == 1
    assert ns['optimizer'].state[p]['step'].item() == 80
    assert model.model.layers[idx].mlp is originals[idx]
assert [id(p) for p in model.parameters()] == [id(p) for p in parameters]
assert [p.requires_grad for p in parameters] == flags
assert [p._version for p in parameters] == versions
assert all(p.grad is None for p in parameters)
assert ns['final_loss'].item() < 0.05

# Fail in Layer 27, after both Students are installed and Layer 20 ran.
def fail_last(self, x):
    if isinstance(self.scale, torch.nn.Parameter) and self.down_proj is originals[27].down_proj:
        raise RuntimeError('intentional joint-training failure')
    return normal_forward(self, x)

ScaledMLP.forward = fail_last
try:
    try:
        exec(recipes['train-multiple-scales'], ns)
    except RuntimeError as exc:
        assert str(exc) == 'intentional joint-training failure'
    else:
        raise AssertionError('Expected failure in the second Student')
finally:
    ScaledMLP.forward = normal_forward
assert all(model.model.layers[i].mlp is originals[i] for i in originals)
assert [p.requires_grad for p in parameters] == flags
assert [p._version for p in parameters] == versions

# Independent analytic example for one backward and coupled partial derivatives.
a = torch.nn.Parameter(torch.tensor(1.0))
b = torch.nn.Parameter(torch.tensor(1.0))
loss = (2*a + b - 1).square()
loss.backward()
assert (a.grad.item(), b.grad.item()) == (8.0, 4.0)
report = dict(scales={i: m.scale.item() for i, m in students.items()},
              final_loss=float(log.getvalue().split('最終Loss: ')[-1].splitlines()[0]),
              restoration=True, exception_restoration=True,
              original_weights_unchanged=True, analytic_gradients=[8.0, 4.0])
(ROOT / '.cache/multiple-parameters-verification.log').write_text(log.getvalue(), encoding='utf-8')
(ROOT / '.cache/multiple-parameters-verification.json').write_text(
    json.dumps(report, indent=2), encoding='utf-8')
print(json.dumps(report, indent=2))
