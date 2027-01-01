// 카드 데이터가 설계의 숫자와 규칙을 지키는지, 카드 글의 숫자와 실제 효과가 같은지 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, FACTIONS, KEYWORDS } from '../src/cards.js';
import { ATTRS } from '../src/attrs.js';
import { SYNERGIES } from '../src/synergies.js';
import { RECOMMENDED } from '../src/decks.js';
import { mainsOf, poolFor, validateDeck } from '../src/deck.js';
import { score } from '../tools/cost-check.js';
import { board, play, def, attack, end } from './helpers.js';

const FACTION_ATTRS = {
  flame: ['fire', 'grass'], deep: ['water', 'ice', 'bolt'], frost: ['ice', 'water', 'steel'],
  alchemy: ['bolt', 'steel', 'fire'], monkey: ['grass', 'bolt'], clock: ['steel', 'bolt'],
  surgeon: ['water', 'bolt', 'steel'], hero: ['fire', 'grass', 'steel'],
};
const real = Object.keys(CARDS).filter((id) => !/^[tz]_/.test(id) && id !== 'coin');
const tier = (t) => real.filter((id) => CARDS[id].tier === t);
const commons = tier('common');

test('공용 60종: 속성마다 10종, 선원 40 · 전술 20, 비용이 고르다', () => {
  assert.equal(commons.length, 60);
  assert.equal(commons.filter((id) => CARDS[id].type === 'crew').length, 40);
  for (const a of Object.keys(ATTRS)) {
    const list = commons.filter((id) => CARDS[id].attr === a).map((id) => CARDS[id].cost);
    assert.equal(list.length, 10, a);
    for (const c of [1, 2, 3]) assert.ok(list.filter((x) => x === c).length >= 2, `${a} ${c}비용`);
    assert.ok(list.some((x) => x >= 5), `${a} 5비용 이상`);
  }
});

test('모든 카드에 필요한 값이 있고, 이름이 겹치지 않고, 키워드가 실제로 있다', () => {
  const names = new Set();
  for (const id of real) {
    const d = CARDS[id];
    assert.ok(d.attr in ATTRS && d.tier && d.name && d.art, id);
    assert.ok(!names.has(d.name), `이름 겹침: ${d.name}`);
    names.add(d.name);
    for (const k of d.keywords || []) assert.ok(k in KEYWORDS && k !== 'spore', `${id} ${k}`);
    if (d.type === 'tactic') assert.ok(d.effect && d.ai, `${id} effect·ai`);
    if (d.tier === 'common') assert.ok(!d.faction, id);
  }
});

test('메인과 고유는 해적단마다 5종이고 해적단 속성 안에 있다', () => {
  assert.deepEqual(Object.keys(FACTION_ATTRS).sort(), Object.keys(FACTIONS).sort());
  for (const [f, attrs] of Object.entries(FACTION_ATTRS)) {
    const mains = mainsOf(f);
    assert.equal(mains.length, 5, f);
    assert.equal(tier('unique').filter((id) => CARDS[id].faction === f).length, 5, f);
    for (const id of real.filter((id) => CARDS[id].faction === f)) assert.ok(attrs.includes(CARDS[id].attr), id);
    assert.ok(mains.every((id) => CARDS[id].type === 'crew'));
    for (const a of attrs) assert.ok(mains.some((id) => CARDS[id].attr === a), `${f} ${a}`);
    assert.ok(mains.filter((id) => CARDS[id].attr === attrs[0]).length >= 2, `${f} 대표 속성`);
  }
});

test('시너지는 모두 선원끼리이고 이름이 겹치지 않는다', () => {
  assert.equal(new Set(SYNERGIES.map((x) => x.id)).size, SYNERGIES.length);
  assert.equal(new Set(SYNERGIES.map((x) => x.name)).size, SYNERGIES.length);
  for (const x of SYNERGIES) {
    assert.notEqual(x.a, x.b);
    for (const id of [x.a, x.b]) assert.equal(CARDS[id]?.type, 'crew', `${x.id} ${id}`);
    assert.ok(x.name && x.text && typeof x.effect === 'function', x.id);
  }
});

