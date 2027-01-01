import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS } from '../src/cards.js';
import { SYNERGIES } from '../src/synergies.js';
import { applyAction } from '../src/engine.js';
import { aiNextAction } from '../src/ai.js';
import { board, def } from './helpers.js';

// 리더 스킬이 판단에 끼어들지 않게 이미 쓴 것으로 둔다.
function setup(mine, theirs) {
  const b = board(mine, theirs);
  b.s.players[0].skillUsed = true;
  return b;
}
const turn = (s, level = 'hard') => {
  const acts = [];
  while (s.current === 0 && s.winner === null) {
    const a = aiNextAction(s, level);
    assert.equal(applyAction(s, a), null);
    acts.push(a);
  }
  return acts;
};

test('+2까지 셈해서 체력 4인 적을 잡는다', () => {
  for (const level of ['hard', 'insight']) {
    const { s, me, foe } = setup(['t_fire'], ['t_steel']);
    Object.assign(foe[0], { hp: 4, atk: 4 });
    assert.deepEqual(aiNextAction(s, level), { type: 'attack', attacker: me[0].uid, target: foe[0].uid });
  }
});

test('수호 둘을 깎을 때 선원마다 자기가 강한 쪽을 친다', () => {
  for (const mine of [['t_water', 't_fire'], ['t_fire', 't_water']]) {
    const { s, me, foe } = setup(mine, [def('t_gs', { attr: 'steel', atk: 1, hp: 4, keywords: ['guard'] }), def('t_gf', { attr: 'fire', atk: 1, hp: 4, keywords: ['guard'] })]);
    const hits = turn(s).filter((a) => a.type === 'attack').map((a) => [me.find((c) => c.uid === a.attacker).defId, a.target]);
    assert.deepEqual(hits.sort(), [['t_fire', foe[0].uid], ['t_water', foe[1].uid]]);
    assert.equal(s.players[1].board.length, 0);
  }
});

test('고르는 전술도 강한 적에게 써서 잡는다', () => {
  const { s, foe } = setup([], ['t_grass', 't_fire']);
  for (const c of foe) Object.assign(c, { atk: 4, hp: 3 });
  s.players[0].hand = [{ uid: 900001, defId: def('z_shot', { type: 'tactic', attr: 'water', target: 'foeCrew', effect: (g, t) => g.damageCrew(t, 1), ai: () => true }) }];
  assert.deepEqual(aiNextAction(s, 'hard'), { type: 'play', handIndex: 0, target: foe[1].uid });
});

test('생각하는 동안 실제 판은 바뀌지 않는다', () => {
  const guard = def('t_guard', { attr: 'grass', hp: 12, keywords: ['guard'] });
  const grant = def('z_grant', { type: 'tactic', attr: 'steel', target: 'allyCrew', effect: (g, t) => g.grant(t, 'thorns'), ai: () => true });
  SYNERGIES.push({ id: 't_syn', a: 't_fire', b: 't_steel', name: '', text: '', effect: (g) => g.damageFoeShip(1) });
  try {
    for (const level of ['hard', 'insight']) {
      const { s, foe } = board(['t_steel', 't_water', 't_bolt'], [guard, 't_grass']);
      s.players[0].hand = [{ uid: 900001, defId: 't_fire' }, { uid: 900002, defId: 'z_ice' }, { uid: 900003, defId: grant }];
      s.events = [{ type: 'strong', uid: 1, attr: 'fire' }];
      const { rng, ...rest } = s;
      const before = structuredClone(rest);
      aiNextAction(s, level);
      const { rng: _, ...after } = s;
      assert.deepEqual(after, before, level);
    }
  } finally { SYNERGIES.pop(); }
});

test('전술의 ai가 false면 내지 않고, 참이면 낸다', () => {
  for (const [ai, want] of [[() => false, 'end'], [() => true, 'play']]) {
    const { s } = setup([], []);
    s.players[0].hand = [{ uid: 900001, defId: def('z_hit', { type: 'tactic', effect: (g) => g.damageFoeShip(3), ai }) }];
    assert.equal(aiNextAction(s, 'hard').type, want);
  }
});

test('시너지를 완성하는 순서와 상관없이 짝을 모두 낸다', () => {
  let hits = 0;
  SYNERGIES.push({ id: 't_syn', a: 't_fire', b: 't_steel', name: '', text: '', effect: (g) => { g.damageFoeShip(2); } });
  try {
    const { s } = setup([], []);
    s.players[0].hand = [{ uid: 900001, defId: 't_fire' }, { uid: 900002, defId: 't_steel' }];
    turn(s);
    hits = 20 - s.players[1].hull;
  } finally { SYNERGIES.pop(); }
  assert.equal(hits, 2);
});

test('카드의 ai는 어떤 판에서도 오류 없이 판단한다', () => {
  for (const [id, d] of Object.entries(CARDS)) {
    if (d.type !== 'tactic' || !d.ai) continue;
    for (const [mine, theirs] of [[[], []], [['t_fire'], ['t_grass', 't_ice']]]) {
      const { s } = board(mine, theirs);
      const r = d.ai(s.players[0], s.players[1]);
      assert.ok(typeof r === 'boolean' || [...s.players[0].board, ...s.players[1].board].some((c) => c.uid === r), `${id}: ${r}`);
    }
  }
});
