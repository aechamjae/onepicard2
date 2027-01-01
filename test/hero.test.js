// 히어로 협회의 규칙: 각성, 기합, 원펀치, 겁먹음. 시즌1과 같다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES, STUN, hasKeyword } from '../src/engine.js';
import { aiNextAction } from '../src/ai.js';
import { board, attack, play, end, def } from './helpers.js';

const waker = (over = {}) => def('t_wake', { attr: 'steel', keywords: ['awaken'], ...over });

test('각성: 피해를 받고 살아남으면 한 번만 공격력 +2, 그 싸움의 반격에는 더하지 않는다', () => {
  assert.equal(RULES.awakenAtk, 2);
  const { s, me, foe } = board(['t_steel', 't_steel'], [waker()]);
  attack(s, me[0], foe[0]);
  assert.deepEqual([foe[0].atk, foe[0].awakened, me[0].hp], [4, true, 8]);
  attack(s, me[1], foe[0]);
  assert.deepEqual([foe[0].atk, me[1].hp], [4, 6]);
  assert.ok(s.log.some((x) => x.includes('버텨 내고 강해졌다')));
});

test('각성: 공격하다 반격을 맞거나, 전술이나 불에 맞아도 깨어난다', () => {
  const a = board([waker()], ['t_steel']);
  attack(a.s, a.me[0], a.foe[0]);
  assert.deepEqual([a.foe[0].hp, a.me[0].atk], [8, 4]);
  const b = board([], [waker()]);
  play(b.s, 'z_steel', b.foe[0]);
  assert.equal(b.foe[0].atk, 4);
  const c = board([], [waker()]);
  c.foe[0].burning = true;
  end(c.s);
  assert.equal(c.foe[0].atk, 4);
});

test('각성: 보호막이 깨져도 깨어나고, 피해가 0이거나 쓰러지면 깨어나지 않는다', () => {
  const a = board(['t_steel'], [waker()]);
  a.foe[0].shield = true;
  attack(a.s, a.me[0], a.foe[0]);
  assert.deepEqual([a.foe[0].hp, a.foe[0].atk], [10, 4]);
  const b = board([def('t_zero', { attr: 'steel', atk: 0 })], [waker()]);
  attack(b.s, b.me[0], b.foe[0]);
  assert.equal(b.foe[0].atk, 2);
  const c = board(['t_steel'], [waker({ hp: 1, keywords: ['awaken', 'ghost'] })]);
  attack(c.s, c.me[0], c.foe[0]);
  assert.deepEqual([c.foe[0].hp, c.foe[0].atk], [1, 2]);
});

test('각성은 카드 효과로 얻을 수도 있다', () => {
  const { s, me, foe } = board(['t_steel'], ['t_steel']);
  play(s, def('z_will', { type: 'tactic', attr: 'steel', target: 'allyCrew', effect: (g, t) => g.grant(t, 'awaken') }), me[0]);
  assert.ok(hasKeyword(me[0], 'awaken'));
  attack(s, me[0], foe[0]);
  assert.equal(me[0].atk, 4);
});

test('기합(rage): 버틸 때마다 적힌 횟수까지 공격력 +1, 각성과 함께 오른다', () => {
  const { s, foe } = board([], [waker({ rage: 2 })]);
  const seen = [1, 2, 3].map(() => { play(s, 'z_steel', foe[0]); return foe[0].atk; });
  assert.deepEqual(seen, [5, 6, 6]);
});

test('원펀치: 피해를 준 적은 체력과 상관없이 쓰러지고, 보호막과 피해 0에는 막힌다', () => {
  const puncher = def('t_punch', { attr: 'steel', keywords: ['onepunch'] });
  const a = board([puncher], [def('t_huge', { attr: 'steel', hp: 99 })]);
  attack(a.s, a.me[0], a.foe[0]);
  assert.equal(a.s.players[1].board.length, 0);
  assert.equal(a.me[0].hp, 8, '반격은 받는다');
  const b = board([puncher], ['t_steel']);
  b.foe[0].shield = true;
  attack(b.s, b.me[0], b.foe[0]);
  assert.equal(b.foe[0].hp, 10);
  const c = board([puncher], [def('t_ghost', { attr: 'steel', keywords: ['ghost'] })]);
  attack(c.s, c.me[0], c.foe[0]);
  assert.equal(c.foe[0].hp, 1, '망령은 다시 일어난다');
  const d = board(['t_steel'], [puncher]);
  attack(d.s, d.me[0], d.foe[0]);
  assert.equal(d.me[0].hp, 8, '반격으로는 원펀치가 터지지 않는다');
});

test('겁먹음은 다른 묶임과 같이 다음 턴 공격을 막는다', () => {
  const { s, foe } = board([], ['t_steel']);
  play(s, def('z_fear', { type: 'tactic', attr: 'steel', target: 'foeCrew', effect: (g, t) => g.freeze(t, 'fear') }), foe[0]);
  assert.ok(STUN.fear.icon && STUN.fear.name);
  end(s);
  assert.deepEqual([foe[0].canAttack, foe[0].heldBy], [false, 'fear']);
});

test('AI는 원펀치로 가장 큰 적을 잡는다', () => {
  const { s, me, foe } = board([def('t_punch', { attr: 'steel', atk: 3, keywords: ['onepunch'] })], [def('t_small', { attr: 'steel', atk: 1, hp: 2 }), def('t_huge', { attr: 'steel', atk: 9, hp: 30 })]);
  s.players[0].skillUsed = true;
  me[0].hp = 12;
  assert.deepEqual(aiNextAction(s, 'hard'), { type: 'attack', attacker: me[0].uid, target: foe[1].uid });
});