test('메인마다 시너지 짝이 하나씩 있고, 해적단 안에서 겹치지 않는다', () => {
  const pairs = SYNERGIES;
  assert.deepEqual(pairs.map((x) => x.a).sort(), tier('main').sort());
  assert.equal(pairs.length, 40);
  for (const x of pairs) assert.ok(poolFor(CARDS[x.a].faction).includes(x.b), x.id);
  for (const f of Object.keys(FACTIONS)) assert.equal(new Set(pairs.filter((x) => CARDS[x.a].faction === f).map((x) => x.b)).size, 5, f);
});

test('추천 덱: 메인마다 하나, 규칙 통과, 10종(3장씩, 한 종만 2장), 비용 2 이하 8장 이상, 짝 3장', () => {
  assert.equal(tier('main').length, 40);
  assert.deepEqual(Object.keys(RECOMMENDED).sort(), tier('main').sort());
  for (const [main, { cards }] of Object.entries(RECOMMENDED)) {
    assert.deepEqual(validateDeck({ faction: CARDS[main].faction, main, cards }), [], main);
    assert.ok(Object.entries(cards).reduce((n, [id, k]) => n + (CARDS[id].cost <= 2 ? k : 0), 0) >= 8, `${main} 싼 카드`);
    assert.ok((cards[SYNERGIES.find((x) => x.a === main)?.b] ?? 0) === 3, `${main} 짝`);
    assert.deepEqual(Object.values(cards).sort(), [2, 3, 3, 3, 3, 3, 3, 3, 3, 3], `${main} 장수`);
  }
});

const inRange = (ids, lo, hi) => {
  const out = ids.map((id) => [CARDS[id].name, score(id)]).filter(([, n]) => !(n >= lo && n <= hi));
  assert.deepEqual(out, []);
};
test('공용 카드의 비용 점수는 −1 ~ +1', () => inRange(commons, -1, 1));
test('고유 −1 ~ +1, 메인 0 ~ +2', () => { inRange(tier('unique'), -1, 1); inRange(tier('main'), 0, 2); });

test('모든 카드를 빈 판, 적 1명, 가득 찬 판에서 내도 오류가 나지 않는다', () => {
  const full = Array(5).fill('t_fire');
  for (const id of real) for (const [mine, theirs] of [[[], []], [[], ['t_fire']], [full.slice(1), full], [full, full]]) {
    const { s, me, foe } = board(mine, theirs);
    const t = { foeCrew: foe[0], allyCrew: me[0] }[CARDS[id].target];
    assert.doesNotThrow(() => play(s, id, t), id);
  }
});

test('시너지 효과는 어떤 판에서도 오류가 나지 않는다', () => {
  // 엔진이 시너지를 부르는 것과 같은 도구로 부르려고, 효과를 시험용 전술로 감싼다.
  for (const x of SYNERGIES) for (const n of [0, 1, 5]) {
    const { s, me } = board([x.a, x.b, 't_fire', 't_fire', 't_fire'], Array(n).fill('t_fire'));
    def('t_syn', { type: 'tactic', effect: (g) => x.effect(g, me[0], me[1]) });
    assert.doesNotThrow(() => play(s, 't_syn'), x.id);
  }
});

