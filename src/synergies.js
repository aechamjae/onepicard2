// 시너지: 정해진 두 선원이 내 갑판에 함께 있게 되는 순간 한 판에 한 번 발동한다. 배열 순서가 발동 순서다.
// { id, a: defId, b: defId, name, text, effect: (g, crewA, crewB) => {} }
import { topFoe, pickFoes } from './cards.js';

export const SYNERGIES = [
  // ── 🔥 불꽃 요리단 ──
  { id: 'usopp', a: 'usopp', b: 'spicer', name: '필살 초록섬', text: '향신료로 자극한 씨앗이 적 갑판에서 한꺼번에 자란다. 모든 적 선원에게 1 피해.', effect: (g) => g.damageAllFoes(1) },
  { id: 'sanji', a: 'sanji', b: 'flambe', name: '디아블 잠브', text: '플람베 불로 다리를 달군다. 상디의 공격력 +3.', effect: (g, a) => g.buff(a.uid, 3, 0) },
  { id: 'chopper', a: 'chopper', b: 'herbalist', name: '럼블볼', text: '캐 온 약초로 럼블볼을 만들어 삼킨다. 쵸파에게 공격력 +2, 체력 +2.', effect: (g, a) => g.buff(a.uid, 2, 2) },
  { id: 'ace', a: 'ace', b: 'sabo', name: '형제의 잔', text: '의형제가 다시 나란히 서서 서로를 북돋운다. 두 선원 모두 공격력 +2.', effect: (g, a, b) => { g.buff(a.uid, 2, 0); g.buff(b.uid, 2, 0); } },
  { id: 'inferno', a: 'inferno', b: 'cook', name: '발라티에', text: '주방장이 나서자 식당 요리사 파티도 칼을 들고 싸운다. 파티가 공격력 +3을 얻고 이번 턴에 바로 공격할 수 있다.', effect: (g, a, b) => { g.buff(b.uid, 3, 0); g.ready(b.uid); } },

  // ── 🐙 심해 함대 ──
  { id: 'jinbe', a: 'jinbe', b: 'hachi', name: '태양 해적단', text: '같은 배를 탔던 어인 동료가 다시 손을 잡는다. 두 선원 모두 공격력 +1, 체력 +1.', effect: (g, a, b) => { g.buff(a.uid, 1, 1); g.buff(b.uid, 1, 1); } },
  { id: 'cachalot', a: 'cachalot', b: 'tom', name: '톰즈 워커즈', text: '조선공 톰이 배를 튼튼하게 고친다. 향유고래 순양함에게 체력 +3과 보호막.', effect: (g, a) => { g.buff(a.uid, 0, 3); g.shield(a.uid); } },
  { id: 'flotsam', a: 'flotsam', b: 'ursula', name: '불쌍한 영혼', text: '우르술라가 가리킨 적을 두 뱀장어가 함께 지진다. 공격력이 가장 높은 적 선원에게 3 피해.', effect: (g) => { const t = topFoe(g); if (t) g.damageCrew(t.uid, 3); } },
  { id: 'abyss', a: 'abyss', b: 'crocus', name: '쌍둥이 곶', text: '오랫동안 라분을 돌봐 온 등대지기 의사가 상처를 고친다. 라분의 체력을 모두 회복하고 보호막.', effect: (g, a) => { a.hp = Math.max(a.hp, a.maxHp); g.shield(a.uid); } },
  { id: 'seakraken', a: 'seakraken', b: 'smelt', name: '크라켄을 풀어라!', text: '얼음 창에 꿰인 적을 촉수가 붙잡아 얼린다. 무작위 적 선원 하나를 얼린다.', effect: (g) => { const t = g.randomFoeCrew(); if (t) g.freeze(t.uid); } },

  // ── ❄️ 아이스 에이지 ──
  { id: 'scrat', a: 'scrat', b: 'scratte', name: '내 도토리!', text: '둘이 도토리를 두고 다투다 얼음판이 갈라진다. 얼어붙은 적 선원 모두에게 2 피해.', effect: (g) => g.foe.board.filter((c) => c.frozen).map((c) => c.uid).forEach((uid) => g.damageCrew(uid, 2)) },
  { id: 'sid', a: 'sid', b: 'manny', name: '우린 한 무리', text: '사고뭉치 시드를 매니가 또 지켜 준다. 두 선원 모두 보호막.', effect: (g, a, b) => { g.shield(a.uid); g.shield(b.uid); } },
  { id: 'diego', a: 'diego', b: 'shira', name: '검치호의 사냥', text: '서로 짝이 된 두 검치호가 함께 덮친다. 두 선원 모두 이번 턴에 바로 공격할 수 있다.', effect: (g, a, b) => { g.ready(a.uid); g.ready(b.uid); } },
  { id: 'frostqueen', a: 'frostqueen', b: 'camel', name: '아이스 에이지', text: '캐멀을 타고 다가가 적 하나를 더 얼린다. 무작위 적 선원 하나를 얼린다.', effect: (g) => { const t = g.randomFoeCrew(); if (t) g.freeze(t.uid); } },
  { id: 'jarul', a: 'jarul', b: 'jorul', name: '엘바프의 전설', text: '거인 해적단을 함께 이끌던 두 선장이 나란히 선다. 두 선원 모두 체력 +3.', effect: (g, a, b) => { g.buff(a.uid, 0, 3); g.buff(b.uid, 0, 3); } },

  // ── ⚗️ 국가 연금술사 ──
  { id: 'edward', a: 'edward', b: 'winry', name: '등가교환이다!', text: '정비사 윈리가 망가진 의수를 고친다. 에드의 체력을 모두 회복하고 보호막.', effect: (g, a) => { a.hp = Math.max(a.hp, a.maxHp); g.shield(a.uid); } },
  { id: 'armstrong', a: 'armstrong', b: 'ross', name: '대대로 내려온 비기', text: '부하 로스 소위가 앞장서 소령을 지킨다. 암스트롱에게 보호막. 로스의 공격력 +2.', effect: (g, a, b) => { g.shield(a.uid); g.buff(b.uid, 2, 0); } },
  { id: 'kimblee', a: 'kimblee', b: 'jerso', name: '아름다운 폭발음', text: '제르소가 끈끈한 침으로 붙잡은 적을 킴블리가 터뜨린다. 공격력이 가장 높은 적 선원에게 2 피해를 주고, 다음 턴에 공격할 수 없게 한다.', effect: (g) => { const t = topFoe(g); if (t) { g.damageCrew(t.uid, 2); g.freeze(t.uid, 'grab'); } } },
  { id: 'alphonse', a: 'alphonse', b: 'maychang', name: '연단술', text: '메이가 연단술로 돕고 알이 메이를 지킨다. 알의 체력 +3. 메이에게 보호막.', effect: (g, a, b) => { g.buff(a.uid, 0, 3); g.shield(b.uid); } },
  { id: 'mustang', a: 'mustang', b: 'hawkeye', name: '매의 눈', text: '부관 호크아이가 뒤를 지키며 가장 위험한 적을 쏜다. 공격력이 가장 높은 적 선원에게 3 피해.', effect: (g) => { const t = topFoe(g); if (t) g.damageCrew(t.uid, 3); } },

  // ── 🐒 정글 원숭이 무리 ──
  { id: 'donkeykong', a: 'donkeykong', b: 'banana', name: '바나나는 내 거야!', text: '좋아하는 바나나를 먹고 힘이 솟는다. 동키콩에게 공격력 +2, 체력 +2.', effect: (g, a) => g.buff(a.uid, 2, 2) },
  { id: 'electivire', a: 'electivire', b: 'elekid', name: '10만 볼트', text: '어린 에레키드가 모은 전기를 에레키블이 한꺼번에 쏟는다. 무작위 적 선원에게 1 피해를 세 번.', effect: (g) => { for (let i = 0; i < 3; i++) { const t = g.randomFoeCrew(); if (t) g.damageCrew(t.uid, 1); } } },
  { id: 'wukong', a: 'wukong', b: 'fogscout', name: '근두운', text: '척후병이 피운 안개구름을 타고 다시 덮친다. 손오공이 보호막을 얻고 이번 턴에 바로 공격할 수 있다.', effect: (g, a) => { g.shield(a.uid); g.ready(a.uid); } },
  { id: 'kingkong', a: 'kingkong', b: 'chimp', name: '사랑의 주먹', text: '말썽쟁이를 손주처럼 혹독하게 단련시킨다. 장난꾸러기 원숭이에게 공격력 +3, 체력 +3.', effect: (g, a, b) => g.buff(b.uid, 3, 3) },
  { id: 'kraken', a: 'kraken', b: 'coconut', name: '석상의 가호', text: '공양을 받은 석상이 배를 지켜 준다. 내 배의 선체를 5 회복한다.', effect: (g) => g.healShip(5) },

  // ── ⚙️ 태엽 기계단 ──
  { id: 'vegapunk', a: 'vegapunk', b: 'cog', name: '과학의 힘', text: '가장 단순한 기계를 걸작으로 고쳐 놓는다. 톱니 일꾼에게 공격력 +2, 체력 +2.', effect: (g, a, b) => g.buff(b.uid, 2, 2) },
  { id: 'ironman', a: 'ironman', b: 'shielddrone', name: '리펄서 레이', text: '드론이 표적을 잡아 주면 양손에서 광선을 쏜다. 서로 다른 무작위 적 선원 둘에게 2 피해.', effect: (g) => pickFoes(g, 2).forEach((uid) => g.damageCrew(uid, 2)) },
  { id: 'golem', a: 'golem', b: 'tinker', name: '슈퍼!', text: '땜장이가 새 무기를 달아 준다. 커티프람에게 공격력 +2, 체력 +2.', effect: (g, a) => g.buff(a.uid, 2, 2) },
  { id: 'optimus', a: 'optimus', b: 'bumblebee', name: '오토봇, 출동!', text: '부하 범블비가 길을 열어 주자 대장이 전속력으로 들이받는다. 옵티머스 프라임의 공격력 +3.', effect: (g, a) => g.buff(a.uid, 3, 0) },
  { id: 'bigben', a: 'bigben', b: 'lookout', name: '종소리', text: '감시병이 꼭대기에서 종을 울려 적을 얼빠지게 한다. 서로 다른 무작위 적 선원 둘은 다음 턴에 공격할 수 없다.', effect: (g) => pickFoes(g, 2).forEach((uid) => g.freeze(uid, 'grab')) },

  // ── 🩺 잠수함 외과단 ──
  { id: 'kureha', a: 'kureha', b: 'hiriluk', name: '기적의 벚꽃', text: '드럼 왕국의 눈 위에 분홍 벚꽃이 흩날린다. 두 선원 모두 체력 +2. 카드 1장을 뽑는다.', effect: (g, a, b) => { g.buff(a.uid, 0, 2); g.buff(b.uid, 0, 2); g.draw(1); } },
  { id: 'frankenstein', a: 'frankenstein', b: 'igor', name: '살아났다!', text: '이고르가 번개 장치를 당기자 괴물이 벌떡 일어난다. 프랑켄슈타인의 괴물에게 공격력 +3.', effect: (g, a) => g.buff(a.uid, 3, 0) },
  { id: 'nemo', a: 'nemo', b: 'aronnax', name: '해저 2만 리', text: '함께 바닷속을 누비며 새로운 것을 찾아낸다. 카드 2장을 뽑는다.', effect: (g) => g.draw(2) },
  { id: 'law', a: 'law', b: 'bepo', name: '하트 해적단', text: '베포가 쓰러진 로우를 안고 바다로 달아난다. 로우가 처음 쓰러지면 체력 1로 한 번 되살아난다.', effect: (g, a) => g.grant(a.uid, 'ghost') },
  { id: 'strange', a: 'strange', b: 'wong', name: '시간을 되돌려', text: '두 마법사가 시간을 다치기 전으로 돌린다. 내 선원 모두의 체력을 모두 회복한다.', effect: (g) => g.me.board.forEach((c) => { c.hp = Math.max(c.hp, c.maxHp); }) },

  // ── 👊 히어로 협회 ──
  { id: 'metalbat', a: 'metalbat', b: 'zenko', name: '오빠 힘내!', text: '여동생 앞에서 질 수는 없다. 금속 배트에게 공격력 +2와 보호막.', effect: (g, a) => { g.buff(a.uid, 2, 0); g.shield(a.uid); } },
  { id: 'atomicsamurai', a: 'atomicsamurai', b: 'iaian', name: '아토믹 참', text: '제자가 틈을 만들자 스승이 산산이 베어 낸다. 공격력이 가장 높은 적 선원에게 3 피해.', effect: (g) => { const t = topFoe(g); if (t) g.damageCrew(t.uid, 3); } },
  { id: 'genos', a: 'genos', b: 'kuseno', name: '새 부품', text: '쿠세노 박사가 더 센 부품으로 갈아 끼워 준다. 제노스에게 공격력 +2, 체력 +2.', effect: (g, a) => g.buff(a.uid, 2, 2) },
  { id: 'tatsumaki', a: 'tatsumaki', b: 'fubuki', name: '에스퍼 자매', text: '자매가 염동력을 합쳐 적 갑판을 뒤흔든다. 모든 적 선원에게 1 피해.', effect: (g) => g.damageAllFoes(1) },
  { id: 'saitama', a: 'saitama', b: 'king', name: '지상 최강의 사나이', text: '다들 킹을 겁내는 사이 사이타마가 나선다. 사이타마가 이번 턴에 바로 공격할 수 있다.', effect: (g, a) => g.ready(a.uid) },
];
