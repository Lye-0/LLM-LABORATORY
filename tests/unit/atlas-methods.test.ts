import { describe, expect, it } from 'vitest';
import { maps, nodes, sectionById } from '../../src/data/atlas';
import catalog from '../../src/data/recipes.json';

describe('learning methods and route semantics', () => {
  it('keeps logit targets separate from token-label training', () => {
    const route = sectionById['teacher-scale'];
    const ids = route.blocks.flatMap((b) => b.lanes.flat());
    expect(ids).toContain('teacher-logits');
    expect(ids).toContain('logit-mse');
    for (const id of ['labels', 'shift', 'loss']) expect(ids).not.toContain(id);
    expect(route.edges).toContainEqual(
      expect.objectContaining({ from: 'teacher-logits', to: 'logit-mse' }),
    );
    expect(route.edges).toContainEqual(
      expect.objectContaining({ from: 'scale-update', to: 'scale-forward', kind: 'update' }),
    );
    expect(ids.indexOf('scale-evaluate')).toBeGreaterThan(ids.indexOf('scale-update'));
  });
  it('does not connect DPO to rollout or send generated text straight to KL', () => {
    const pref = sectionById['preference-routes'];
    expect(pref.edges.some((e) => e.from.startsWith('dpo-') && e.to.startsWith('rl-'))).toBe(false);
    expect(sectionById['reward-training'].edges).toContainEqual(
      expect.objectContaining({ from: 'rl-update', to: 'rl-rollout', kind: 'update' }),
    );
    expect(
      sectionById.distillation.edges.some((e) => e.from === 'kd-text' && e.to === 'kd-combine'),
    ).toBe(false);
  });
  it('resolves every new code recipe and named route link', () => {
    for (const n of nodes) {
      if (n.recipe)
        expect(
          catalog.recipes.find((r) => r.id === n.recipe),
          n.id,
        ).toBeDefined();
      for (const link of n.links || []) {
        if (!link.url.startsWith('/maps/')) continue;
        const [url, hash] = link.url.split('#');
        const slug = url.split('/')[2] || '';
        const map = maps.find((m) => m.slug === slug);
        expect(map, link.url).toBeDefined();
        if (hash?.startsWith('s-')) expect(map!.sections, link.url).toContain(hash.slice(2));
      }
    }
  });
  it('shows alternatives without sequential arrows in the method catalog', () => {
    for (const id of [
      'method-goals',
      'starting-points',
      'parameter-choices',
      'method-combinations',
    ]) {
      expect(sectionById[id].edges).toEqual([]);
      expect(sectionById[id].blocks.every((b) => b.catalog)).toBe(true);
    }
  });
});