// ── 카드 글의 숫자와 실제 효과 ──
// 적 셋(2/10)과 아군 둘(2/10)이 있는 판에 카드를 내고, 달라진 값을 모두 모은다. 적지 않은 값은 0이어야 한다.
function effectOf(id, setup = () => {}) {
  const { s, me: mine, foe: theirs } = board(['t_steel', 't_steel'], ['t_bolt', 't_bolt', 't_bolt']); // 번개에 강한 고르는 전술은 없어 +2가 섞이지 않는다
  const [me, foe] = [[...mine], [...theirs]]; // 갑판 배열은 카드를 내면 바뀌므로 처음 있던 선원만 따로 둔다
  s.players[0].hull = 10;
  setup(me, foe, s);
  const p = s.players[0];
  const q = s.players[1];
  const b = { me: me.map((c) => ({ ...c })), foe: foe.map((c) => ({ ...c })), deck: p.deck.length, hull: p.hull, foeHull: q.hull, treasure: p.treasure, n: p.board.length };
  const d = CARDS[id];
  assert.equal(play(s, id, { foeCrew: foe[0], allyCrew: me[0] }[d.target]), null, id);
  const sum = (list, f) => list.reduce((n, c, i) => n + f(c, i), 0);
  return {
    dmg: foe.map((c, i) => b.foe[i].hp - c.hp).sort((x, y) => y - x).join(),
    burn: sum(foe, (c, i) => +c.burning - +b.foe[i].burning),
    freeze: sum(foe, (c, i) => +c.frozen - +b.foe[i].frozen),
    foeAtk: sum(foe, (c, i) => c.atk - b.foe[i].atk),
    atk: me.map((c, i) => c.atk - b.me[i].atk).sort((x, y) => y - x).join(),
    hp: me.map((c, i) => c.hp - b.me[i].hp).sort((x, y) => y - x).join(),
    shield: sum(me, (c) => +c.shield),
    draw: b.deck - p.deck.length,
    heal: p.hull - b.hull,
    foeShip: b.foeHull - q.hull,
    treasure: p.treasure - b.treasure,
    joined: p.board.length - b.n - (d.type === 'crew' ? 1 : 0),
  };
}
const NONE = { dmg: '0,0,0', burn: 0, freeze: 0, foeAtk: 0, atk: '0,0', hp: '0,0', shield: 0, draw: 0, heal: 0, foeShip: 0, treasure: 0, joined: 0 };
const burnTwo = (me, foe) => { foe[0].burning = foe[1].burning = true; };
const EXPECT = {
  firebomb: { dmg: '1,0,0', burn: 1 },
  cannon: { dmg: '3,0,0' },
  skewer: [{ dmg: '2,2,0' }, burnTwo],
  volcano: [{ dmg: '4,4,0' }, burnTwo],
  grill: { burn: 1 },
  hotpot: { dmg: '1,1,1', burn: 3 },
  fireship: { dmg: '3,0,0' },
  gull: { dmg: '1,0,0' },
  barrel: { dmg: '1,0,0', draw: 1 },
  anchor: { freeze: 1, draw: 1 },
  laundry: { dmg: '1,1,0' },
  tide: { heal: 4 },
  tsunami: { dmg: '3,3,3' },
  icicle: { dmg: '2,0,0' },
  icetrap: { dmg: '3,0,0', freeze: 1 },
  icefisher: { draw: 1 },
  blizzard: { dmg: '1,1,1', freeze: 3 },
  lookout: { draw: 1 },
  boltarrow: { dmg: '2,2,0' },
  map: { draw: 2, heal: 2 },
  overclock: { atk: '2,0' },
  thunderdrum: { dmg: '1,0,0' },
  stormship: { dmg: '1,1,1' },
  bananapeel: { dmg: '1,0,0', freeze: 1 },
  herbalist: { heal: 2 },
  drum: { atk: '1,1', hp: '1,1' },
  vine: { dmg: '1,0,0' },
  feast: { hp: '2,2', heal: 4 },
  orangutan: { joined: 1, hp: '1,1' },
  amulet: { shield: 1, hp: '2,0' },
  oil: { atk: '1,0', draw: 1 },
  supply: { heal: 3, draw: 1 },
  volley: { dmg: '2,2,2' },
  // 메인
  usopp: { dmg: '1,1,1' },
  ace: [{ dmg: '4,4,0' }, burnTwo],
  inferno: { burn: 3 },
  jinbe: { dmg: '1,1,0' },
  cachalot: { heal: 3 },
  seakraken: { dmg: '2,2,2' },
  scrat: [{ dmg: '3,3,0' }, (me, foe) => { foe[0].frozen = foe[1].frozen = true; }],
  sid: { dmg: '1,1,1' },
  diego: [{ draw: 2 }, (me, foe) => { foe[0].frozen = foe[1].frozen = true; }],
  frostqueen: { freeze: 3 },
  alphonse: { joined: 1 },
  mustang: { burn: 3 },
  donkeykong: { atk: '1,1' },
  wukong: { joined: 1 },
  kingkong: { joined: 2 },
  ironman: { dmg: '1,1,1' },
  bigben: { draw: 2 },
  kureha: [{ hp: '4,0', shield: 1 }, (me) => { me[0].hp = 9; me[1].hp = 6; }],
  nemo: { dmg: '2,2,0' },
  strange: { shield: 2 },
  genos: { dmg: '3,0,0' },
  tatsumaki: { dmg: '2,2,2' },
  // 고유
  spicy: { burn: 1 },
  spicer: { dmg: '1,0,0' },
  cook: { heal: 3 },
  tom: { heal: 3 },
  smelt: { dmg: '1,0,0' },
  hachi: { dmg: '2,0,0' },
  crocus: { hp: '2,0' },
  ursula: { foeAtk: -2 },
  scratte: { draw: 1 },
  winry: { draw: 1 },
  jerso: { freeze: 1 },
  maychang: { hp: '2,0' },
  banana: { joined: 1 },
  coconut: { dmg: '1,0,0' },
  troop: { joined: 2 },
  tinker: { atk: '2,0', hp: '2,0' },
  rewind: { draw: 1 },
  hiriluk: { heal: 3 },
  aronnax: { draw: 1 },
  wong: { shield: 1 },
  zenko: { atk: '1,0' },
  kuseno: { atk: '1,0', hp: '1,0' },
  king: { freeze: 1 },
  fubuki: { hp: '1,1' },
};
test('카드의 효과가 카드 글의 숫자와 같다', () => {
  for (const [id, e] of Object.entries(EXPECT)) {
    const [want, setup] = Array.isArray(e) ? e : [e];
    assert.deepEqual(effectOf(id, setup), { ...NONE, ...want }, CARDS[id]?.name ?? id);
  }
});
// 상황이 필요해 아래에서 따로 확인하는 카드
const ELSEWHERE = ['edward', 'armstrong', 'electivire', 'vegapunk', 'chopper', 'abyss', 'kimblee', 'law', 'igor'];
test('효과가 있는 카드는 모두 숫자를 확인한다', () => {
  const list = real.filter((id) => CARDS[id].tier !== 'token');
  const has = list.filter((id) => ['onPlay', 'effect', 'onDeath', 'onTurnEnd', 'onAllyDeath'].some((k) => CARDS[id][k]));
  assert.deepEqual(has.filter((id) => !EXPECT[id] && !ELSEWHERE.includes(id)), []);
  for (const id of commons.filter((id) => !has.includes(id))) assert.equal(CARDS[id].text, '', id);
});
test('고드름 투척은 얼어붙은 적에게 4 피해', () => {
  const freeze = (me, foe) => { foe[0].frozen = true; };
  assert.deepEqual(effectOf('icicle', freeze), { ...NONE, dmg: '4,0,0' });
});
test('과부하를 받은 선원은 바로 공격할 수 있다', () => {
  const { s, me } = board(['t_steel'], []);
  me[0].canAttack = false;
  assert.equal(play(s, 'overclock', me[0]), null);
  assert.equal(me[0].canAttack, true);
});

