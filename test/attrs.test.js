// 상성: 내가 고른 적을 강한 속성으로 때릴 때만 피해 +2.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, FACTIONS } from '../src/cards.js';
import { ATTRS, isStrong } from '../src/attrs.js';
import { SYNERGIES } from '../src/synergies.js';
import { RULES, strongBonus, applyAction } from '../src/engine.js';
import { board, attack, play, end, def } from './helpers.js';

const ALL = Object.keys(ATTRS);
const RING = ['fire', 'grass', 'ice', 'steel', 'bolt', 'water']; // 앞이 뒤에 강하고, 끝은 처음에 강하다
const beats = (a, b) => RING[(RING.indexOf(a) + 1) % 6] === b;
const strongs = (s) => s.events.filter((e) => e.type === 'strong');
const tactic = (id, over) => def(id, { type: 'tactic', attr: 'water', target: 'foeCrew', effect: (g, t) => g.damageCrew(t, 1), ...over });

test('여섯 방향만 강하고, 속성이 없으면 강하지 않다', () => {
  assert.equal(RULES.strongDamage, 2);
  for (const a of ALL) {
    assert.ok(beats(a, ATTRS[a].beats), a);
    for (const b of ALL) assert.equal(isStrong(a, b), beats(a, b), `${a} → ${b}`);
    for (const none of [null, undefined]) {
      assert.equal(isStrong(a, none), false);
      assert.equal(isStrong(none, a), false);
    }
  }
  assert.equal(isStrong(null, null), false);
  assert.equal(ATTRS.grass.name, '자연');
});

test('공격: 강한 여섯 방향에서만 +2, 반격에는 붙지 않는다', () => {
  for (const a of ALL) for (const b of ALL) {
    const { s, me, foe } = board([`t_${a}`], [`t_${b}`]);
    const bonus = beats(a, b) ? 2 : 0;
    assert.equal(strongBonus(me[0], foe[0]), bonus, `${a} → ${b}`);
    attack(s, me[0], foe[0]);
    assert.equal(foe[0].hp, 8 - bonus, `${a} → ${b}`);
    assert.equal(me[0].hp, 8, `${b}의 반격`);
    assert.deepEqual(s.events, bonus ? [{ type: 'strong', uid: foe[0].uid, attr: a }] : []);
  }
});

test('적 하나를 고르는 전술: 강한 여섯 방향에서만 +2', () => {
  for (const a of ALL) for (const b of ALL) {
    const { s, foe } = board([], [`t_${b}`]);
    const bonus = beats(a, b) ? 2 : 0;
    assert.equal(strongBonus(`z_${a}`, foe[0]), bonus);
    play(s, `z_${a}`, foe[0]);
    assert.equal(foe[0].hp, 9 - bonus, `${a} → ${b}`);
    assert.deepEqual(s.events, bonus ? [{ type: 'strong', uid: foe[0].uid, attr: a }] : []);
  }
});

test('적 하나를 골라서 내는 선원의 등장 피해에도 붙는다', () => {
  const { s, foe } = board([], ['t_fire']);
  play(s, def('t_aim', { attr: 'water', target: 'foeCrew', onPlay: (g) => g.damageCrew(g.foe.board[0].uid, 1) }), foe[0]);
  assert.equal(foe[0].hp, 7);
});

test('고른 적과 다른 적을 같이 때리면 고른 적에게만, 한 카드에 한 번만 붙는다', () => {
  const { s, foe } = board([], ['t_fire', 't_fire']);
  play(s, tactic('z_split', { effect: (g, t) => g.foe.board.map((c) => c.uid).forEach((uid) => g.damageCrew(uid, 1)) }), foe[1]);
  assert.deepEqual(foe.map((c) => c.hp), [9, 7]);
  play(s, tactic('z_twice', { effect: (g, t) => { g.damageCrew(t, 1); g.damageCrew(t, 1); } }), foe[0]);
  assert.equal(foe[0].hp, 5);
  play(s, tactic('z_wide', { effect: (g, t) => { g.damageCrew(t, 1); g.damageAllFoes(1); } }), foe[1]);
  assert.deepEqual(foe.map((c) => c.hp), [4, 3]);
});

