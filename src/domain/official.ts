// MOCK DATA: invented values for demonstration only. Do not use them for diet decisions.
// Replace with official records by running scripts/import-foods.ts; see README.
import type { Nutrients } from './nutrients.ts';

export type Official = { source: 'inmu' | 'anamai' | 'mock'; code: string; name: string; per100: Nutrients };

export const OFFICIAL: Record<string, Official> = {
 "pad_thai": {
  "source": "mock",
  "code": "MOCK-001",
  "name": "pad_thai",
  "per100": {
   "kcal": 156,
   "protein": 11,
   "carb": 11.5,
   "fat": 7.3,
   "satFat": 2.1,
   "sugar": 1.7,
   "fiber": 0.5,
   "sodium": 247,
   "cholesterol": 47
  }
 },
 "pad_see_ew": {
  "source": "mock",
  "code": "MOCK-002",
  "name": "pad_see_ew",
  "per100": {
   "kcal": 185,
   "protein": 11.9,
   "carb": 14.2,
   "fat": 9,
   "satFat": 2.5,
   "sugar": 2.2,
   "fiber": 0.7,
   "sodium": 201,
   "cholesterol": 46
  }
 },
 "pad_kee_mao": {
  "source": "mock",
  "code": "MOCK-003",
  "name": "pad_kee_mao",
  "per100": {
   "kcal": 162,
   "protein": 9,
   "carb": 12.9,
   "fat": 8.3,
   "satFat": 2.9,
   "sugar": 1.8,
   "fiber": 0.6,
   "sodium": 245,
   "cholesterol": 37
  }
 },
 "rad_na": {
  "source": "mock",
  "code": "MOCK-004",
  "name": "rad_na",
  "per100": {
   "kcal": 174,
   "protein": 10.8,
   "carb": 11,
   "fat": 9.6,
   "satFat": 2.8,
   "sugar": 1.4,
   "fiber": 0.6,
   "sodium": 202,
   "cholesterol": 48
  }
 },
 "khao_soi": {
  "source": "mock",
  "code": "MOCK-005",
  "name": "khao_soi",
  "per100": {
   "kcal": 146,
   "protein": 8.2,
   "carb": 11,
   "fat": 7.7,
   "satFat": 2.2,
   "sugar": 1.6,
   "fiber": 0.5,
   "sodium": 250,
   "cholesterol": 42
  }
 },
 "noodle_soup": {
  "source": "mock",
  "code": "MOCK-006",
  "name": "noodle_soup",
  "per100": {
   "kcal": 149,
   "protein": 3.4,
   "carb": 26.8,
   "fat": 3.1,
   "satFat": 1.1,
   "sugar": 4.5,
   "fiber": 1.3,
   "sodium": 249,
   "cholesterol": 42
  }
 },
 "yen_ta_fo": {
  "source": "mock",
  "code": "MOCK-007",
  "name": "yen_ta_fo",
  "per100": {
   "kcal": 185,
   "protein": 11.8,
   "carb": 11.8,
   "fat": 10.1,
   "satFat": 2.9,
   "sugar": 2,
   "fiber": 0.5,
   "sodium": 293,
   "cholesterol": 38
  }
 },
 "khanom_jeen": {
  "source": "mock",
  "code": "MOCK-008",
  "name": "khanom_jeen",
  "per100": {
   "kcal": 172,
   "protein": 9.3,
   "carb": 11.1,
   "fat": 10,
   "satFat": 2.5,
   "sugar": 1.4,
   "fiber": 0.7,
   "sodium": 249,
   "cholesterol": 46
  }
 },
 "suki": {
  "source": "mock",
  "code": "MOCK-009",
  "name": "suki",
  "per100": {
   "kcal": 97,
   "protein": 6.3,
   "carb": 5.9,
   "fat": 5.4,
   "satFat": 1.4,
   "sugar": 0.9,
   "fiber": 0.3,
   "sodium": 298,
   "cholesterol": 49
  }
 },
 "fried_rice": {
  "source": "mock",
  "code": "MOCK-010",
  "name": "fried_rice",
  "per100": {
   "kcal": 181,
   "protein": 3.6,
   "carb": 35.4,
   "fat": 2.8,
   "satFat": 0.8,
   "sugar": 5.7,
   "fiber": 1.9,
   "sodium": 203,
   "cholesterol": 51
  }
 },
 "pad_kra_pao": {
  "source": "mock",
  "code": "MOCK-011",
  "name": "pad_kra_pao",
  "per100": {
   "kcal": 166,
   "protein": 11.8,
   "carb": 10.7,
   "fat": 8.4,
   "satFat": 2.6,
   "sugar": 1.7,
   "fiber": 0.6,
   "sodium": 221,
   "cholesterol": 40
  }
 },
 "khao_man_gai": {
  "source": "mock",
  "code": "MOCK-012",
  "name": "khao_man_gai",
  "per100": {
   "kcal": 189,
   "protein": 11,
   "carb": 14,
   "fat": 9.9,
   "satFat": 3.5,
   "sugar": 2.1,
   "fiber": 0.8,
   "sodium": 294,
   "cholesterol": 50
  }
 },
 "khao_kha_moo": {
  "source": "mock",
  "code": "MOCK-013",
  "name": "khao_kha_moo",
  "per100": {
   "kcal": 169,
   "protein": 11.4,
   "carb": 11.8,
   "fat": 8.5,
   "satFat": 3,
   "sugar": 1.9,
   "fiber": 0.5,
   "sodium": 253,
   "cholesterol": 49
  }
 },
 "khao_moo_daeng": {
  "source": "mock",
  "code": "MOCK-014",
  "name": "khao_moo_daeng",
  "per100": {
   "kcal": 160,
   "protein": 9.4,
   "carb": 14.2,
   "fat": 7.3,
   "satFat": 1.9,
   "sugar": 2.5,
   "fiber": 0.8,
   "sodium": 269,
   "cholesterol": 42
  }
 },
 "khao_mok_gai": {
  "source": "mock",
  "code": "MOCK-015",
  "name": "khao_mok_gai",
  "per100": {
   "kcal": 149,
   "protein": 8.6,
   "carb": 12,
   "fat": 7.4,
   "satFat": 2.5,
   "sugar": 2.1,
   "fiber": 0.5,
   "sodium": 254,
   "cholesterol": 39
  }
 },
 "khao_tom": {
  "source": "mock",
  "code": "MOCK-016",
  "name": "khao_tom",
  "per100": {
   "kcal": 164,
   "protein": 10,
   "carb": 11.1,
   "fat": 8.8,
   "satFat": 3,
   "sugar": 1.9,
   "fiber": 0.5,
   "sodium": 294,
   "cholesterol": 45
  }
 },
 "jok": {
  "source": "mock",
  "code": "MOCK-017",
  "name": "jok",
  "per100": {
   "kcal": 92,
   "protein": 5.8,
   "carb": 6.5,
   "fat": 4.7,
   "satFat": 1.2,
   "sugar": 0.8,
   "fiber": 0.3,
   "sodium": 260,
   "cholesterol": 44
  }
 },
 "green_curry": {
  "source": "mock",
  "code": "MOCK-018",
  "name": "green_curry",
  "per100": {
   "kcal": 92,
   "protein": 5.6,
   "carb": 6.2,
   "fat": 5,
   "satFat": 1.4,
   "sugar": 0.9,
   "fiber": 0.3,
   "sodium": 282,
   "cholesterol": 45
  }
 },
 "red_curry": {
  "source": "mock",
  "code": "MOCK-019",
  "name": "red_curry",
  "per100": {
   "kcal": 94,
   "protein": 6.6,
   "carb": 5.6,
   "fat": 5,
   "satFat": 1.2,
   "sugar": 0.8,
   "fiber": 0.3,
   "sodium": 271,
   "cholesterol": 45
  }
 },
 "panang": {
  "source": "mock",
  "code": "MOCK-020",
  "name": "panang",
  "per100": {
   "kcal": 179,
   "protein": 8.5,
   "carb": 11.9,
   "fat": 10.8,
   "satFat": 3.1,
   "sugar": 1.7,
   "fiber": 0.5,
   "sodium": 246,
   "cholesterol": 38
  }
 },
 "massaman": {
  "source": "mock",
  "code": "MOCK-021",
  "name": "massaman",
  "per100": {
   "kcal": 168,
   "protein": 8.3,
   "carb": 10.1,
   "fat": 10.5,
   "satFat": 3.4,
   "sugar": 1.2,
   "fiber": 0.6,
   "sodium": 246,
   "cholesterol": 51
  }
 },
 "yellow_curry": {
  "source": "mock",
  "code": "MOCK-022",
  "name": "yellow_curry",
  "per100": {
   "kcal": 93,
   "protein": 6.4,
   "carb": 6.2,
   "fat": 4.7,
   "satFat": 1.6,
   "sugar": 0.8,
   "fiber": 0.3,
   "sodium": 211,
   "cholesterol": 47
  }
 },
 "sour_curry": {
  "source": "mock",
  "code": "MOCK-023",
  "name": "sour_curry",
  "per100": {
   "kcal": 98,
   "protein": 6.3,
   "carb": 5.2,
   "fat": 5.8,
   "satFat": 1.8,
   "sugar": 0.8,
   "fiber": 0.3,
   "sodium": 296,
   "cholesterol": 50
  }
 },
 "tom_yum": {
  "source": "mock",
  "code": "MOCK-024",
  "name": "tom_yum",
  "per100": {
   "kcal": 92,
   "protein": 6.5,
   "carb": 7,
   "fat": 4.2,
   "satFat": 1.4,
   "sugar": 1,
   "fiber": 0.3,
   "sodium": 275,
   "cholesterol": 37
  }
 },
 "tom_kha": {
  "source": "mock",
  "code": "MOCK-025",
  "name": "tom_kha",
  "per100": {
   "kcal": 92,
   "protein": 5.9,
   "carb": 6.2,
   "fat": 4.8,
   "satFat": 1.4,
   "sugar": 1,
   "fiber": 0.3,
   "sodium": 246,
   "cholesterol": 38
  }
 },
 "clear_soup": {
  "source": "mock",
  "code": "MOCK-026",
  "name": "clear_soup",
  "per100": {
   "kcal": 95,
   "protein": 6.8,
   "carb": 6.3,
   "fat": 4.7,
   "satFat": 1.7,
   "sugar": 0.9,
   "fiber": 0.4,
   "sodium": 255,
   "cholesterol": 47
  }
 },
 "som_tam": {
  "source": "mock",
  "code": "MOCK-027",
  "name": "som_tam",
  "per100": {
   "kcal": 174,
   "protein": 9.1,
   "carb": 13.6,
   "fat": 9.2,
   "satFat": 2.8,
   "sugar": 1.8,
   "fiber": 0.7,
   "sodium": 249,
   "cholesterol": 36
  }
 },
 "larb": {
  "source": "mock",
  "code": "MOCK-028",
  "name": "larb",
  "per100": {
   "kcal": 156,
   "protein": 8.1,
   "carb": 11.5,
   "fat": 8.6,
   "satFat": 3,
   "sugar": 1.5,
   "fiber": 0.5,
   "sodium": 250,
   "cholesterol": 37
  }
 },
 "gai_yang": {
  "source": "mock",
  "code": "MOCK-029",
  "name": "gai_yang",
  "per100": {
   "kcal": 173,
   "protein": 8.8,
   "carb": 13.8,
   "fat": 9.2,
   "satFat": 3.1,
   "sugar": 2.1,
   "fiber": 0.8,
   "sodium": 262,
   "cholesterol": 39
  }
 },
 "fried_chicken": {
  "source": "mock",
  "code": "MOCK-030",
  "name": "fried_chicken",
  "per100": {
   "kcal": 184,
   "protein": 11.7,
   "carb": 12.1,
   "fat": 9.9,
   "satFat": 2.6,
   "sugar": 2,
   "fiber": 0.7,
   "sodium": 208,
   "cholesterol": 37
  }
 },
 "satay": {
  "source": "mock",
  "code": "MOCK-031",
  "name": "satay",
  "per100": {
   "kcal": 173,
   "protein": 9.6,
   "carb": 10.4,
   "fat": 10.3,
   "satFat": 2.7,
   "sugar": 1.8,
   "fiber": 0.4,
   "sodium": 247,
   "cholesterol": 48
  }
 },
 "sweet_sour": {
  "source": "mock",
  "code": "MOCK-032",
  "name": "sweet_sour",
  "per100": {
   "kcal": 143,
   "protein": 8.3,
   "carb": 10,
   "fat": 7.8,
   "satFat": 2,
   "sugar": 1.3,
   "fiber": 0.4,
   "sodium": 252,
   "cholesterol": 47
  }
 },
 "thai_omelette": {
  "source": "mock",
  "code": "MOCK-033",
  "name": "thai_omelette",
  "per100": {
   "kcal": 177,
   "protein": 9.8,
   "carb": 14.3,
   "fat": 9,
   "satFat": 2.6,
   "sugar": 2.2,
   "fiber": 0.8,
   "sodium": 207,
   "cholesterol": 38
  }
 },
 "fried_egg": {
  "source": "mock",
  "code": "MOCK-034",
  "name": "fried_egg",
  "per100": {
   "kcal": 186,
   "protein": 11.8,
   "carb": 11,
   "fat": 10.5,
   "satFat": 3.1,
   "sugar": 1.4,
   "fiber": 0.5,
   "sodium": 240,
   "cholesterol": 37
  }
 },
 "steamed_fish": {
  "source": "mock",
  "code": "MOCK-035",
  "name": "steamed_fish",
  "per100": {
   "kcal": 190,
   "protein": 10.5,
   "carb": 12.6,
   "fat": 10.8,
   "satFat": 3.6,
   "sugar": 2.1,
   "fiber": 0.6,
   "sodium": 201,
   "cholesterol": 43
  }
 },
 "fried_fish": {
  "source": "mock",
  "code": "MOCK-036",
  "name": "fried_fish",
  "per100": {
   "kcal": 161,
   "protein": 10.9,
   "carb": 10.2,
   "fat": 8.5,
   "satFat": 2.3,
   "sugar": 1.4,
   "fiber": 0.5,
   "sodium": 235,
   "cholesterol": 44
  }
 },
 "fish_cake": {
  "source": "mock",
  "code": "MOCK-037",
  "name": "fish_cake",
  "per100": {
   "kcal": 162,
   "protein": 9.9,
   "carb": 10.7,
   "fat": 8.8,
   "satFat": 2.4,
   "sugar": 1.7,
   "fiber": 0.6,
   "sodium": 238,
   "cholesterol": 50
  }
 },
 "banana_coconut": {
  "source": "mock",
  "code": "MOCK-038",
  "name": "banana_coconut",
  "per100": {
   "kcal": 161,
   "protein": 9.7,
   "carb": 11.2,
   "fat": 8.6,
   "satFat": 2.5,
   "sugar": 1.6,
   "fiber": 0.6,
   "sodium": 206,
   "cholesterol": 40
  }
 },
 "rice": {
  "source": "mock",
  "code": "MOCK-039",
  "name": "rice",
  "per100": {
   "kcal": 153,
   "protein": 4.4,
   "carb": 26.3,
   "fat": 3.3,
   "satFat": 0.9,
   "sugar": 4.7,
   "fiber": 1.5,
   "sodium": 271,
   "cholesterol": 0
  }
 },
 "brown_rice": {
  "source": "mock",
  "code": "MOCK-040",
  "name": "brown_rice",
  "per100": {
   "kcal": 173,
   "protein": 3.3,
   "carb": 32.6,
   "fat": 3.3,
   "satFat": 1.1,
   "sugar": 5.7,
   "fiber": 1.5,
   "sodium": 208,
   "cholesterol": 0
  }
 },
 "sticky_rice": {
  "source": "mock",
  "code": "MOCK-041",
  "name": "sticky_rice",
  "per100": {
   "kcal": 140,
   "protein": 4,
   "carb": 25,
   "fat": 2.7,
   "satFat": 0.8,
   "sugar": 3.3,
   "fiber": 1,
   "sodium": 284,
   "cholesterol": 0
  }
 },
 "rice_noodle": {
  "source": "mock",
  "code": "MOCK-042",
  "name": "rice_noodle",
  "per100": {
   "kcal": 171,
   "protein": 3.8,
   "carb": 32.6,
   "fat": 2.8,
   "satFat": 0.7,
   "sugar": 4.1,
   "fiber": 1.5,
   "sodium": 236,
   "cholesterol": 0
  }
 },
 "khanom_jeen_noodle": {
  "source": "mock",
  "code": "MOCK-043",
  "name": "khanom_jeen_noodle",
  "per100": {
   "kcal": 145,
   "protein": 4.2,
   "carb": 24.6,
   "fat": 3.3,
   "satFat": 1.1,
   "sugar": 4,
   "fiber": 1.3,
   "sodium": 225,
   "cholesterol": 0
  }
 },
 "egg_noodle": {
  "source": "mock",
  "code": "MOCK-044",
  "name": "egg_noodle",
  "per100": {
   "kcal": 142,
   "protein": 4.3,
   "carb": 25.5,
   "fat": 2.5,
   "satFat": 0.9,
   "sugar": 3.5,
   "fiber": 1.3,
   "sodium": 229,
   "cholesterol": 42
  }
 },
 "glass_noodle": {
  "source": "mock",
  "code": "MOCK-045",
  "name": "glass_noodle",
  "per100": {
   "kcal": 166,
   "protein": 3.8,
   "carb": 29.9,
   "fat": 3.5,
   "satFat": 1.2,
   "sugar": 4.2,
   "fiber": 1.5,
   "sodium": 263,
   "cholesterol": 0
  }
 },
 "chicken_breast": {
  "source": "mock",
  "code": "MOCK-046",
  "name": "chicken_breast",
  "per100": {
   "kcal": 173,
   "protein": 21.3,
   "carb": 2.3,
   "fat": 8.7,
   "satFat": 2.9,
   "sugar": 0.3,
   "fiber": 0.1,
   "sodium": 201,
   "cholesterol": 51
  }
 },
 "grilled_chicken_skinless": {
  "source": "mock",
  "code": "MOCK-047",
  "name": "grilled_chicken_skinless",
  "per100": {
   "kcal": 157,
   "protein": 17.3,
   "carb": 1.9,
   "fat": 8.9,
   "satFat": 2.8,
   "sugar": 0.3,
   "fiber": 0.1,
   "sodium": 229,
   "cholesterol": 48
  }
 },
 "chicken": {
  "source": "mock",
  "code": "MOCK-048",
  "name": "chicken",
  "per100": {
   "kcal": 176,
   "protein": 22,
   "carb": 2.1,
   "fat": 8.8,
   "satFat": 2.6,
   "sugar": 0.3,
   "fiber": 0.1,
   "sodium": 266,
   "cholesterol": 42
  }
 },
 "pork": {
  "source": "mock",
  "code": "MOCK-049",
  "name": "pork",
  "per100": {
   "kcal": 155,
   "protein": 17.3,
   "carb": 2,
   "fat": 8.6,
   "satFat": 2.4,
   "sugar": 0.3,
   "fiber": 0.1,
   "sodium": 286,
   "cholesterol": 46
  }
 },
 "minced_pork": {
  "source": "mock",
  "code": "MOCK-050",
  "name": "minced_pork",
  "per100": {
   "kcal": 177,
   "protein": 21.1,
   "carb": 2.1,
   "fat": 9.3,
   "satFat": 3.2,
   "sugar": 0.4,
   "fiber": 0.1,
   "sodium": 220,
   "cholesterol": 45
  }
 },
 "pork_belly": {
  "source": "mock",
  "code": "MOCK-051",
  "name": "pork_belly",
  "per100": {
   "kcal": 387,
   "protein": 13.8,
   "carb": 9.2,
   "fat": 32.8,
   "satFat": 9.7,
   "sugar": 1.6,
   "fiber": 0.5,
   "sodium": 240,
   "cholesterol": 42
  }
 },
 "pork_belly_boiled": {
  "source": "mock",
  "code": "MOCK-052",
  "name": "pork_belly_boiled",
  "per100": {
   "kcal": 388,
   "protein": 10,
   "carb": 8.9,
   "fat": 34.7,
   "satFat": 11.8,
   "sugar": 1.5,
   "fiber": 0.5,
   "sodium": 255,
   "cholesterol": 47
  }
 },
 "red_pork": {
  "source": "mock",
  "code": "MOCK-053",
  "name": "red_pork",
  "per100": {
   "kcal": 174,
   "protein": 21.3,
   "carb": 2,
   "fat": 9,
   "satFat": 3.2,
   "sugar": 0.3,
   "fiber": 0.1,
   "sodium": 267,
   "cholesterol": 41
  }
 },
 "pork_leg": {
  "source": "mock",
  "code": "MOCK-054",
  "name": "pork_leg",
  "per100": {
   "kcal": 185,
   "protein": 22.1,
   "carb": 1.9,
   "fat": 9.9,
   "satFat": 2.9,
   "sugar": 0.2,
   "fiber": 0.1,
   "sodium": 256,
   "cholesterol": 41
  }
 },
 "beef": {
  "source": "mock",
  "code": "MOCK-055",
  "name": "beef",
  "per100": {
   "kcal": 158,
   "protein": 16.4,
   "carb": 2.1,
   "fat": 9.3,
   "satFat": 2.6,
   "sugar": 0.4,
   "fiber": 0.1,
   "sodium": 283,
   "cholesterol": 50
  }
 },
 "shrimp": {
  "source": "mock",
  "code": "MOCK-056",
  "name": "shrimp",
  "per100": {
   "kcal": 170,
   "protein": 18.8,
   "carb": 1.8,
   "fat": 9.7,
   "satFat": 2.3,
   "sugar": 0.3,
   "fiber": 0.1,
   "sodium": 202,
   "cholesterol": 45
  }
 },
 "fish": {
  "source": "mock",
  "code": "MOCK-057",
  "name": "fish",
  "per100": {
   "kcal": 181,
   "protein": 21.9,
   "carb": 2,
   "fat": 9.5,
   "satFat": 3.1,
   "sugar": 0.2,
   "fiber": 0.1,
   "sodium": 226,
   "cholesterol": 50
  }
 },
 "fish_ball": {
  "source": "mock",
  "code": "MOCK-058",
  "name": "fish_ball",
  "per100": {
   "kcal": 178,
   "protein": 23.5,
   "carb": 2.4,
   "fat": 8.3,
   "satFat": 3,
   "sugar": 0.4,
   "fiber": 0.1,
   "sodium": 222,
   "cholesterol": 47
  }
 },
 "egg": {
  "source": "mock",
  "code": "MOCK-059",
  "name": "egg",
  "per100": {
   "kcal": 165,
   "protein": 22,
   "carb": 2.4,
   "fat": 7.5,
   "satFat": 1.9,
   "sugar": 0.4,
   "fiber": 0.1,
   "sodium": 237,
   "cholesterol": 43
  }
 },
 "blood_cake": {
  "source": "mock",
  "code": "MOCK-060",
  "name": "blood_cake",
  "per100": {
   "kcal": 162,
   "protein": 20.6,
   "carb": 1.9,
   "fat": 8,
   "satFat": 2.6,
   "sugar": 0.2,
   "fiber": 0.1,
   "sodium": 278,
   "cholesterol": 45
  }
 },
 "tofu": {
  "source": "mock",
  "code": "MOCK-061",
  "name": "tofu",
  "per100": {
   "kcal": 144,
   "protein": 17.7,
   "carb": 1.9,
   "fat": 7.3,
   "satFat": 2,
   "sugar": 0.3,
   "fiber": 0.1,
   "sodium": 254,
   "cholesterol": 0
  }
 },
 "cabbage": {
  "source": "mock",
  "code": "MOCK-062",
  "name": "cabbage",
  "per100": {
   "kcal": 25,
   "protein": 2,
   "carb": 4.3,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.7,
   "fiber": 0.2,
   "sodium": 252,
   "cholesterol": 0
  }
 },
 "morning_glory": {
  "source": "mock",
  "code": "MOCK-063",
  "name": "morning_glory",
  "per100": {
   "kcal": 26,
   "protein": 2.3,
   "carb": 4.2,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.6,
   "fiber": 0.2,
   "sodium": 218,
   "cholesterol": 0
  }
 },
 "eggplant": {
  "source": "mock",
  "code": "MOCK-064",
  "name": "eggplant",
  "per100": {
   "kcal": 28,
   "protein": 1.9,
   "carb": 5.2,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.8,
   "fiber": 0.2,
   "sodium": 252,
   "cholesterol": 0
  }
 },
 "papaya": {
  "source": "mock",
  "code": "MOCK-065",
  "name": "papaya",
  "per100": {
   "kcal": 27,
   "protein": 2.3,
   "carb": 4.4,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.8,
   "fiber": 0.2,
   "sodium": 222,
   "cholesterol": 0
  }
 },
 "potato": {
  "source": "mock",
  "code": "MOCK-066",
  "name": "potato",
  "per100": {
   "kcal": 87,
   "protein": 1.1,
   "carb": 20.6,
   "fat": 0,
   "satFat": 0,
   "sugar": 3.4,
   "fiber": 1.1,
   "sodium": 294,
   "cholesterol": 0
  }
 },
 "mango": {
  "source": "mock",
  "code": "MOCK-067",
  "name": "mango",
  "per100": {
   "kcal": 97,
   "protein": 1,
   "carb": 23.3,
   "fat": 0,
   "satFat": 0,
   "sugar": 4,
   "fiber": 1.1,
   "sodium": 262,
   "cholesterol": 0
  }
 },
 "banana": {
  "source": "mock",
  "code": "MOCK-068",
  "name": "banana",
  "per100": {
   "kcal": 90,
   "protein": 1,
   "carb": 21.4,
   "fat": 0,
   "satFat": 0,
   "sugar": 3,
   "fiber": 0.9,
   "sodium": 269,
   "cholesterol": 0
  }
 },
 "coconut_milk": {
  "source": "mock",
  "code": "MOCK-069",
  "name": "coconut_milk",
  "per100": {
   "kcal": 323,
   "protein": 11.6,
   "carb": 8.2,
   "fat": 27.1,
   "satFat": 6.5,
   "sugar": 1.5,
   "fiber": 0.4,
   "sodium": 296,
   "cholesterol": 0
  }
 },
 "oil": {
  "source": "mock",
  "code": "MOCK-070",
  "name": "oil",
  "per100": {
   "kcal": 754,
   "protein": 0,
   "carb": 0,
   "fat": 83.8,
   "satFat": 21.9,
   "sugar": 0,
   "fiber": 0,
   "sodium": 256,
   "cholesterol": 0
  }
 },
 "sugar": {
  "source": "mock",
  "code": "MOCK-071",
  "name": "sugar",
  "per100": {
   "kcal": 356,
   "protein": 0,
   "carb": 88.9,
   "fat": 0,
   "satFat": 0,
   "sugar": 11.4,
   "fiber": 4.1,
   "sodium": 221,
   "cholesterol": 0
  }
 },
 "fish_sauce": {
  "source": "mock",
  "code": "MOCK-072",
  "name": "fish_sauce",
  "per100": {
   "kcal": 56,
   "protein": 6.3,
   "carb": 7.6,
   "fat": 0,
   "satFat": 0,
   "sugar": 1.1,
   "fiber": 0.3,
   "sodium": 6876,
   "cholesterol": 41
  }
 },
 "sauce": {
  "source": "mock",
  "code": "MOCK-073",
  "name": "sauce",
  "per100": {
   "kcal": 60,
   "protein": 5.5,
   "carb": 9.6,
   "fat": 0,
   "satFat": 0,
   "sugar": 1.6,
   "fiber": 0.4,
   "sodium": 5958,
   "cholesterol": 51
  }
 },
 "peanut": {
  "source": "mock",
  "code": "MOCK-074",
  "name": "peanut",
  "per100": {
   "kcal": 355,
   "protein": 14.2,
   "carb": 7.2,
   "fat": 29.9,
   "satFat": 10.4,
   "sugar": 1.2,
   "fiber": 0.4,
   "sodium": 202,
   "cholesterol": 0
  }
 },
 "flour": {
  "source": "mock",
  "code": "MOCK-075",
  "name": "flour",
  "per100": {
   "kcal": 164,
   "protein": 3.7,
   "carb": 31.4,
   "fat": 2.6,
   "satFat": 0.8,
   "sugar": 4.1,
   "fiber": 1.6,
   "sodium": 275,
   "cholesterol": 0
  }
 },
 "egg_white": {
  "source": "mock",
  "code": "MOCK-076",
  "name": "egg_white",
  "per100": {
   "kcal": 196,
   "protein": 23.6,
   "carb": 2.2,
   "fat": 10.3,
   "satFat": 3.6,
   "sugar": 0.3,
   "fiber": 0.1,
   "sodium": 235,
   "cholesterol": 44
  }
 },
 "egg_yolk": {
  "source": "mock",
  "code": "MOCK-077",
  "name": "egg_yolk",
  "per100": {
   "kcal": 163,
   "protein": 20.5,
   "carb": 2,
   "fat": 8.1,
   "satFat": 2.4,
   "sugar": 0.3,
   "fiber": 0.1,
   "sodium": 298,
   "cholesterol": 39
  }
 },
 "squid": {
  "source": "mock",
  "code": "MOCK-078",
  "name": "squid",
  "per100": {
   "kcal": 172,
   "protein": 18.2,
   "carb": 1.8,
   "fat": 10.2,
   "satFat": 3.4,
   "sugar": 0.3,
   "fiber": 0.1,
   "sodium": 248,
   "cholesterol": 43
  }
 },
 "ivy_gourd": {
  "source": "mock",
  "code": "MOCK-079",
  "name": "ivy_gourd",
  "per100": {
   "kcal": 26,
   "protein": 2.4,
   "carb": 4.1,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.7,
   "fiber": 0.2,
   "sodium": 277,
   "cholesterol": 0
  }
 },
 "kale": {
  "source": "mock",
  "code": "MOCK-080",
  "name": "kale",
  "per100": {
   "kcal": 23,
   "protein": 1.6,
   "carb": 4.2,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.6,
   "fiber": 0.2,
   "sodium": 210,
   "cholesterol": 0
  }
 },
 "pumpkin": {
  "source": "mock",
  "code": "MOCK-081",
  "name": "pumpkin",
  "per100": {
   "kcal": 33,
   "protein": 2.4,
   "carb": 5.8,
   "fat": 0,
   "satFat": 0,
   "sugar": 1,
   "fiber": 0.3,
   "sodium": 233,
   "cholesterol": 0
  }
 },
 "carrot": {
  "source": "mock",
  "code": "MOCK-082",
  "name": "carrot",
  "per100": {
   "kcal": 32,
   "protein": 2.2,
   "carb": 5.9,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.9,
   "fiber": 0.3,
   "sodium": 298,
   "cholesterol": 0
  }
 },
 "broccoli": {
  "source": "mock",
  "code": "MOCK-083",
  "name": "broccoli",
  "per100": {
   "kcal": 29,
   "protein": 1.8,
   "carb": 5.4,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.9,
   "fiber": 0.3,
   "sodium": 262,
   "cholesterol": 0
  }
 },
 "cabbage_head": {
  "source": "mock",
  "code": "MOCK-084",
  "name": "cabbage_head",
  "per100": {
   "kcal": 34,
   "protein": 2.4,
   "carb": 6,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.8,
   "fiber": 0.3,
   "sodium": 260,
   "cholesterol": 0
  }
 },
 "cucumber": {
  "source": "mock",
  "code": "MOCK-085",
  "name": "cucumber",
  "per100": {
   "kcal": 32,
   "protein": 2.2,
   "carb": 5.7,
   "fat": 0,
   "satFat": 0,
   "sugar": 1,
   "fiber": 0.3,
   "sodium": 264,
   "cholesterol": 0
  }
 },
 "tomato": {
  "source": "mock",
  "code": "MOCK-086",
  "name": "tomato",
  "per100": {
   "kcal": 31,
   "protein": 2,
   "carb": 5.8,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.9,
   "fiber": 0.3,
   "sodium": 293,
   "cholesterol": 0
  }
 },
 "bitter_gourd": {
  "source": "mock",
  "code": "MOCK-087",
  "name": "bitter_gourd",
  "per100": {
   "kcal": 31,
   "protein": 1.9,
   "carb": 5.8,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.9,
   "fiber": 0.3,
   "sodium": 291,
   "cholesterol": 0
  }
 },
 "corn": {
  "source": "mock",
  "code": "MOCK-088",
  "name": "corn",
  "per100": {
   "kcal": 166,
   "protein": 9.5,
   "carb": 10.2,
   "fat": 9.7,
   "satFat": 2.4,
   "sugar": 1.8,
   "fiber": 0.5,
   "sodium": 218,
   "cholesterol": 0
  }
 },
 "bean_sprout": {
  "source": "mock",
  "code": "MOCK-089",
  "name": "bean_sprout",
  "per100": {
   "kcal": 29,
   "protein": 2.1,
   "carb": 5.2,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.8,
   "fiber": 0.3,
   "sodium": 277,
   "cholesterol": 0
  }
 },
 "mushroom": {
  "source": "mock",
  "code": "MOCK-090",
  "name": "mushroom",
  "per100": {
   "kcal": 29,
   "protein": 2.3,
   "carb": 4.9,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.8,
   "fiber": 0.3,
   "sodium": 284,
   "cholesterol": 0
  }
 },
 "shiitake": {
  "source": "mock",
  "code": "MOCK-091",
  "name": "shiitake",
  "per100": {
   "kcal": 32,
   "protein": 2,
   "carb": 6,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.9,
   "fiber": 0.3,
   "sodium": 292,
   "cholesterol": 0
  }
 },
 "enoki": {
  "source": "mock",
  "code": "MOCK-092",
  "name": "enoki",
  "per100": {
   "kcal": 28,
   "protein": 2.3,
   "carb": 4.7,
   "fat": 0,
   "satFat": 0,
   "sugar": 0.8,
   "fiber": 0.2,
   "sodium": 268,
   "cholesterol": 0
  }
 }
};
