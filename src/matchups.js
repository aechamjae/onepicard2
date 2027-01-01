// node tools/matchups.js 2000 --write 로 만든 파일이다. 손으로 고치지 말고 밸런스를 바꾸면 다시 만든다.
// 견문색 AI끼리 해적단 쌍마다 2000판(선후공 번갈아)을 추천 덱으로 붙인 결과. rate[a][b] = a가 b를 이긴 비율, mains[id] = 그 메인 추천 덱의 승률.
export const MATCHUPS = {
 "games": 2000,
 "date": "2027-01-01",
 "rate": {
  "deep": {
   "flame": 0.668,
   "monkey": 0.453,
   "clock": 0.381,
   "frost": 0.559,
   "alchemy": 0.481
  },
  "flame": {
   "deep": 0.332,
   "monkey": 0.466,
   "clock": 0.601,
   "frost": 0.5,
   "alchemy": 0.577
  },
  "monkey": {
   "deep": 0.547,
   "flame": 0.535,
   "clock": 0.554,
   "frost": 0.34,
   "alchemy": 0.501
  },
  "clock": {
   "deep": 0.62,
   "flame": 0.399,
   "monkey": 0.446,
   "frost": 0.655,
   "alchemy": 0.437
  },
  "frost": {
   "deep": 0.441,
   "flame": 0.5,
   "monkey": 0.661,
   "clock": 0.345,
   "alchemy": 0.497
  },
  "alchemy": {
   "deep": 0.52,
   "flame": 0.423,
   "monkey": 0.499,
   "clock": 0.564,
   "frost": 0.503
  }
 },
 "mains": {
  "jinbe": 0.496,
  "usopp": 0.495,
  "cachalot": 0.507,
  "sanji": 0.529,
  "flotsam": 0.531,
  "chopper": 0.511,
  "abyss": 0.503,
  "ace": 0.481,
  "seakraken": 0.503,
  "inferno": 0.46,
  "donkeykong": 0.528,
  "electivire": 0.454,
  "wukong": 0.519,
  "kingkong": 0.492,
  "kraken": 0.484,
  "vegapunk": 0.52,
  "ironman": 0.525,
  "golem": 0.491,
  "optimus": 0.498,
  "bigben": 0.524,
  "scrat": 0.493,
  "sid": 0.472,
  "diego": 0.504,
  "frostqueen": 0.463,
  "jarul": 0.511,
  "edward": 0.505,
  "armstrong": 0.493,
  "kimblee": 0.53,
  "alphonse": 0.497,
  "mustang": 0.485
 }
};