test('등가교환: 손패를 바쳐야 에드가 커지고 암스트롱이 모두에게 2 피해', () => {
  for (const paid of [true, false]) {
    const { s, foe } = board([], ['t_fire', 't_fire']);
    const pay = () => { if (paid) s.players[0].hand.push({ uid: 900 + s.players[0].board.length, defId: 't_fire' }); };
    pay(); play(s, 'edward');
    pay(); play(s, 'armstrong');
    const ed = s.players[0].board[0];
    assert.deepEqual([ed.atk, ed.hp], paid ? [6, 7] : [4, 5]);
    assert.deepEqual(foe.map((c) => c.hp), paid ? [8, 8] : [10, 10]);
  }
});
test('에레키블은 자연 속성 적만 친다', () => {
  const { s, foe } = board([], ['t_grass', 't_fire']);
  play(s, 'electivire');
  assert.equal(foe[0].hp, 8);
  assert.equal(foe[1].hp, 10);
});
test('베가펑크와 태엽 재감기는 성장 선원만 키운다', () => {
  const { s, me } = board(['windup', 't_fire'], []);
  play(s, 'vegapunk');
  play(s, 'rewind');
  assert.deepEqual([me[0].atk, me[0].hp, me[1].atk, me[1].hp], [3, 4, 2, 10]);
});
test('쵸파는 턴 끝에 선체 2 회복, 라분은 보물 1개, 킴블리는 쓰러지면 모두에게 2 피해', () => {
  const { s, foe } = board(['chopper', 'abyss'], ['t_fire', 't_fire']);
  s.players[0].hull = 10;
  end(s);
  assert.deepEqual([s.players[0].hull, s.players[0].treasure], [12, 1]);
  const k = board(['kimblee'], ['t_fire', 't_fire']);
  k.me[0].hp = 2;
  attack(k.s, k.me[0], k.foe[0]);
  assert.deepEqual(k.foe.map((c) => c.hp), [3, 8]);
});

