// 🃏 메인 고르기와 카드 바꾸기 화면. 규칙은 deck.js, 저장은 save.js에 맡긴다.
// 메인을 고르면 덱은 이미 완성돼 있다. 카드를 바꾸면 저절로 저장된다.
import { CARDS, FACTIONS } from './cards.js';
import { SYNERGIES } from './synergies.js';
import { autoDeck, fillDeck, mainsOf, poolFor, swapCard, validateDeck } from './deck.js';
import { loadSave, ownsMain, putDeck, removeDeck } from './save.js';
import { $, cardEl, inspectCard, holdable, toast, josa } from './ui-card.js';
import { openGacha } from './ui-gacha.js';

let faction = null;
let opts = {};
let items = []; // 고를 수 있는 덱: { key, deck, locked }. key는 저장한 덱의 id, 저장한 적 없으면 메인 id
let picked = null; // 고른 덱의 key
let deck = null; // 카드를 바꾸는 중인 덱
let from = null; // 바꾸려고 누른 카드
let fresh = null; // 방금 들어온 카드

const byCost = (a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name);
export const isPartner = (a, b) => SYNERGIES.some((y) => (y.a === a && y.b === b) || (y.a === b && y.b === a));

// ── 덱의 요약. 드래프트 화면도 함께 쓴다 ──

// 시너지: 완성된 것(done)과 한쪽만 있는 것(missing). 이 덱에 넣을 수 없는 짝은 뺀다.
export function synergiesIn(d) {
  const has = (id) => id === d.main || d.cards[id] > 0;
  const pool = poolFor(d.faction);
  const can = (id) => has(id) || pool.includes(id);
  const done = SYNERGIES.filter((y) => has(y.a) && has(y.b));
  const missing = SYNERGIES.filter((y) => has(y.a) !== has(y.b) && can(y.a) && can(y.b));
  return { done, missing };
}

export function curveHtml(d) {
  const bins = Array(8).fill(0); // 0~6, 7 이상
  for (const [id, n] of [...(d.main ? [[d.main, 1]] : []), ...Object.entries(d.cards)]) bins[Math.min(7, CARDS[id].cost)] += n;
  const max = Math.max(4, ...bins);
  return bins.map((n, c) => `<span title="비용 ${c}${c === 7 ? ' 이상' : ''}: ${n}장"><b>${n || ''}</b><i style="height:${(n / max) * 100}%"></i><small>${c}${c === 7 ? '+' : ''}</small></span>`).join('');
}

export function synergiesHtml(d) {
  const { done, missing } = synergiesIn(d);
  const has = (id) => id === d.main || d.cards[id] > 0;
  const line = (y, cls) => `<div class="syn ${cls}" title="${y.text}">🔗 <b>${y.name}</b> ${[y.a, y.b].map((id) => (has(id) ? CARDS[id].name : `<em>${CARDS[id].name}</em>`)).join(' + ')}</div>`;
  return done.map((y) => line(y, 'done')).join('') + missing.map((y) => line(y, 'missing')).join('')
    || '<span class="none">시너지가 될 카드가 아직 없어요.</span>';
}

// ── 메인 고르기 ──

// onPlay(deck): 대전에 쓸 덱을 골랐을 때. anyMain: 안 가진 메인도 고를 수 있게 한다(친구와 대결).
// main: 처음에 골라 둘 메인(방금 뽑은 카드).
export function openDecks(factionId, { onPlay, onBack = () => {}, anyMain = false, main = null, who = '', playLabel = '⚔️ 대전' } = {}) {
  faction = factionId;
  opts = { onPlay, onBack, anyMain, who, playLabel };
  picked = anyMain ? null : lastKey();
  showDecks(main);
}

export function closeDecks() {
  $('decks').hidden = true;
  $('build').hidden = true;
}

const lastKey = () => { try { return localStorage.getItem(`s2:last:${faction}`); } catch { return null; } };
function pickItem(key) {
  picked = key;
  if (!opts.anyMain) try { localStorage.setItem(`s2:last:${faction}`, key); } catch {}
}

// 장수가 모자란 옛 덱은 추천 덱으로 채운다. 그래도 규칙에 안 맞으면 추천 덱을 쓴다.
function complete(d) {
  const full = fillDeck(d);
  return validateDeck(full).length ? { ...full, cards: autoDeck(d.main).cards } : full;
}