test('모든 적, 모두, 무작위, 저절로 정해진 적에게 주는 피해에는 붙지 않는다', () => {
  const effects = {
    all: (g) => g.damageAllFoes(1),
    everyone: (g) => g.damageAll(1),
    others: (g) => g.damageOthers(-1, 1),
    random: (g) => g.damageCrew(g.randomFoeCrew().uid, 1),
    picked: (g) => g.damageCrew(g.foe.board[0].uid, 1),
  };
  for (const [name, effect] of Object.entries(effects)) {
    for (const d of [{ type: 'tactic', effect }, { onPlay: effect }]) {
      const { s, foe } = board([], ['t_fire']);
      play(s, def('z_auto', { attr: 'water', ...d }));
      assert.equal(foe[0].hp, 9, name);
      assert.deepEqual(strongs(s), [], name);
    }
  }
});

test('턴 끝, 유언, 재료 효과에는 붙지 않는다', () => {
  const hit = (g) => { const c = g.foe.board[0]; if (c) g.damageCrew(c.uid, 1); };
  const tail = board([def('t_tail', { attr: 'water', onTurnEnd: hit })], ['t_fire']);
  end(tail.s);
  assert.equal(tail.foe[0].hp, 9);
  const will = board([def('t_will', { attr: 'water', atk: 0, hp: 1, onDeath: hit })], ['t_fire']);
  attack(will.s, will.me[0], will.foe[0]);
  assert.equal(will.s.players[0].board.length, 0);
  assert.equal(will.foe[0].hp, 10 - 2 - 1); // 공격의 +2와 유언의 1. 유언에는 +2가 없다
  const mat = board([], ['t_fire']);
  mat.s.players[0].hand.push({ uid: 999999, defId: def('z_mat', { type: 'tactic', attr: 'water', keywords: ['material'], effect: () => {}, onDiscard: hit }) });
  play(mat.s, tactic('z_pay', { effect: (g) => g.exchange() }), mat.foe[0]);
  assert.equal(mat.foe[0].hp, 9);
});

test('배 공격, 뻗기의 옆 피해, 불에 타는 피해에는 붙지 않는다', () => {
  const { s, me, foe } = board([def('t_reach', { attr: 'water', keywords: ['reach'] }), 't_water'], ['t_ice', 't_fire']);
  attack(s, me[0], foe[0]);
  assert.equal(foe[1].hp, 9);
  attack(s, me[1], 'ship');
  assert.equal(s.players[1].hull, 18);
  assert.deepEqual(s.events, []);
  foe[1].burning = true;
  end(s);
  assert.equal(foe[1].hp, 7);
});

test('리더 스킬과 시너지에는 붙지 않는다', () => {
  const hit = (g) => g.damageCrew(g.foe.board[0].uid, 1);
  const { s, foe } = board(['t_water'], ['t_fire']);
  FACTIONS.t_faction = { name: '시험', emblem: '🧪', desc: '', skill: { name: '시험', art: '🧪', cost: 0, target: 'foeCrew', text: '', effect: hit } };
  SYNERGIES.push({ id: 't_syn', a: 't_water', b: 't_ice', name: '시험', text: '', effect: hit });
  s.players[0].factionId = 't_faction';
  try {
    assert.equal(applyAction(s, { type: 'skill', target: foe[0].uid }), null);
    assert.equal(foe[0].hp, 9);
    play(s, 't_ice');
    assert.equal(foe[0].hp, 8);
    assert.deepEqual(strongs(s), []);
  } finally { delete FACTIONS.t_faction; SYNERGIES.pop(); }
});

test('보호막은 +2까지 통째로 막고, 탄성은 더한 값에서 줄인다', () => {
  const { s, me, foe } = board(['t_water', 't_water'], ['t_fire', def('t_rubber', { attr: 'fire', keywords: ['elastic'] })]);
  foe[0].shield = true;
  attack(s, me[0], foe[0]); attack(s, me[1], foe[1]);
  assert.deepEqual([foe[0].hp, foe[0].shield], [10, false]);
  assert.equal(foe[1].hp, 10 - (2 + 2 - 1));
});

