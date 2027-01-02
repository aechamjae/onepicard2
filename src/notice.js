// 📢 공지사항: 버전별로 바뀐 점. 새 버전을 아직 안 봤으면 버튼에 빨간 점을 띄운다.
// 새 버전을 낼 때 NOTES 맨 앞에 항목을 하나 추가한다.

export const NOTES = [
  {
    version: '3.1.0',
    items: [
      '공격력이 0인 선원도 강한 속성의 적을 때리면 피해 +2가 붙어요.',
      '금속 배트, 아토믹 사무라이, 제노스, 사이타마의 그림을 시즌1과 똑같이 맞추고, 야를과 요를은 멋진 할아버지로 바꿨어요.',
      '나침반 점술가, 작살 사수, 화약통 폭파범이 시즌1 이름과 그림으로 돌아왔어요. 시즌1의 다른 카드와 그림이 겹치던 카드들은 새 그림으로 바꿨어요. 능력치는 그대로예요.',
      '아이패드와 아이폰에서 화면이 꽉 차요. 큰 화면에서는 글자와 카드도 함께 커지고, 세로로 들어도 그대로 할 수 있어요.',
      '게임이 훨씬 단순해졌어요. 메인 카드만 고르면 덱이 완성돼 있고, 새로 외울 규칙은 하나뿐이에요. 강한 속성으로 때리면 피해 +2! 짜 둔 덱은 그대로 남아 있어요.',
      '새 해적단 둘이 왔어요. 메스를 든 🩺 잠수함 외과단과, 맞고 버틸수록 강해지는 👊 히어로 협회예요. 첫 메인 카드는 무료로 뽑을 수 있어요.',
    ],
  },
  {
    version: '3.0.0',
    items: [
      '원피카 2가 열렸어요! 뽑기로 얻은 메인 카드로 나만의 덱을 만들어요.',
      '해적단마다 첫 뽑기는 무료예요. AI에게 이기면 뽑기권을 1장 받아요.',
      '모든 카드에 속성이 생겼어요.',
      '정해진 두 선원이 내 갑판에 함께 서면 🔗 시너지가 발동해요.',
      '🎴 드래프트: 카드 3장 중 1장씩 11번만 고르면 덱이 완성돼요. 고른 카드는 3장씩 들어가요.',
      '원피카 2는 시즌1과 따로 설치하는 앱이에요. 시즌1과 시즌1 전적은 그대로 남아 있어요.',
    ],
  },
];

const $ = (id) => document.getElementById(id);
const KEY = 's2:noticeSeen';

function seen() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

export function renderNoticeDot() {
  $('notice-btn').querySelector('.dot').hidden = seen() === NOTES[0].version;
}

export function openNotice() {
  $('notice-body').innerHTML = NOTES.map((n, i) => `
    <section class="notice-ver">
      <h3>v${n.version}${i === 0 ? ' <span class="new">최신</span>' : ''}</h3>
      <ul>${n.items.map((t) => `<li>${t}</li>`).join('')}</ul>
    </section>`).join('');
  $('notice').hidden = false;
  try { localStorage.setItem(KEY, NOTES[0].version); } catch {}
  renderNoticeDot();
}

export function setupNotice() {
  $('notice-btn').onclick = openNotice;
  $('notice-close').onclick = () => { $('notice').hidden = true; };
  $('notice').onclick = (e) => { if (e.target.id === 'notice') $('notice').hidden = true; };
  renderNoticeDot();
}