// ── 메인 시너지: 짝을 먼저 세워 두고 메인을 내면 글에 적힌 만큼 달라진다 ──
const SYN = {
  usopp: { dmg: 6 }, sanji: { a: [3, 0] }, chopper: { a: [2, 2] }, ace: { a: [2, 0], b: [2, 0] }, inferno: { b: [3, 0] },
  jinbe: { a: [1, 1], b: [1, 1], dmg: 2 }, cachalot: { a: [0, 3], shield: 1, heal: 3 }, flotsam: { dmg: 3 }, abyss: { shield: 1 },
  seakraken: { dmg: 6, freeze: 1 }, scrat: {}, sid: { shield: 2, dmg: 3 }, diego: {}, frostqueen: { freeze: 3 }, jarul: { a: [0, 3], b: [0, 3] },
  edward: { shield: 1 }, armstrong: { shield: 1, b: [2, 0] }, kimblee: { dmg: 2, freeze: 1 }, alphonse: { a: [0, 3], shield: 2 }, mustang: { dmg: 3 },
  donkeykong: { a: [2, 2], b: [1, 0] }, electivire: { dmg: 3 }, wukong: { shield: 1 }, kingkong: { b: [3, 3] }, kraken: { heal: 5 },
  vegapunk: { b: [3, 3] }, ironman: { dmg: 7 }, golem: { a: [2, 2] }, optimus: { a: [3, 0], shield: 1 }, bigben: { freeze: 2 },
  kureha: { a: [0, 2], b: [0, 2], shield: 1 }, frankenstein: { a: [3, 0] }, nemo: { dmg: 4 }, law: { dmg: 24 }, strange: { shield: 1 },
  metalbat: { a: [2, 0], shield: 1 }, atomicsamurai: { dmg: 3 }, genos: { a: [2, 2], dmg: 3 }, tatsumaki: { dmg: 9 }, saitama: { shield: 1 },
};
test('메인 시너지의 효과가 글의 숫자와 같다', () => {
  assert.deepEqual(Object.keys(SYN).sort(), tier('main').sort());
  for (const [main, want] of Object.entries(SYN)) {
    const x = SYNERGIES.find((x) => x.a === main);
    const { s, foe } = board([x.b], ['t_fire', 't_fire', 't_fire']);
    const p = s.players[0];
    p.board[0].shield = false;
    p.hull = 10;
    assert.equal(play(s, main), null, main);
    const [a, b] = [main, x.b].map((id) => p.board.find((c) => c.defId === id));
    assert.deepEqual(p.synergiesDone, [x.id], main);
    const diff = (c) => [c.atk - CARDS[c.defId].atk, c.hp - CARDS[c.defId].hp];
    assert.deepEqual({
      a: diff(a), b: diff(b), dmg: foe.reduce((n, c) => n + 10 - c.hp, 0), freeze: foe.filter((c) => c.frozen).length,
      shield: +a.shield + +b.shield, heal: p.hull - 10,
    }, { a: [0, 0], b: [0, 0], dmg: 0, freeze: 0, shield: 0, heal: 0, ...want }, main);
  }
});
test('시너지로 바로 공격하게 되는 짝', () => {
  for (const [main, mate, who = mate] of [['diego', 'shira'], ['inferno', 'cook'], ['saitama', 'king', 'saitama']]) {
    const { s, me } = board([mate], []);
    me[0].canAttack = false;
    play(s, main);
    assert.equal(s.players[0].board.find((c) => c.defId === who).canAttack, true, main);
  }
});
test('스크랫 시너지는 얼어붙은 적에게 2 피해를 더 준다', () => {
  const { s, foe } = board(['scratte'], ['t_fire', 't_fire']);
  foe[0].frozen = true;
  play(s, 'scrat');
  assert.deepEqual(foe.map((c) => c.hp), [5, 10]);
});
test('같은 해적단의 추천 덱끼리 15장 이상 다르다', () => {
  for (const f of Object.keys(FACTIONS)) for (const a of mainsOf(f)) for (const b of mainsOf(f)) {
    if (a >= b) continue;
    const [x, y] = [RECOMMENDED[a].cards, RECOMMENDED[b].cards];
    const same = Object.keys(x).reduce((n, id) => n + Math.min(x[id], y[id] ?? 0), 0);
    assert.ok(29 - same >= 15, `${a} ${b} 겹침 ${same}`);
  }
});

