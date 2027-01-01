// 기기마다 화면을 꽉 채우고, 넘치거나 잘리거나 가려지는 것이 없는지 본다.
//   node test/ui/devices.mjs [0~5]   숫자를 주면 기기를 여섯으로 나눈 그 묶음만 본다.
import { run, DEVICES } from './helper.mjs';
import { FACTIONS, CARDS } from '../../src/cards.js';

const part = process.argv[2];
const list = Object.entries(DEVICES).filter((_, i) => part === undefined || i % 6 === Number(part));
// 화면 전체로 쓰는 창이 화면과 같은 크기이고, 밀지 않아도 다 보이는지
const full = (sel) => {
  const e = document.querySelector(sel);
  const r = e.getBoundingClientRect();
  return [Math.round(innerWidth - r.width), Math.round(innerHeight - r.height), Math.max(0, e.scrollHeight - e.clientHeight - 1), Math.max(0, e.scrollWidth - e.clientWidth - 1)];
};

await run('기기별 화면', async ({ open, check, eq }) => {
  const mains = Object.keys(CARDS).filter((id) => CARDS[id].main);
  const save = { v: 1, owned: mains, allCards: true, freeUsed: Object.keys(FACTIONS), tickets: 3, decks: [], draft: null };
  const one = async ([at, viewport]) => {
    const w = `${viewport.width}x${viewport.height}`;
    const p = await open({ viewport, storage: { 's2:save': save } });
    eq(`${at} 시작 화면이 꽉 차고 다 보인다`, await p.evaluate(full, '.start-panel'), [0, 0, 0, 0]);
    eq(`${at} 해적단 글자가 칸 안에`, await p.evaluate(() => [...document.querySelectorAll('#faction-list .faction')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.trim().slice(0, 10))), []);
    await p.shot(`10-${w}-1`);
    for (const f of ['flame', 'hero', 'surgeon']) {
      await p.click(`.faction.f-${f}`);
      eq(`${at} ${f} 메인 고르기가 꽉 차고 다 보인다`, await p.evaluate(full, '#decks .wide-panel'), [0, 0, 0, 0]);
      eq(`${at} ${f} 메인 5장이 밀지 않아도 보인다`, await p.evaluate(() => [...document.querySelectorAll('.main-pick')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight; }).length), 0);
      if (f === 'flame') await p.shot(`10-${w}-2`);
      await p.click('#decks-back');
    }
    await p.click('#gacha-btn');
    eq(`${at} 뽑기가 꽉 찬다`, (await p.evaluate(full, '#gacha .wide-panel')).filter((_, i) => i !== 2), [0, 0, 0]);
    await p.shot(`10-${w}-3`); await p.click('#gacha-close');

    await p.battle(({ engine, me, foe }) => {
      const crew = ['usopp', 'sanji', 'chopper', 'ace', 'usopp'].map((id) => Object.assign(engine.makeCrew(id), { canAttack: true }));
      me.board = crew; foe.board = crew.map((c) => ({ ...c, uid: c.uid + 5e4, frozen: true, frozenBy: 'ice' }));
      me.hand = ['usopp', 'sanji', 'chopper', 'ace', 'usopp', 'sanji', 'chopper', 'ace'].map((defId, i) => ({ uid: 9e4 + i, defId })); me.wind = me.maxWind = 10;
    });
    await p.waitForTimeout(1300);
    eq(`${at} 대전이 화면에 꽉 차고 넘치지 않는다`, await p.evaluate(full, '#game'), [0, 0, 0, 0]);
    // 비용, 공격력, 체력 동그라미까지 화면과 갑판 안에 있는지
    eq(`${at} 선원 5명이 갑판 안에`, await p.evaluate(() => [...document.querySelectorAll('.deck-board')].flatMap((b) => { const o = b.getBoundingClientRect(); return [...b.querySelectorAll('.card, .gem')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < o.left - 1 || r.right > o.right + 1 || r.top < o.top - 1 || r.bottom > o.bottom + 1; }).map((e) => `${b.id} ${e.className}`); })), []);
    eq(`${at} 선원끼리 겹치지 않는다`, await p.evaluate(() => [...document.querySelectorAll('.deck-board .card + .card')].filter((e) => e.getBoundingClientRect().left < e.previousElementSibling.getBoundingClientRect().right).length), 0);
    eq(`${at} 손패가 위아래로 잘리지 않는다`, await p.evaluate(() => { const o = document.getElementById('hand'); const b = o.getBoundingClientRect().top + o.clientHeight; return [...o.querySelectorAll('.gem, .cost')].filter((e) => { const r = e.getBoundingClientRect(); return r.top < o.getBoundingClientRect().top - 1 || r.bottom > Math.min(b, innerHeight) + 1; }).length; }), 0);
    eq(`${at} 배 정보가 칸 안에`, await p.evaluate(() => [...document.querySelectorAll('.hud')].filter((h) => h.scrollWidth > h.clientWidth + 1 || h.scrollHeight > h.clientHeight + 1).map((h) => h.id)), []);
    eq(`${at} 대전 버튼 크기와 가림`, await p.badButtons('.side', viewport.height < 331 || viewport.width < 360 || (viewport.width < viewport.height && viewport.height < 660) ? 32 : 40), []);
    check(`${at} 세로여도 막지 않는다`, !(await p.$('#rotate')));
    await p.shot(`10-${w}-4`);
  };
  for (let i = 0; i < list.length; i += 3) await Promise.all(list.slice(i, i + 3).map(one));
});
