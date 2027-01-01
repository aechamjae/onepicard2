// 속성과 상성. 엔진과 화면이 함께 쓴다.

// beats: 이 속성이 강한 상대. 💧 → 🔥 → ⚙️ → ❄️ → 🌿 → ⚡ → 💧
export const ATTRS = {
  fire: { name: '불', icon: '🔥', beats: 'steel' },
  water: { name: '물', icon: '💧', beats: 'fire' },
  ice: { name: '얼음', icon: '❄️', beats: 'grass' },
  bolt: { name: '번개', icon: '⚡', beats: 'water' },
  grass: { name: '풀', icon: '🌿', beats: 'bolt' },
  steel: { name: '강철', icon: '⚙️', beats: 'ice' },
};

// attr이 targetAttr에 강한지. 어느 쪽이든 속성이 없으면 false.
export const isStrong = (attr, targetAttr) => !!targetAttr && ATTRS[attr]?.beats === targetAttr;
