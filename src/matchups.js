// node tools/matchups.js 2000 --write 로 만든 파일이다. 손으로 고치지 말고 밸런스를 바꾸면 다시 만든다.
// 견문색 AI끼리 해적단 쌍마다 2000판(선후공 번갈아)을 추천 덱으로 붙인 결과. rate[a][b] = a가 b를 이긴 비율, mains[id] = 그 메인 추천 덱의 승률.
export const MATCHUPS = {
 "games": 2000,
 "date": "2027-01-01",
 "rate": {
  "deep": {
   "flame": 0.575,
   "monkey": 0.302,
   "clock": 0.543,
   "frost": 0.562,
   "alchemy": 0.548,
   "surgeon": 0.513,
   "hero": 0.53
  },
  "flame": {
   "deep": 0.425,
   "monkey": 0.551,
   "clock": 0.513,
   "frost": 0.592,
   "alchemy": 0.445,
   "surgeon": 0.421,
   "hero": 0.521
  },
  "monkey": {
   "deep": 0.699,
   "flame": 0.45,
   "clock": 0.419,
   "frost": 0.684,
   "alchemy": 0.309,
   "surgeon": 0.5,
   "hero": 0.428
  },
  "clock": {
   "deep": 0.458,
   "flame": 0.487,
   "monkey": 0.582,
   "frost": 0.393,
   "alchemy": 0.521,
   "surgeon": 0.587,
   "hero": 0.438
  },
  "frost": {
   "deep": 0.439,
   "flame": 0.408,
   "monkey": 0.316,
   "clock": 0.607,
   "alchemy": 0.679,
   "surgeon": 0.454,
   "hero": 0.537
  },
  "alchemy": {
   "deep": 0.452,
   "flame": 0.555,
   "monkey": 0.691,
   "clock": 0.479,
   "frost": 0.322,
   "surgeon": 0.486,
   "hero": 0.504
  },
  "surgeon": {
   "deep": 0.487,
   "flame": 0.58,
   "monkey": 0.5,
   "clock": 0.414,
   "frost": 0.547,
   "alchemy": 0.514,
   "hero": 0.442
  },
  "hero": {
   "deep": 0.47,
   "flame": 0.479,
   "monkey": 0.572,
   "clock": 0.562,
   "frost": 0.464,
   "alchemy": 0.496,
   "surgeon": 0.558
  }
 },
 "mains": {
  "jinbe": 0.503,
  "usopp": 0.48,
  "cachalot": 0.482,
  "sanji": 0.494,
  "flotsam": 0.525,
  "chopper": 0.484,
  "abyss": 0.495,
  "ace": 0.52,
  "seakraken": 0.546,
  "inferno": 0.498,
  "donkeykong": 0.488,
  "electivire": 0.504,
  "wukong": 0.505,
  "kingkong": 0.515,
  "kraken": 0.478,
  "vegapunk": 0.542,
  "ironman": 0.483,
  "golem": 0.464,
  "optimus": 0.517,
  "bigben": 0.469,
  "scrat": 0.518,
  "sid": 0.468,
  "diego": 0.531,
  "frostqueen": 0.464,
  "jarul": 0.475,
  "edward": 0.519,
  "armstrong": 0.486,
  "kimblee": 0.483,
  "alphonse": 0.506,
  "mustang": 0.499,
  "kureha": 0.495,
  "frankenstein": 0.516,
  "nemo": 0.52,
  "law": 0.475,
  "strange": 0.481,
  "metalbat": 0.523,
  "atomicsamurai": 0.523,
  "genos": 0.491,
  "tatsumaki": 0.499,
  "saitama": 0.536
 }
};