test('공격력이 0인 선원의 공격에도 붙고, 반격과 배 공격에는 붙지 않는다', () => {
  const { s, me, foe } = board([def('t_zero', { attr: 'water', atk: 0 }), 't_zero'], ['t_fire', 't_grass']);
  assert.deepEqual([strongBonus(me[0], foe[0]), strongBonus(me[0], foe[1])], [2, 0]);
  attack(s, me[0], foe[0]);
  assert.deepEqual([foe[0].hp, strongs(s).length], [8, 1]);
  attack(s, me[1], foe[1]);
  assert.deepEqual([foe[1].hp, strongs(s).length], [10, 0]);
  const b = board(['t_fire', 't_zero'], [def('t_zero_guard', { attr: 'water', atk: 0 })]);
  attack(b.s, b.me[0], b.foe[0]);
  assert.equal(b.me[0].hp, 10);
  const c = board(['t_zero'], []);
  const { hull } = c.s.players[1];
  assert.equal(applyAction(c.s, { type: 'attack', attacker: c.me[0].uid, target: 'ship' }), null);
  assert.equal(c.s.players[1].hull, hull);
});

test('피해 없는 효과에는 붙지 않는다', () => {
  const { s, foe } = board([], ['t_fire']);
  const none = tactic('z_none', { effect: (g, t) => g.damageCrew(t, 0) });
  play(s, none, foe[0]);
  const bind = tactic('z_bind', { noDamage: true, effect: (g, t) => { g.freeze(t, 'anchor'); g.buff(t, -1, 0); } });
  assert.equal(strongBonus(bind, foe[0]), 0);
  play(s, bind, foe[0]);
  assert.equal(foe[0].hp, 10);
  assert.deepEqual(strongs(s), []);
});

test('탄력으로 생긴 공격력에도 붙는다', () => {
  const { s, me, foe } = board([def('t_zero', { attr: 'water', atk: 0 })], ['t_fire']);
  me[0].tension = 1;
  assert.equal(strongBonus(me[0], foe[0]), 2);
  attack(s, me[0], foe[0]);
  assert.equal(foe[0].hp, 7);
});

test('연타는 공격마다 붙고, 흡혈은 늘어난 피해만큼 회복한다', () => {
  const { s, me, foe } = board([def('t_double', { attr: 'water', keywords: ['double', 'lifesteal'] })], ['t_fire']);
  s.players[0].hull = 10;
  attack(s, me[0], foe[0]);
  assert.deepEqual([foe[0].hp, s.players[0].hull], [6, 14]);
  attack(s, me[0], foe[0]);
  assert.deepEqual([foe[0].hp, s.players[0].hull], [2, 18]);
  assert.equal(strongs(s).length, 1);
});

test('불과 얼음은 서로를 풀지 않는다', () => {
  const { s, me, foe } = board([def('t_scorch', { attr: 'fire', keywords: ['scorch'] }), def('t_chill', { attr: 'ice', keywords: ['chill'] }), 't_water'], ['t_steel']);
  attack(s, me[0], foe[0]); attack(s, me[1], foe[0]); attack(s, me[2], foe[0]);
  assert.deepEqual([foe[0].burning, foe[0].frozen], [true, true]);
});

test('행운의 동전처럼 속성이 없는 카드도 오류가 없고, events는 행동마다 비운다', () => {
  const { s, me, foe } = board(['t_water'], ['t_fire']);
  attack(s, me[0], foe[0]);
  assert.equal(s.events.length, 1);
  play(s, 'coin');
  assert.deepEqual(s.events, []);
  assert.equal(strongBonus('coin', foe[0]), 0);
});

test('진짜 카드: 적 하나를 고르는 피해 전술은 강한 적에게 2를 더 준다', () => {
  for (const [id, d] of Object.entries(CARDS)) {
    if (/^[tz]_/.test(id) || d.target !== 'foeCrew') continue;
    const taken = (attr) => { const { s, foe } = board([], [`t_${attr}`]); play(s, id, foe[0]); return 10 - foe[0].hp; };
    const plain = taken(d.attr);
    const strong = taken(ATTRS[d.attr].beats);
    assert.equal(strong, plain ? plain + 2 : 0, d.name);
  }
});
