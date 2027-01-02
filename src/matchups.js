// node tools/matchups.js 2000 --write 로 만든 파일이다. 손으로 고치지 말고 밸런스를 바꾸면 다시 만든다.
// 견문색 AI끼리 해적단 쌍마다 2000판(선후공 번갈아)을 추천 덱으로 붙인 결과. rate[a][b] = a가 b를 이긴 비율, mains[id] = 그 메인 추천 덱의 승률.
export const MATCHUPS = {
 "games": 2000,
 "date": "2027-01-02",
 "rate": {
  "deep": {
   "flame": 0.548,
   "monkey": 0.304,
   "clock": 0.516,
   "frost": 0.547,
   "alchemy": 0.556,
   "surgeon": 0.504,
   "hero": 0.531
  },
  "flame": {
   "deep": 0.452,
   "monkey": 0.545,
   "clock": 0.534,
   "frost": 0.607,
   "alchemy": 0.433,
   "surgeon": 0.438,
   "hero": 0.53
  },
  "monkey": {
   "deep": 0.696,
   "flame": 0.456,
   "clock": 0.403,
   "frost": 0.71,
   "alchemy": 0.293,
   "surgeon": 0.528,
   "hero": 0.441
  },
  "clock": {
   "deep": 0.485,
   "flame": 0.467,
   "monkey": 0.597,
   "frost": 0.399,
   "alchemy": 0.501,
   "surgeon": 0.56,
   "hero": 0.435
  },
  "frost": {
   "deep": 0.454,
   "flame": 0.393,
   "monkey": 0.291,
   "clock": 0.601,
   "alchemy": 0.697,
   "surgeon": 0.457,
   "hero": 0.526
  },
  "alchemy": {
   "deep": 0.445,
   "flame": 0.568,
   "monkey": 0.707,
   "clock": 0.499,
   "frost": 0.304,
   "surgeon": 0.496,
   "hero": 0.533
  },
  "surgeon": {
   "deep": 0.496,
   "flame": 0.562,
   "monkey": 0.472,
   "clock": 0.441,
   "frost": 0.543,
   "alchemy": 0.504,
   "hero": 0.453
  },
  "hero": {
   "deep": 0.47,
   "flame": 0.47,
   "monkey": 0.559,
   "clock": 0.566,
   "frost": 0.474,
   "alchemy": 0.467,
   "surgeon": 0.548
  }
 },
 "mains": {
  "jinbe": 0.501,
  "usopp": 0.497,
  "cachalot": 0.471,
  "sanji": 0.517,
  "flotsam": 0.506,
  "chopper": 0.498,
  "abyss": 0.486,
  "ace": 0.531,
  "seakraken": 0.539,
  "inferno": 0.484,
  "donkeykong": 0.502,
  "electivire": 0.508,
  "wukong": 0.513,
  "kingkong": 0.518,
  "kraken": 0.478,
  "vegapunk": 0.534,
  "ironman": 0.494,
  "golem": 0.463,
  "optimus": 0.499,
  "bigben": 0.469,
  "scrat": 0.509,
  "sid": 0.464,
  "diego": 0.532,
  "frostqueen": 0.466,
  "jarul": 0.471,
  "edward": 0.532,
  "armstrong": 0.506,
  "kimblee": 0.492,
  "alphonse": 0.506,
  "mustang": 0.5,
  "kureha": 0.503,
  "frankenstein": 0.492,
  "nemo": 0.525,
  "law": 0.486,
  "strange": 0.472,
  "metalbat": 0.523,
  "atomicsamurai": 0.521,
  "genos": 0.484,
  "tatsumaki": 0.476,
  "saitama": 0.535
 }
};