test('고르는 전술의 AI는 상성 +2까지 세어 잡을 수 있는 적을 고른다', () => {
  const cases = { cannon: ['t_grass', 't_fire', 5], barrel: ['t_fire', 't_steel', 3], icicle: ['t_steel', 't_fire', 4], icetrap: ['t_steel', 't_fire', 5] };
  for (const [id, [weak, other, hp]] of Object.entries(cases)) {
    const { s, foe } = board([], [other, weak]);
    foe.forEach((c) => { c.hp = hp; });
    assert.equal(CARDS[id].ai(s.players[0], s.players[1]), foe[1].uid, id);
    play(s, id, foe[1]);
    assert.ok(!s.players[1].board.includes(foe[1]), `${id} 처치`);
  }
});

test('로우는 모든 적, 이고르는 공격력이 가장 높은 적의 공격력과 체력을 뒤바꾼다', () => {
  const a = board([], ['t_fire', 't_fire']);
  play(a.s, 'law');
  assert.deepEqual(a.foe.map((c) => [c.atk, c.hp]), [[10, 2], [10, 2]]);
  const b = board([], ['t_fire', 't_fire']);
  b.foe[1].atk = 5;
  play(b.s, 'igor');
  assert.deepEqual(b.foe.map((c) => [c.atk, c.hp]), [[2, 10], [10, 5]]);
});
test('하트 해적단: 어느 쪽을 먼저 내도 베포가 로우를 한 번만 살린다', () => {
  for (const [first, second] of [['bepo', 'law'], ['law', 'bepo']]) {
    const { s } = board([first], ['t_fire']);
    play(s, second);
    def('t_hit', { type: 'tactic', effect: (g) => g.slay(g.me.board.find((c) => c.defId === 'law').uid) });
    play(s, 't_hit');
    assert.equal(s.players[0].board.find((c) => c.defId === 'law')?.hp, 1, first);
    play(s, 't_hit');
    assert.ok(!s.players[0].board.some((c) => c.defId === 'law'), first);
  }
});
test('시간을 되돌려: 내 선원 모두의 체력을 회복한다', () => {
  const { s, me } = board(['wong', 't_fire'], []);
  me[0].hp = 1; me[1].hp = 3;
  play(s, 'strange');
  assert.deepEqual(me.slice(0, 2).map((c) => c.hp), [3, 10]);
});
test('금속 배트는 맞고 버틸 때마다 공격력 +1, 최대 3번', () => {
  const { s, me } = board(['metalbat'], []);
  me[0].hp = me[0].maxHp = 20;
  def('t_poke', { type: 'tactic', effect: (g) => g.damageCrew(g.me.board[0].uid, 1) });
  const atk = [1, 2, 3, 4].map(() => { play(s, 't_poke'); return me[0].atk; });
  assert.deepEqual(atk, [4, 5, 6, 6]);
});
