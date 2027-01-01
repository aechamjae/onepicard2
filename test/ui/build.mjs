import { run, SMALL } from './helper.mjs';
import { FACTIONS } from '../../src/cards.js';

run('메인 고르기와 카드 바꾸기', async ({ open, check, eq }) => {
  // 해적단의 카드 이름을 박지 않으려고 화면 안에서 고른다.
  const info = (p, f = 'flame') => p.evaluate(async (f) => {
    const { autoDeck, mainsOf, poolFor } = await import('./src/deck.js');
    const { CARDS } = await import('./src/cards.js');
    const { SYNERGIES } = await import('./src/synergies.js');
    const mains = mainsOf(f);
    const y = SYNERGIES.find((y) => y.a === mains[0] || y.b === mains[0]);
    return { mains, pool: poolFor(f), partner: y.a === mains[0] ? y.b : y.a, rec: Object.fromEntries(mains.map((m) => [m, autoDeck(m).cards])), names: Object.fromEntries([...poolFor(f), ...mains].map((id) => [id, CARDS[id].name])), cost: Object.fromEntries(poolFor(f).map((id) => [id, CARDS[id].cost])) };
  }, f);
  const base = { v: 1, owned: [], freeUsed: ['flame', 'deep'], tickets: 0, decks: [], draft: null };
  const mine = (p) => p.evaluate(async () => { const ui = await import(`./${document.querySelector('script[type=module]').getAttribute('src')}`); return ui.decks.find((d) => d.faction === 'flame'); });
  const slots = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#build-slots [data-id]')].map((e) => [e.dataset.id, +e.querySelector('.pool-n').textContent.replace(/\D/g, '')])));
  const pool = (p) => p.evaluate(() => [...document.querySelectorAll('#build-pool [data-id]')].map((e) => e.dataset.id));
  const picks = (p) => p.evaluate(() => [...document.querySelectorAll('.main-pick')].map((e) => [e.dataset.main, e.classList.contains('on')]));
  const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

  // ── 처음 켠 사람: 해적단 → 무료 뽑기 → 대전. 카드 목록은 한 번도 안 본다 ──
  const n = await open();
  const I = await info(n);
  const [m0, m1, m2] = I.mains;
  await n.evaluate(() => { window.sawList = false; new MutationObserver(() => { if (!document.getElementById('build').hidden) window.sawList = true; }).observe(document.getElementById('build'), { attributes: true }); });
  await n.click('.faction.f-flame');
  check('첫 방문은 무료 뽑기', await n.isVisible('#gacha'));
  await n.click('#gacha-draw'); await n.click('#gacha-show'); await n.click('#gacha-show');
  check('뽑으면 바로 메인 고르기', await n.isVisible('#decks') && !(await n.isVisible('#gacha')));
  const [got] = (await n.save()).owned;
  eq('뽑은 메인이 골라져 있다', await picks(n), [[got, true]]);
  await n.shot('03-first');
  await n.click('#decks-play');
  await n.waitForSelector('#game', { state: 'visible' });
  const used = await mine(n);
  check('추천 덱으로 시작', used.main === got && same(used.cards, I.rec[got]), JSON.stringify(used));
  eq('카드 목록은 한 번도 안 봤다', await n.evaluate(() => window.sawList), false);
  eq('안 바꾼 덱은 저장하지 않는다', (await n.save()).decks, []);

  // ── 메인 고르기 ──
  const p = await open({ storage: { 's2:save': { ...base, owned: [m0, m1, m2] } } });
  await p.click('.faction.f-flame');
  eq('가진 메인만 나온다', (await picks(p)).map(([id]) => id).sort(), [m0, m1, m2].sort());
  eq('하나는 골라져 있다', (await picks(p)).filter(([, on]) => on).length, 1);
  await p.tap(`[data-main="${m1}"] .card`);
  eq('누르면 고른다', (await picks(p)).find(([, on]) => on)[0], m1);
  check('남은 메인 안내', (await p.innerText('.more-main')).includes('2장'));
  await p.shot('03-mains');
  await p.click('#decks-back'); await p.click('.faction.f-flame');
  eq('마지막에 고른 메인을 기억한다', (await picks(p)).find(([, on]) => on)[0], m1);
  await p.tap(`[data-main="${m0}"] .card`);
  check('짝 안내', (await p.innerText('#decks-info')).includes(I.names[I.partner]));

  // ── 카드 바꾸기 ──
  await p.click('#decks-edit');
  eq('지금 덱이 칸으로 보인다', same(await slots(p), I.rec[m0]), true);
  eq('메인의 짝에 🔗', await p.evaluate(() => [...document.querySelectorAll('#build-slots .link')].map((e) => e.parentElement.dataset.id)), [I.partner]);
  check('안 바꿨으면 되돌리기 없음', !(await p.isVisible('#build-reset')) && !(await p.isVisible('#build-del')));
  await p.shot('03-build');
  const from = Object.keys(I.rec[m0]).find((id) => id !== I.partner && I.rec[m0][id] === 2) ?? Object.keys(I.rec[m0]).find((id) => id !== I.partner);
  await p.tap(`#build-slots [data-id="${from}"] .card`);
  const list = await pool(p);
  eq('덱에 없는 카드만 나온다', [...list].sort(), I.pool.filter((id) => !I.rec[m0][id]).sort());
  const gaps = list.map((id) => Math.abs(I.cost[id] - I.cost[from]));
  check('비용이 비슷한 카드부터', gaps.every((g, i) => !i || gaps[i - 1] <= g), gaps.join());
  check('무엇을 바꾸는지 보인다', (await p.innerText('#build-title')).includes(I.names[from]));
  await p.shot('03-pool');
  await p.click('#build-back');
  eq('뒤로 가면 그대로', same(await slots(p), I.rec[m0]), true);
  eq('아직 저장하지 않았다', (await p.save()).decks, []);
  await p.tap(`#build-slots [data-id="${from}"] .card`);
  const box = await p.locator('#build-pool .pool-item').nth(1).boundingBox();
  await p.mouse.move(box.x + 30, box.y + 40); await p.mouse.down(); await p.waitForTimeout(650);
  check('길게 누르면 자세히 보기', await p.isVisible('#inspect'));
  await p.mouse.up();
  if (await p.isVisible('#inspect')) await p.click('#inspect');
  check('길게 눌러도 바뀌지 않는다', await p.isVisible('#build-pool'));
  const [to] = list;
  await p.tap(`#build-pool [data-id="${to}"] .card`);
  const want = { ...I.rec[m0], [to]: I.rec[m0][from] };
  delete want[from];
  eq('같은 장수로 통째로 바뀐다', same(await slots(p), want), true);
  const s1 = await p.save();
  eq('저절로 저장된다', [s1.decks.length, s1.decks[0].main, same(s1.decks[0].cards, want)], [1, m0, true]);
  await p.tap(`#build-slots [data-id="${I.partner}"] .card`); await p.tap('#build-pool .card');
  check('짝을 빼면 알려 준다', (await p.innerText('#toast')).includes('짝이 빠졌어요'));
  eq('또 바꿔도 덱은 하나', (await p.save()).decks.length, 1);
  await p.click('#build-back');
  check('메인 고르기로 돌아온다', await p.isVisible('#decks'));
  eq('메인마다 하나씩 그대로', (await picks(p)).length, 3);
  check('짝이 없다고 알려 준다', (await p.innerText('#decks-info')).includes('이 덱에 없어요'));
  await p.click('#decks-play');
  eq('바꾼 덱으로 대전', same((await mine(p)).cards, (await p.save()).decks[0].cards), true);

  // ── 처음 덱으로 ──
  await p.reload();
  await p.click('.faction.f-flame'); await p.click('#decks-edit');
  await p.click('#build-reset');
  eq('한 번 더 묻는다', (await p.save()).decks.length, 1);
  await p.shot('03-reset');
  await p.click('#build-reset');
  eq('처음 덱으로 돌아온다', [(await p.save()).decks, same(await slots(p), I.rec[m0])], [[], true]);
  await p.click('#build-play');
  eq('카드 바꾸기에서 바로 대전', same((await mine(p)).cards, I.rec[m0]), true);

  // ── 저장해 둔 옛 덱 ──
  const ids = I.pool.slice(0, 16);
  const mixed = Object.fromEntries([...ids.slice(0, 13).map((id) => [id, 2]), ...ids.slice(13).map((id) => [id, 1])]); // 2장×13 + 1장×3 = 29
  const short = { [ids[0]]: 3, [ids[1]]: 1 };
  const d = (id, name, main, cards) => ({ id, name, faction: 'flame', main, cards });
  const olds = [d('d1', '제각각 덱', m0, mixed), d('d2', '덜 짠 덱', m1, short), d('d3', '메인 없는 덱', null, short), d('d4', '못 쓰는 덱', m2, I.rec[m2])];
  const z = await open({ storage: { 's2:save': { ...base, owned: [m0, m1], decks: olds } } });
  await z.click('.faction.f-flame');
  eq('옛 덱이 모두 보인다', (await z.locator('.pick-name').allInnerTexts()).map((t) => t.replace('🔒 ', '')).sort(), olds.map((x) => x.name).sort());
  await z.shot('03-old');
  eq('열기만 해서는 저장값이 그대로', (await z.save()).decks, olds);
  const none = await open({ storage: { 's2:save': { ...base, tickets: 1, decks: [olds[2]] } } });
  await none.click('.faction.f-flame');
  check('가진 메인이 없으면 메인 없는 옛 덱은 아직 안 보인다', (await none.locator('.main-pick').count()) === 0 && await none.isDisabled('#decks-play'));
  await none.click('.more-main'); await none.click('#gacha-draw'); await none.click('#gacha-show'); await none.click('#gacha-show'); await none.click('#gacha-close');
  eq('뽑으면 그 메인 아래에 보인다', await none.evaluate(() => [...document.querySelectorAll('.main-pick')].map((e) => [e.dataset.key, e.dataset.main])), [['d3', (await none.save()).owned[0]]]);
  await z.tap('[data-key="d4"] .card');
  check('메인이 없는 덱은 못 고르고 이유가 나온다', (await z.innerText('#toast')).includes('아직 없어요') && !(await z.evaluate(() => document.querySelector('[data-key="d4"]').classList.contains('on'))));
  await z.tap('[data-key="d1"] .card'); await z.click('#decks-edit');
  eq('장수 그대로 칸으로 보인다', same(await slots(z), mixed), true);
  const one = ids[13];
  await z.tap(`#build-slots [data-id="${one}"] .card`);
  const t1 = (await pool(z))[0];
  await z.tap(`#build-pool [data-id="${t1}"] .card`);
  eq('1장짜리 칸은 1장으로 바뀐다', (await slots(z))[t1], 1);
  eq('다른 덱은 건드리지 않는다', (await z.save()).decks.slice(1), olds.slice(1));
  await z.click('#build-back');
  for (const key of ['d2', 'd3']) {
    await z.tap(`[data-key="${key}"] .card`); await z.click('#decks-edit');
    const now = await slots(z);
    eq(`${key}: 덜 짠 덱은 채워져 있다`, [Object.values(now).reduce((a, b) => a + b, 0), now[ids[0]]], [29, 3]);
    await z.click('#build-back');
  }
  // 같은 메인의 덱이 둘이면 지울 수 있다
  const two = (await z.evaluate(() => document.querySelector('[data-key="d3"]').dataset.main));
  eq('메인 없던 덱은 가진 메인에 붙는다', two, m0);
  await z.tap('[data-key="d3"] .card'); await z.click('#decks-edit');
  await z.click('#build-del');
  eq('지우기는 한 번 더 묻는다', (await z.save()).decks.length, 4);
  await z.click('#build-del');
  eq('두 번 누르면 그 덱만 지운다', (await z.save()).decks.map((x) => x.id), ['d1', 'd2', 'd4']);
  eq('지우면 그 메인의 다른 덱이 골라져 있다', await z.evaluate(() => document.querySelector('.main-pick.on').dataset.key), 'd1');
  await z.tap('[data-key="d2"] .card'); await z.click('#decks-play');
  const filled = await mine(z);
  eq('덜 짠 옛 덱으로도 대전', [filled.main, Object.values(filled.cards).reduce((a, b) => a + b, 0)], [m1, 29]);

  // 저장한 덱이 가득 찼으면 바꾸지 않고 알린다
  const full = await open({ storage: { 's2:save': { ...base, owned: [m0, m1], decks: Array.from({ length: 5 }, (_, i) => d(`f${i}`, `덱 ${i}`, m0, I.rec[m0])) } } });
  await full.click('.faction.f-flame');
  await full.tap(`[data-key="${m1}"] .card`); await full.click('#decks-edit');
  await full.tap('#build-slots .card'); await full.tap('#build-pool .card');
  check('가득 찼다고 알린다', (await full.innerText('#toast')).includes('가득'));
  eq('옛 덱은 그대로 5개', (await full.save()).decks.length, 5);

  // 모든 해적단의 메인 설명이 작은 폰에서도 잘리지 않는다
  const t = await open({ viewport: SMALL, storage: { 's2:save': { ...base, allCards: true, freeUsed: Object.keys(FACTIONS) } } });
  for (const f of Object.keys(FACTIONS)) {
    await t.click(`.faction.f-${f}`);
    eq(`${FACTIONS[f].name} 메인 설명이 다 보인다`, await t.evaluate(() => { const box = document.querySelector('#decks .wide-panel'); return [...document.querySelectorAll('.main-pick .text')].filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent).concat(box.scrollHeight > box.clientHeight + 1 ? ['화면 넘침'] : []); }), []);
    await t.shot(`03-all-${f}`);
    await t.click('#decks-back');
  }

  for (const [at, viewport] of [['844×390', undefined], ['667×375', SMALL], ['1280×800', { width: 1280, height: 800 }], ['세로 390×844', { width: 390, height: 844 }]]) {
    const m = await open({ viewport, storage: { 's2:save': { ...base, owned: I.mains, decks: [d('d1', '이름이 아주아주 긴 덱', m0, mixed)] } } });
    const w = m.viewportSize().width;
    await m.click('.faction.f-flame');
    eq(`${at} 메인 고르기 버튼`, await m.badButtons('#decks'), []);
    check(`${at} 메인 고르기가 한 화면에`, await m.evaluate(() => { const e = document.querySelector('#decks .wide-panel'); return e.scrollHeight <= e.clientHeight + 1; }));
    if (w > 640) check(`${at} 메인 5장이 밀지 않아도 보인다`, await m.evaluate(() => { const e = document.getElementById('decks-list'); return e.scrollWidth <= e.clientWidth + 1; }));
    await m.shot(`03-mains-${w}`);
    await m.click('#decks-edit');
    eq(`${at} 가로 넘침 없음`, await m.overflowX(), 0);
    eq(`${at} 카드 바꾸기 버튼`, await m.badButtons('#build'), []);
    await m.shot(`03-build-${w}`);
    await m.tap('#build-slots .card');
    eq(`${at} 고르는 화면 버튼`, await m.badButtons('#build'), []);
    await m.shot(`03-pool-${w}`);
  }
});