// 저장한 덱은 모두 보이고, 저장한 덱이 없는 메인은 추천 덱으로 나온다.
function listItems() {
  const save = loadSave();
  const mains = mainsOf(faction);
  const can = (id) => opts.anyMain || ownsMain(save, id);
  const home = mains.find(can); // 메인을 안 정한 옛 덱은 첫 메인에 붙인다
  const out = [];
  for (const d of save.decks) {
    const main = d.main ?? home;
    if (d.faction !== faction || !main) continue;
    out.push({ key: d.id, deck: complete({ ...d, main }), locked: !can(main) });
  }
  for (const main of mains) {
    if (can(main) && !out.some((x) => x.deck.main === main)) out.push({ key: main, deck: { ...autoDeck(main), id: '', name: `${CARDS[main].name} 덱` }, locked: false });
  }
  return out.sort((a, b) => a.locked - b.locked || mains.indexOf(a.deck.main) - mains.indexOf(b.deck.main));
}

function showDecks(main = null) {
  items = listItems();
  const open = items.filter((x) => !x.locked);
  const now = open.find((x) => x.deck.main === main) ?? open.find((x) => x.key === picked) ?? open.find((x) => x.deck.main === picked) ?? open[0];
  picked = now?.key ?? null;
  renderDecks();
  $('build').hidden = true;
  $('decks').hidden = false;
}

const current = () => items.find((x) => x.key === picked);

function renderDecks() {
  const save = loadSave();
  const f = FACTIONS[faction];
  $('decks-title').textContent = `${opts.who ? `${opts.who} · ` : ''}${f.emblem} 메인 카드를 고르세요`;
  $('decks-gacha').textContent = `🎁 뽑기 · ${save.tickets}장`;
  const box = $('decks-list');
  box.innerHTML = '';
  for (const { key, deck: d, locked } of items) {
    const item = document.createElement('div');
    item.className = `main-pick${key === picked ? ' on' : ''}${locked ? ' locked' : ''}`;
    item.dataset.key = key;
    item.dataset.main = d.main;
    const el = cardEl({ uid: key, defId: d.main }, faction, { inHand: true });
    holdable(el, () => {
      if (locked) { toast('이 메인 카드가 아직 없어요. 뽑기로 얻을 수 있어요.'); return; }
      pickItem(key);
      renderDecks();
    }, () => inspectCard({ uid: d.main, defId: d.main }, faction));
    item.append(el);
    const label = document.createElement('span');
    label.className = 'pick-name';
    label.textContent = locked ? `🔒 ${d.name}` : d.id ? d.name : '추천 덱';
    item.append(label);
    box.append(item);
  }
  const left = opts.anyMain ? 0 : mainsOf(faction).filter((id) => !ownsMain(save, id)).length;
  if (left) box.append(button('more-main', `<span>🎁</span>메인 뽑기<small>${left}장 남음</small>`, toGacha));
  box.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const now = current();
  const y = now && SYNERGIES.find((s) => s.a === now.deck.main || s.b === now.deck.main);
  const mate = y && (y.a === now.deck.main ? y.b : y.a);
  const info = $('decks-info');
  info.textContent = '';
  if (!now) info.textContent = '메인 카드를 뽑으면 바로 대전할 수 있어요.';
  else if (y && now.deck.cards[mate]) info.innerHTML = `🔗 짝 <b>${CARDS[mate].name}</b> — ${y.text}`;
  else if (y) info.innerHTML = `🔗 짝 <b>${CARDS[mate].name}</b> 카드가 이 덱에 없어요.`;
  $('decks-play').textContent = opts.playLabel;
  $('decks-play').disabled = !now;
  $('decks-edit').disabled = !now;
  // 친구와 대결에서 안 가진 메인은 추천 덱 그대로 쓴다
  $('decks-edit').hidden = !!now && !now.deck.id && !ownsMain(save, now.deck.main);
}

const toGacha = () => openGacha(faction, { onClose: (got) => showDecks(got) });

function button(cls, html, onclick) {
  const b = document.createElement('button');
  b.className = cls;
  b.innerHTML = html;
  b.onclick = onclick;
  return b;
}

function playWith(d) {
  closeDecks();
  opts.onPlay({ faction: d.faction, main: d.main, cards: { ...d.cards }, name: d.name });
}

// ── 카드 바꾸기 ──

function openBuild(d) {
  deck = d;
  from = null;
  fresh = null;
  $('decks').hidden = true;
  $('build').hidden = false;
  $('build-play').textContent = opts.playLabel;
  renderBuild();
  $('build-slots').scrollTop = 0;
}

// 이 메인으로 저장한 덱들(메인을 안 정한 옛 덱도 붙은 메인으로 센다)
const sameMain = () => listItems().filter((x) => x.deck.id && x.deck.main === deck.main);

