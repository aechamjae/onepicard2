import { run, SMALL } from './helper.mjs';

run('대전 화면', async ({ open, check, eq }) => {
  const crewSel = (side, i) => `#${side}-board .card:nth-child(${i + 1})`;
  // 내 선원 mine(시험용 속성들), 적 선원 theirs, 손패를 정한 판
  const setup = ({ engine, T, me, foe, s, arg }) => {
    const make = (id) => Object.assign(engine.makeCrew(id), { canAttack: true });
    me.board = arg.mine.map(make);
    foe.board = arg.theirs.map(make);
    me.hand = (arg.hand ?? []).map((id, i) => ({ uid: 90000 + i, defId: id }));
    me.wind = me.maxWind = 10;
    me.hull = arg.hull ?? me.hull;
    if (arg.sleep) for (const c of foe.board) c.canAttack = false;
  };
  // 화면에 뜨는 순서를 적는다: 강한 공격·시너지 이름, 떠오르는 숫자
  const watch = (p) => p.evaluate(() => {
    window.seen = [];
    window.t0 = performance.now();
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
      if (n.classList?.contains('fx-label')) seen.push(['name', n.textContent.trim(), Math.round(performance.now() - t0)]);
      if (n.classList?.contains('float')) seen.push(['num', n.textContent.trim(), Math.round(performance.now() - t0)]);
    }))).observe(document.body, { childList: true });
  });
  // waitForFunction은 비동기 함수의 약속을 기다리지 않으므로 직접 돌며 본다
  const idle = async (p) => {
    for (let n = 0; n < 160; n++) {
      if (!await p.evaluate(async () => (await import(`./${document.querySelector('script[type=module]').getAttribute('src')}`)).isBusy())) return;
      await p.waitForTimeout(50);
    }
    throw new Error('연출이 끝나지 않는다');
  };

  const p = await open();
  // 불은 자연에, 번개는 물에 강하다
  await p.battle(setup, { arg: { mine: ['t_fire', 't_bolt', 't_grass'], theirs: ['t_grass', 't_water', 't_fire'], hand: ['z_bolt', 't_water', 'z_grass'] } });
  await p.waitForTimeout(1300);
  const noAttr = await p.evaluate(() => [...document.querySelectorAll('#game .card')].filter((c) => !c.querySelector('.attr')?.textContent.trim()).length);
  eq('모든 카드에 속성 아이콘', noAttr, 0);
  await p.shot('05-battle');

  // 강한 상대 위에 +2
  const tips = () => p.evaluate(() => [...document.querySelectorAll('#foe-board .card')].map((c) => c.querySelector('.strong-tip')?.textContent.trim() ?? null));
  eq('고르기 전에는 없다', await tips(), [null, null, null]);
  await p.tap(crewSel('my', 0));
  eq('불 공격자를 고르면 자연 위에 +2', await tips(), ['+2', null, null]);
  await p.shot('05-tip');
  await p.tap(crewSel('my', 1));
  eq('번개로 바꾸면 물 위에', await tips(), [null, '+2', null]);
  await p.tap(crewSel('my', 2));
  eq('강한 상대가 없으면 없다', await tips(), [null, null, null]);
  await p.tap('#hand .card:nth-child(1)');
  eq('적 하나를 고르는 카드도', await tips(), [null, '+2', null]);
  await p.shot('05-hand');
  await p.tap('#hand .card:nth-child(1)');

  // 이름이 뜬 뒤 숫자
  await watch(p);
  await p.tap(crewSel('my', 1)); await p.tap(crewSel('foe', 1));
  await p.waitForSelector('.fx-label');
  check('이름이 떠 있는 동안 숫자는 그대로', (await p.innerText(`${crewSel('foe', 1)} .gem.hp`)) === '10');
  await p.waitForTimeout(80); await p.shot('05-strong');
  await idle(p);
  const seen = await p.evaluate(() => seen);
  const iName = seen.findIndex(([k, t]) => k === 'name' && t.includes('강하다! +2'));
  const iNum = seen.findIndex(([k, t]) => k === 'num' && t === '-4');
  check('강하다 → 피해 4', iName >= 0 && iNum > iName, JSON.stringify(seen));
  check('강한 공격 연출은 짧다', seen[iNum]?.[2] - seen[iName]?.[2] < 480, `${seen[iNum]?.[2] - seen[iName]?.[2]}ms`);
  eq('맞은 선원만 4 피해, 반격은 2', [await p.innerText(`${crewSel('foe', 0)} .gem.hp`), await p.innerText(`${crewSel('foe', 1)} .gem.hp`), await p.innerText(`${crewSel('my', 1)} .gem.hp`)], ['10', '6', '8']);

  // 강하지 않은 상대는 그냥 친다
  await p.evaluate(() => { seen.length = 0; });
  await p.tap(crewSel('my', 2)); await p.tap(crewSel('foe', 2)); await idle(p);
  eq('약한 상대에게는 이름이 안 뜬다', [(await p.evaluate(() => seen)).filter(([k]) => k === 'name').length, await p.innerText(`${crewSel('foe', 2)} .gem.hp`)], [0, '8']);
  // 카드로 줄 때
  await p.tap('#hand .card:nth-child(1)'); await p.tap(crewSel('foe', 1)); await idle(p);
  eq('카드의 1 피해도 3이 된다', await p.innerText(`${crewSel('foe', 1)} .gem.hp`), '3');

  // 연출이 모두 오류 없이
  await p.evaluate(async () => {
    const fx = await import('./src/fx.js'); const { ATTRS } = await import('./src/attrs.js');
    const [a, b] = document.querySelectorAll('#foe-board .card');
    for (const [id, x] of Object.entries(ATTRS)) await fx.playStrongFx(a, id, x.icon, 2);
    await fx.playStrongFx(null, 'fire', '🔥', 2);
    const t = performance.now(); await fx.playSynergyFx(a, b, '시험'); if (performance.now() - t > 850) throw new Error('시너지 연출이 길다');
    await fx.playSynergyFx(null, null, '시험');
  });
  check('여섯 속성의 강한 공격과 시너지 연출', true);

  // 시너지: 손패 🔗, 이름이 뜬 뒤 효과
  const y = await open();
  await y.battle(({ engine, T, me, foe }) => {
    T.def('s_a', { attr: 'grass' }); T.def('s_b', { attr: 'steel' });
    return import('./src/synergies.js').then(({ SYNERGIES }) => SYNERGIES.unshift({ id: 's_test', a: 's_a', b: 's_b', name: '시험 짝', text: '적 모두 3 피해.', effect: (g) => g.damageAllFoes(3) }));
  });
  await y.battle(({ engine, me, foe }) => {
    me.board = [engine.makeCrew('s_a')]; foe.board = [engine.makeCrew('t_ice')];
    me.hand = [{ uid: 90001, defId: 's_b' }, { uid: 90002, defId: 't_fire' }]; me.wind = me.maxWind = 10;
  });
  eq('짝이 갑판에 있는 손패에 🔗', await y.evaluate(() => [...document.querySelectorAll('#hand .card')].map((c) => !!c.querySelector('.link'))), [true, false]);
  await y.waitForTimeout(1200); await y.shot('05-link');
  await watch(y);
  await y.tap('#hand .card:nth-child(1)'); await y.tap('#hand .card:nth-child(1)');
  await y.waitForSelector('.fx-label'); await y.waitForTimeout(250); await y.shot('05-synergy');
  await idle(y);
  const ys = await y.evaluate(() => seen);
  check('시너지 이름 → 피해 숫자', ys.findIndex(([k, t]) => k === 'name' && t.includes('시험 짝')) >= 0 && ys.findIndex(([k, t]) => t === '-3') > ys.findIndex(([k]) => k === 'name'), JSON.stringify(ys));
  eq('두 번 그려지지 않는다', await y.locator('#my-board .card').count(), 2);

  // 여럿에게 주는 피해에는 안 붙는다
  const m = await open();
  await m.battle(({ T, me, foe, engine }) => {
    T.def('z_all', { type: 'tactic', cost: 0, attr: 'fire', effect: (g) => g.damageAllFoes(1), ai: () => false });
    foe.board = [0, 1].map(() => engine.makeCrew('t_grass'));
    me.hand = [{ uid: 90001, defId: 'z_all' }];
  });
  await watch(m);
  await m.tap('#hand .card');
  eq('광역 카드를 골라도 +2가 안 뜬다', await m.locator('.card .strong-tip').count(), 0);
  await m.tap('#hand .card');
  await idle(m);
  eq('광역 피해는 그대로 1', [await m.innerText(`${crewSel('foe', 0)} .gem.hp`), (await m.evaluate(() => seen)).filter(([k]) => k === 'name').length], ['9', 0]);

  // 연출 끔
  const f = await open({ storage: { 's2:fx': 'off' } });
  await f.battle(setup, { arg: { mine: ['t_fire'], theirs: ['t_grass'] } });
  await watch(f);
  await f.tap(crewSel('my', 0)); await f.tap(crewSel('foe', 0));
  await idle(f);
  const fs = await f.evaluate(() => seen);
  const [fn, fd] = [fs.find(([k]) => k === 'name'), fs.find(([k, t]) => /^-\d/.test(t))];
  check('연출을 꺼도 +2는 짧게 알린다', fn && fd && fd[2] - fn[2] < 330, JSON.stringify(fs));

  // 연타와 미리 고르기
  const c = await open();
  await c.battle(setup, { arg: { mine: ['t_fire', 't_bolt'], theirs: ['t_grass', 't_water'] } });
  await c.tap(crewSel('my', 0)); await c.tap(crewSel('foe', 0));
  await c.waitForTimeout(80);
  await c.tap(crewSel('my', 1));
  eq('미리 고를 때도 +2', await c.locator(`${crewSel('foe', 1)} .strong-tip`).count(), 1);
  await c.tap(crewSel('foe', 1));
  await c.waitForTimeout(300); await idle(c);
  eq('미리 고른 공격까지 이어서 친다', [await c.innerText(`${crewSel('foe', 0)} .gem.hp`), await c.innerText(`${crewSel('foe', 1)} .gem.hp`)], ['6', '6']);

  // 히어로 협회 규칙: 각성하면 알려 주고 표시가 남는다. 겁먹음 꼬리표. 공격 연출.
  const h = await open();
  await h.battle(async ({ engine, T, me, foe }) => {
    const { KEYWORDS } = await import('./src/cards.js');
    KEYWORDS.awaken ??= { name: '각성', desc: '시험' };
    T.def('hero_a', { attr: 'fire', keywords: ['awaken'] });
  });
  await h.battle(({ engine, me, foe }) => {
    me.board = [Object.assign(engine.makeCrew('hero_a'), { canAttack: true })];
    foe.board = [engine.makeCrew('t_fire'), Object.assign(engine.makeCrew('t_steel'), { frozen: true, frozenBy: 'fear' })];
  });
  await h.waitForTimeout(1300);
  check('겁먹음 꼬리표', (await h.innerText(`${crewSel('foe', 1)} .stun-tag`)).includes('겁먹음'));
  check('겁먹음 색이 있다', await h.evaluate(() => getComputedStyle(document.querySelector('.card.stun-fear .stun-tag')).backgroundColor !== getComputedStyle(Object.assign(document.body.appendChild(document.createElement('div')), { className: 'card stun-none', innerHTML: '<i class="stun-tag"></i>' }).firstChild).backgroundColor));
  await watch(h);
  await h.tap(crewSel('my', 0)); await h.tap(crewSel('foe', 0)); await idle(h);
  check('각성했다고 떠오른다', (await h.evaluate(() => seen)).some(([, t]) => t.includes('각성')), JSON.stringify(await h.evaluate(() => seen)));
  check('각성 표시가 남는다', (await h.innerText(`${crewSel('my', 0)} .status`)).includes('💢'));
  await h.shot('05-hero');
  await h.tap(crewSel('my', 0));
  check('자세히 보기에 각성', (await h.innerText('#inspect')).includes('각성함')); await h.tap('#inspect');
  eq('히어로 공격 연출', await h.evaluate(async () => {
    const fx = await import('./src/fx.js'); const [a, b] = [document.querySelector('#my-board .card'), document.querySelector('#foe-board .card')];
    const c = (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    const t = performance.now(); if (!fx.hasAttackFx('hero') || !fx.hasAttackFx('surgeon')) return '없음';
    await fx.playAttackFx('hero', { from: c(a), to: c(b), aEl: a, tEl: b }); return performance.now() - t < 700 ? '됨' : '길다';
  }), '됨');

  // 속성 고리
  await p.click('#ring-btn');
  const ring = await p.evaluate(async () => { const { ATTRS: A } = await import('./src/attrs.js'); const svg = document.querySelector('#ring-ov svg'); return [Object.values(A).every((a) => svg.textContent.includes(a.icon) && svg.textContent.includes(a.name) && svg.getAttribute('aria-label').includes(`${a.name} → ${A[a.beats].name}`)), svg.querySelectorAll('path[marker-end]').length]; });
  eq('고리에 여섯 속성과 화살표 6개', ring, [true, 6]);
  eq('고리가 스크롤 없이 보인다', await p.evaluate(() => { const e = document.querySelector('.ring-panel'); return Math.max(0, e.scrollHeight - e.clientHeight); }), 0);
  await p.shot('05-ring');
  await p.click('#ring-close');

  // 자세히 보기
  await p.tap(crewSel('foe', 2));
  const about = (await p.innerText('#inspect')).replace(/\s+/g, ' ');
  check('자세히 보기에 강하고 약한 속성', about.includes('🔥 불 — 🌿에 강함, 💧에 약함'), about);
  await p.shot('05-inspect'); await p.tap('#inspect');

  // 겹침과 크기
  for (const [at, viewport] of [['844×390', undefined], ['667×375', SMALL], ['1280×800', { width: 1280, height: 800 }]]) {
    const q = await open({ viewport });
    await q.battle(({ engine, me, foe, T }) => {
      T.def('kw', { keywords: ['guard', 'thorns'], name: '이름이 꽤 긴 선원' });
      const five = (ids) => ids.map((id, i) => Object.assign(engine.makeCrew(id), { canAttack: true, frozen: i % 2 === 0, frozenBy: 'ice', burning: i === 1, shield: i === 3 }));
      me.board = five(['t_fire', 'kw', 't_ice', 't_bolt', 't_steel']); foe.board = five(['t_fire', 't_water', 't_ice', 't_bolt', 't_steel']);
      me.hand = ['z_bolt', 't_fire', 't_water', 'z_ice', 't_steel', 'kw', 'z_fire', 'z_grass'].map((defId, i) => ({ uid: 9e4 + i, defId })); me.wind = me.maxWind = 10;
    });
    await q.waitForTimeout(1300);
    await q.tap('#hand .card:nth-child(1)');
    const hit = await q.evaluate(() => {
      // 이름은 칸이 아니라 글자가 차지한 자리로 본다
      const box = (e) => { if (!e.matches('.name')) return e.getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(e); const [t, b] = [r.getBoundingClientRect(), e.getBoundingClientRect()]; return { left: Math.max(t.left, b.left), right: Math.min(t.right, b.right), top: t.top, bottom: t.bottom }; };
      const over = (a, b) => { const [x, y] = [box(a), box(b)]; return Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1; };
      const out = [];
      for (const card of document.querySelectorAll('.deck-board .card')) {
        const parts = ['.stun-tag', '.strong-tip', '.attr', '.gem.atk', '.gem.hp', '.name'].map((s) => [s, card.querySelector(s)]).filter(([, e]) => e);
        parts.forEach(([s, a], i) => parts.slice(i + 1).forEach(([t, b]) => { if (over(a, b)) out.push(`${s}×${t}`); }));
      }
      return [...new Set(out)];
    });
    eq(`${at} 꼬리표와 +2가 겹치지 않는다`, hit, []);
    eq(`${at} 가로 넘침 없음`, await q.overflowX(), 0);
    eq(`${at} 옆줄 버튼 크기와 가림`, await q.badButtons('.side'), []);
    check(`${at} 옆줄이 화면 안에`, await q.evaluate(() => document.getElementById('my-hud').getBoundingClientRect().bottom <= innerHeight + 1 && document.getElementById('my-hud').getBoundingClientRect().top >= document.querySelector('.controls').getBoundingClientRect().bottom - 1 && document.querySelector('.controls').getBoundingClientRect().top >= document.getElementById('foe-hud').getBoundingClientRect().bottom - 1));
    const wide = await q.evaluate(() => [...document.querySelectorAll('.hud')].filter((h) => h.scrollWidth > h.clientWidth + 1).map((h) => `${h.id} ${h.scrollWidth}>${h.clientWidth}`));
    eq(`${at} 배 정보가 칸 안에`, wide, []);
    // 왼쪽·위로 얼마나 삐져나왔는지. 고른 카드의 움직임이 끝난 뒤에 잰다
    await q.waitForTimeout(300);
    const cut = await q.evaluate(() => { const [a, b] = [document.querySelector('#hand .card.selected .cost').getBoundingClientRect(), document.getElementById('hand').getBoundingClientRect()]; return [b.top - a.top, b.left - a.left].map(Math.round); });
    check(`${at} 고른 손패의 비용이 잘리지 않는다`, Math.max(...cut) <= 1, cut.join());
    await q.shot(`05-full-${q.viewportSize().width}`);
  }
});
