// 메인마다 추천 덱 하나. 메인을 고르면 자동으로 완성되는 덱이고 상대 AI도 쓴다.
// 일반 카드 10종 29장만 적는다(3장씩, 마지막 한 종만 2장). 메인은 넣지 않는다. 시너지 짝은 맨 앞에 3장.
export const RECOMMENDED = {
  // 적 여럿을 조금씩 깎고 하나씩 저격한다
  usopp: { cards: { spicer: 3, spicy: 3, vine: 3, deckhand: 3, bananapeel: 3, bat: 3, sabo: 3, hotpot: 3, firebomb: 3, twinflame: 2 } },
  // 싼 돌격 선원으로 초반부터 몰아친다
  sanji: { cards: { flambe: 3, ember: 3, sleddog: 3, fuse: 3, parrot: 3, twinflame: 3, skewer: 3, drum: 3, hotpot: 3, sabo: 2 } },
  // 수호와 회복으로 버티며 불로 말린다
  chopper: { cards: { herbalist: 3, cactus: 3, cook: 3, feast: 3, gorilla: 3, spicy: 3, deckhand: 3, firebomb: 3, volcano: 3, twinflame: 2 } },
  // 불을 잔뜩 붙이고 한 번에 쓸어버린다
  ace: { cards: { sabo: 3, spicy: 3, volcano: 3, skewer: 3, ember: 3, carpenter: 3, grill: 3, veteran: 3, hotpot: 3, steamspider: 2 } },
  // 요리로 버티다 후반에 판 전체를 태운다
  inferno: { cards: { cook: 3, herbalist: 3, cactus: 3, fireship: 3, twinflame: 3, supply: 3, sentinel: 3, grill: 3, gull: 3, tide: 2 } },
  // 싼 물·얼음 선원으로 빠르게 공격한다
  jinbe: { cards: { hachi: 3, gull: 3, smelt: 3, sleddog: 3, icepick: 3, fogscout: 3, parrot: 3, overclock: 3, tide: 3, blizzard: 2 } },
  // 수호 선원을 겹겹이 세운다
  cachalot: { cards: { tom: 3, sentinel: 3, turtle: 3, snowguard: 3, puffer: 3, ursula: 3, iceram: 3, icetrap: 3, smelt: 3, snowman: 2 } },
  // 센 적을 약하게 만들고 연타로 잡는다
  flotsam: { cards: { ursula: 3, hachi: 3, boltsword: 3, laundry: 3, boltarrow: 3, tsunami: 3, sentinel: 3, gull: 3, icefisher: 3, parrot: 2 } },
  // 라분을 지키며 보물로 이긴다
  abyss: { cards: { crocus: 3, sentinel: 3, hachi: 3, ursula: 3, tide: 3, chainguard: 3, supply: 3, turtle: 3, fogscout: 3, iceram: 2 } },
  // 얼리며 버티다 크라켄으로 쓸어버린다
  seakraken: { cards: { smelt: 3, icetrap: 3, snowguard: 3, polar: 3, blizzard: 3, fogscout: 3, lookout: 3, barrel: 3, overclock: 3, turtle: 2 } },
  // 적을 얼린 다음 깨부순다
  scrat: { cards: { scratte: 3, icetrap: 3, icicle: 3, camel: 3, icepick: 3, carpenter: 3, icefisher: 3, turret: 3, volley: 3, blizzard: 2 } },
  // 든든한 무리를 세우고 모든 적을 깎는다
  sid: { cards: { manny: 3, laundry: 3, gull: 3, jorul: 3, camel: 3, snowguard: 3, sentinel: 3, puffer: 3, shira: 3, tsunami: 2 } },
  // 적이 얼어 쉬는 사이 계속 몰아친다
  diego: { cards: { shira: 3, icetrap: 3, sleddog: 3, iceram: 3, icepick: 3, parrot: 3, snowman: 3, supply: 3, veteran: 3, gull: 2 } },
  // 적의 턴을 계속 멈춰 세운다
  frostqueen: { cards: { camel: 3, icetrap: 3, anchor: 3, snowguard: 3, polar: 3, laundry: 3, snowman: 3, jorul: 3, barrel: 3, sentinel: 2 } },
  // 큰 수호 선원 뒤에서 버틴다
  jarul: { cards: { jorul: 3, manny: 3, sentinel: 3, chainguard: 3, turtle: 3, scratte: 3, sleddog: 3, camel: 3, carpenter: 3, puffer: 2 } },
  // 손패를 바쳐 일찍 큰 선원을 세운다
  edward: { cards: { winry: 3, amulet: 3, carpenter: 3, boltsword: 3, lookout: 3, veteran: 3, oil: 3, volley: 3, parrot: 3, twins: 2 } },
  // 손패를 모아 두었다가 모든 적을 친다
  armstrong: { cards: { ross: 3, jerso: 3, volley: 3, lookout: 3, supply: 3, carpenter: 3, maychang: 3, chainguard: 3, veteran: 3, turret: 2 } },
  // 쓰러져도 이득인 선원으로 맞바꾼다
  kimblee: { cards: { jerso: 3, ember: 3, firebomb: 3, fuse: 3, cannon: 3, carpenter: 3, parrot: 3, hawkeye: 3, turret: 3, twinflame: 2 } },
  // 돌벽과 수호로 막으며 손패를 모은다
  alphonse: { cards: { maychang: 3, chainguard: 3, ross: 3, amulet: 3, supply: 3, cactus: 3, winry: 3, turret: 3, herbalist: 3, steamspider: 2 } },
  // 중반을 버티고 불로 판을 뒤집는다
  mustang: { cards: { hawkeye: 3, hotpot: 3, grill: 3, ember: 3, firebomb: 3, deckhand: 3, twins: 3, cannon: 3, skewer: 3, volcano: 2 } },
  // 싼 원숭이를 쏟아 내 일찍 끝낸다
  donkeykong: { cards: { banana: 3, chimp: 3, troop: 3, drum: 3, parrot: 3, shipcat: 3, bat: 3, twins: 3, cactus: 3, deckhand: 2 } },
  // 번개로 여러 적을 연달아 지진다
  electivire: { cards: { elekid: 3, boltarrow: 3, boltsword: 3, parrot: 3, thunderdrum: 3, herbalist: 3, vine: 3, bananapeel: 3, gorilla: 3, stormship: 2 } },
  // 꼬마 원숭이로 길을 트고 손오공이 마무리한다
  wukong: { cards: { fogscout: 3, chimp: 3, banana: 3, troop: 3, lookout: 3, bat: 3, boltsword: 3, map: 3, thunderdrum: 3, gorilla: 2 } },
  // 갑판을 가득 채우고 모두 함께 강해진다
  kingkong: { cards: { chimp: 3, banana: 3, deckhand: 3, cactus: 3, orangutan: 3, gorilla: 3, bananapeel: 3, drum: 3, thunderdrum: 3, feast: 2 } },
  // 방패 뒤에서 버티다 큰 석상으로 이긴다
  kraken: { cards: { coconut: 3, cactus: 3, deckhand: 3, herbalist: 3, gorilla: 3, chainguard: 3, lookout: 3, feast: 3, boltsword: 3, stormship: 2 } },
  // 싼 성장 선원을 깔아 함께 키운다
  vegapunk: { cards: { cog: 3, shielddrone: 3, windup: 3, rewind: 3, steamspider: 3, veteran: 3, map: 3, boltsword: 3, shipcat: 3, turret: 2 } },
  // 드론이 앞을 막고 모든 적을 쏜다
  ironman: { cards: { shielddrone: 3, bumblebee: 3, volley: 3, boltarrow: 3, thunderdrum: 3, carpenter: 3, veteran: 3, windup: 3, stormship: 3, cog: 2 } },
  // 커티프람 하나에 강화를 몰아준다
  golem: { cards: { tinker: 3, oil: 3, amulet: 3, carpenter: 3, veteran: 3, boltsword: 3, cog: 3, chainguard: 3, supply: 3, shielddrone: 2 } },
  // 돌격 선원으로 한 번에 몰아친다
  optimus: { cards: { bumblebee: 3, parrot: 3, shipcat: 3, sleddog: 3, boltsword: 3, lookout: 3, overclock: 3, amulet: 3, supply: 3, veteran: 2 } },
  // 수호와 카드 뽑기로 오래 버틴다
  bigben: { cards: { lookout: 3, turret: 3, chainguard: 3, supply: 3, sentinel: 3, snowguard: 3, boltarrow: 3, shipcat: 3, stormship: 3, map: 2 } },
};