function renderBuild() {
  const main = CARDS[deck.main];
  $('build-title').innerHTML = from ? `${CARDS[from].name} ×${deck.cards[from]}` : `<span class="art-icon">${main.art}</span> ${main.name}`;
  $('build-ask').textContent = from ? '무엇으로 바꿀까요? 비용이 비슷한 카드부터 보여요.' : '바꾸고 싶은 카드를 누르세요. 길게 누르면 자세히 보여요.';
  for (const [id, text, on] of [['build-reset', '↩️ 처음 덱으로', deck.id], ['build-del', '🗑️ 이 덱 지우기', deck.id && sameMain().length > 1]]) {
    $(id).textContent = text;
    $(id).classList.remove('sure');
    $(id).hidden = !!from || !on;
  }
  $('build-play').hidden = !!from;
  $('build-slots').hidden = !!from;
  $('build-pool').hidden = !from;
  if (from) renderPool();
  else renderSlots();
}

function cardItem(id, note, onTap) {
  const item = document.createElement('div');
  item.className = 'pool-item';
  item.dataset.id = id;
  const el = cardEl({ uid: id, defId: id }, faction, { inHand: true });
  holdable(el, onTap, () => inspectCard({ uid: id, defId: id }, faction));
  item.append(el);
  item.insertAdjacentHTML('beforeend', `<span class="pool-n">${note}</span>`);
  if (isPartner(deck.main, id)) item.insertAdjacentHTML('beforeend', '<span class="link" title="메인 카드의 시너지 짝">🔗</span>');
  return item;
}

function renderSlots() {
  const box = $('build-slots');
  box.innerHTML = '';
  for (const id of Object.keys(deck.cards).sort(byCost)) {
    const item = cardItem(id, `×${deck.cards[id]}`, () => { from = id; renderBuild(); $('build-pool').scrollTop = 0; });
    item.classList.toggle('fresh', id === fresh);
    box.append(item);
  }
  box.querySelector('.fresh')?.scrollIntoView({ block: 'nearest' });
}

function renderPool() {
  const box = $('build-pool');
  box.innerHTML = '';
  const gap = (id) => Math.abs(CARDS[id].cost - CARDS[from].cost);
  const ids = poolFor(faction).filter((id) => !deck.cards[id]).sort((a, b) => gap(a) - gap(b) || byCost(a, b));
  for (const id of ids) box.append(cardItem(id, '', () => swap(id)));
}

// 바꾸고 바로 저장한다. 저장하지 못하면 바꾸지 않는다.
function swap(to) {
  const next = swapCard(deck, from, to);
  if (next === deck) return;
  if (!store({ ...deck, cards: next.cards })) return;
  const lost = isPartner(deck.main, from);
  toast(lost ? '🔗 메인의 짝이 빠졌어요. 시너지가 터지지 않아요.' : `${josa(CARDS[from].name, '을', '를')} ${CARDS[to].name}(으)로 바꿨어요.`);
  fresh = to;
  from = null;
  renderBuild();
}

function store(d) {
  const before = loadSave();
  const after = putDeck(before, d);
  if (after === before) { toast('이 해적단에 저장한 덱이 가득 찼어요. 안 쓰는 덱을 지우거나 처음 덱으로 되돌려 주세요.'); return false; }
  const saved = d.id ? after.decks.find((x) => x.id === d.id) : after.decks.at(-1);
  deck = { ...saved, cards: { ...saved.cards } };
  pickItem(deck.id);
  return true;
}

// 한 번 더 눌러야 실행한다.
function sure(btn, text, run) {
  if (btn.classList.contains('sure')) { run(); return; }
  btn.classList.add('sure');
  btn.textContent = text;
}

// 이 메인의 덱이 하나뿐이면 저장한 덱을 비운다. 그러면 추천 덱이 나온다.
function resetDeck() {
  const { main } = deck;
  if (sameMain().length > 1) store({ ...deck, cards: autoDeck(main).cards });
  else {
    removeDeck(loadSave(), deck.id);
    deck = { ...autoDeck(main), id: '', name: `${CARDS[main].name} 덱` };
    pickItem(main);
  }
  fresh = null;
  renderBuild();
  toast('처음 덱으로 되돌렸어요.');
}

$('decks-back').onclick = () => { closeDecks(); opts.onBack(); };
$('decks-gacha').onclick = toGacha;
$('decks-play').onclick = () => playWith(current().deck);
$('decks-edit').onclick = () => openBuild(current().deck);
$('build-play').onclick = () => playWith(deck);
$('build-back').onclick = () => { if (from) { from = null; renderBuild(); } else showDecks(); };
$('build-reset').onclick = (e) => sure(e.currentTarget, '정말 되돌리기', resetDeck);
$('build-del').onclick = (e) => sure(e.currentTarget, '정말 지우기', () => { removeDeck(loadSave(), deck.id); showDecks(deck.main); });
