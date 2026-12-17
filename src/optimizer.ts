import type { FetchedPnWBundle, RawCity, RawNation } from "./pnwApi";

export type BuildMap = Record<string, number>;

export const ALL_BUILD_KEYS = [
  "coal_power",
  "oil_power",
  "nuclear_power",
  "wind_power",
  "coal_mine",
  "oil_well",
  "uranium_mine",
  "iron_mine",
  "bauxite_mine",
  "lead_mine",
  "farm",
  "oil_refinery",
  "steel_mill",
  "aluminum_refinery",
  "munitions_factory",
  "police_station",
  "hospital",
  "recycling_center",
  "subway",
  "supermarket",
  "bank",
  "shopping_mall",
  "stadium",
  "barracks",
  "factory",
  "hangar",
  "drydock",
] as const;

export const SHORT_LABELS: Record<string, string> = {
  nuclear_power: "Nuke Pwr",
  wind_power: "Wind Pwr",
  coal_power: "Coal Pwr",
  oil_power: "Oil Pwr",
  coal_mine: "Coal Mine",
  oil_well: "Oil Well",
  uranium_mine: "Uran Mine",
  iron_mine: "Iron Mine",
  bauxite_mine: "Baux Mine",
  lead_mine: "Lead Mine",
  farm: "Farm",
  oil_refinery: "Oil Ref",
  steel_mill: "Steel Mill",
  aluminum_refinery: "Alu Ref",
  munitions_factory: "Mun Fac",
  police_station: "Police",
  hospital: "Hospital",
  recycling_center: "Recycle",
  subway: "Subway",
  supermarket: "Market",
  bank: "Bank",
  shopping_mall: "Mall",
  stadium: "Stadium",
  barracks: "Barracks",
  factory: "Factory",
  hangar: "Hangar",
  drydock: "Drydock",
};

const CONTINENT_RAW_MINES: Record<string, string[]> = {
  na: ["coal_mine", "iron_mine", "uranium_mine"],
  sa: ["oil_well", "bauxite_mine", "lead_mine"],
  eu: ["coal_mine", "iron_mine", "lead_mine"],
  af: ["oil_well", "bauxite_mine", "uranium_mine"],
  as: ["oil_well", "iron_mine", "uranium_mine"],
  au: ["coal_mine", "bauxite_mine", "lead_mine"],
  an: ["coal_mine", "oil_well", "uranium_mine"],
};

const CONTINENT_NAMES: Record<string, string> = {
  na: "North America",
  sa: "South America",
  eu: "Europe",
  af: "Africa",
  as: "Asia",
  au: "Australia",
  an: "Antarctica",
};

const CONTINENT_RAW_LABELS: Record<string, string> = {
  na: "Coal, Iron, Uranium",
  sa: "Oil, Bauxite, Lead",
  eu: "Coal, Iron, Lead",
  af: "Oil, Bauxite, Uranium",
  as: "Oil, Iron, Uranium",
  au: "Coal, Bauxite, Lead",
  an: "Coal, Oil, Uranium",
};

const CONTINENT_RAD_KEY: Record<string, string> = {
  na: "north_america",
  sa: "south_america",
  eu: "europe",
  af: "africa",
  as: "asia",
  au: "australia",
  an: "antarctica",
};

const RAW_SPECS: Record<
  string,
  { cap: number; upkeep: number; poll: number; res: string; baseOut: number }
> = {
  coal_mine: { cap: 10, upkeep: 400, poll: 12, res: "coal", baseOut: 3.0 },
  oil_well: { cap: 10, upkeep: 600, poll: 12, res: "oil", baseOut: 3.0 },
  iron_mine: { cap: 10, upkeep: 1600, poll: 12, res: "iron", baseOut: 3.0 },
  bauxite_mine: { cap: 10, upkeep: 1600, poll: 12, res: "bauxite", baseOut: 3.0 },
  lead_mine: { cap: 10, upkeep: 1500, poll: 12, res: "lead", baseOut: 3.0 },
  uranium_mine: { cap: 5, upkeep: 5000, poll: 20, res: "uranium", baseOut: 3.0 },
};

const MFG_SPECS: Record<
  string,
  {
    cap: number;
    upkeep: number;
    poll: number;
    res: string;
    baseOut: number;
    proj: string;
    projMult: number;
    projScalesInputs: boolean;
    inputs: Record<string, number>;
  }
> = {
  oil_refinery: {
    cap: 5,
    upkeep: 4000,
    poll: 32,
    res: "gasoline",
    baseOut: 6.0,
    proj: "emergency_gasoline_reserve",
    projMult: 2.0,
    projScalesInputs: true,
    inputs: { oil: 3.0 },
  },
  steel_mill: {
    cap: 5,
    upkeep: 4000,
    poll: 40,
    res: "steel",
    baseOut: 9.0,
    proj: "iron_works",
    projMult: 1.36,
    projScalesInputs: true,
    inputs: { iron: 3.0, coal: 3.0 },
  },
  aluminum_refinery: {
    cap: 5,
    upkeep: 2500,
    poll: 40,
    res: "aluminum",
    baseOut: 9.0,
    proj: "bauxite_works",
    projMult: 1.36,
    projScalesInputs: true,
    inputs: { bauxite: 3.0 },
  },
  munitions_factory: {
    cap: 5,
    upkeep: 3500,
    poll: 32,
    res: "munitions",
    baseOut: 18.0,
    proj: "arms_stockpile",
    projMult: 1.2,
    projScalesInputs: false,
    inputs: { lead: 6.0 },
  },
};

const COMMERCE_SPECS: Record<string, { upkeep: number; poll: number; comm: number }> = {
  supermarket: { upkeep: 600, poll: 0, comm: 4 },
  bank: { upkeep: 1800, poll: 0, comm: 6 },
  shopping_mall: { upkeep: 5400, poll: 2, comm: 8 },
  stadium: { upkeep: 12150, poll: 5, comm: 10 },
  subway: { upkeep: 3250, poll: -45, comm: 8 },
};

const CIVIL_UPKEEP: Record<string, number> = {
  police_station: 750,
  hospital: 1000,
  recycling_center: 2500,
  farm: 300,
};

const POWER_UPKEEP: Record<string, number> = {
  coal_power: 1200,
  oil_power: 1800,
  nuclear_power: 10500,
  wind_power: 500,
};

// Verified live 2026 building construction costs (demolition refunds 50% cash + 75% steel/aluminum)
const BUILDING_COSTS: Record<string, { money: number; steel?: number; aluminum?: number }> = {
  coal_power: { money: 5000 },
  oil_power: { money: 7000 },
  nuclear_power: { money: 500000, steel: 100 },
  wind_power: { money: 30000, aluminum: 25 },
  coal_mine: { money: 1000 },
  oil_well: { money: 1500 },
  uranium_mine: { money: 25000 },
  iron_mine: { money: 9500 },
  bauxite_mine: { money: 9500 },
  lead_mine: { money: 7500 },
  farm: { money: 1000 },
  oil_refinery: { money: 45000 },
  steel_mill: { money: 45000 },
  aluminum_refinery: { money: 30000 },
  munitions_factory: { money: 35000 },
  police_station: { money: 75000, steel: 20 },
  hospital: { money: 100000, aluminum: 25 },
  recycling_center: { money: 125000 },
  subway: { money: 250000, steel: 50, aluminum: 25 },
  supermarket: { money: 5000 },
  bank: { money: 15000, steel: 5, aluminum: 10 },
  shopping_mall: { money: 45000, steel: 20, aluminum: 25 },
  stadium: { money: 100000, steel: 40, aluminum: 50 },
  barracks: { money: 3000 },
  factory: { money: 15000, aluminum: 5 },
  hangar: { money: 100000, steel: 10 },
  drydock: { money: 250000, aluminum: 20 },
};

interface EconProjectSpec {
  key: string;
  name: string;
  money: number;
  res: Record<string, number>;
  prereqs: string[];
  minCities: number;
  maxCities?: number;
  effect: string;
  flatDailyGain?: number;
  simulatable?: boolean;
}

const ECON_PROJECTS: EconProjectSpec[] = [
  {
    key: "activity_center",
    name: "Activity Center",
    money: 500_000,
    res: { food: 1000 },
    prereqs: [],
    minCities: 1,
    maxCities: 20,
    effect: "+$1M–$2M daily login bonus (only functions with ≤ 20 cities).",
    flatDailyGain: 2_000_000,
  },
  {
    key: "international_trade_center",
    name: "International Trade Center",
    money: 50_000_000,
    res: { aluminum: 10000 },
    prereqs: [],
    minCities: 1,
    effect: "+1% commerce per city, max commerce 115%, max Banks 5 → 6.",
    simulatable: true,
  },
  {
    key: "telecommunications_satellite",
    name: "Telecommunications Satellite",
    money: 300_000_000,
    res: { uranium: 10000, iron: 10000, oil: 10000, aluminum: 10000 },
    prereqs: ["international_trade_center", "space_program"],
    minCities: 1,
    effect: "+2% commerce per city, max commerce 125%, max Malls 4 → 5.",
    simulatable: true,
  },
  {
    key: "specialized_police_training_program",
    name: "Specialized Police Training Program",
    money: 50_000_000,
    res: { food: 250000, aluminum: 5000 },
    prereqs: [],
    minCities: 1,
    effect: "+4% commerce in all cities; Police Stations reduce 3.5% crime.",
    simulatable: true,
  },
  {
    key: "center_for_civil_engineering",
    name: "Center for Civil Engineering",
    money: 3_000_000,
    res: { oil: 1000, iron: 1000, bauxite: 1000 },
    prereqs: [],
    minCities: 1,
    effect: "Reduces infrastructure cost by 5% in all cities.",
  },
  {
    key: "arable_land_agency",
    name: "Arable Land Agency",
    money: 3_000_000,
    res: { coal: 1500, lead: 1500 },
    prereqs: [],
    minCities: 1,
    effect: "Reduces land cost by 5% in all cities.",
  },
  {
    key: "advanced_engineering_corps",
    name: "Advanced Engineering Corps",
    money: 50_000_000,
    res: { uranium: 1000, munitions: 10000, gasoline: 10000 },
    prereqs: ["center_for_civil_engineering", "arable_land_agency"],
    minCities: 1,
    effect: "Reduces new land and infra cost by an additional 5%.",
  },
  {
    key: "green_technologies",
    name: "Green Technologies",
    money: 50_000_000,
    res: { food: 100000, oil: 10000, iron: 10000, aluminum: 10000 },
    prereqs: ["space_program"],
    minCities: 1,
    effect: "-25% mfg poll, -50% farm poll, +25 Subway reduction (-70), -10% resource upkeep.",
    simulatable: true,
  },
  {
    key: "recycling_initiative",
    name: "Recycling Initiative",
    money: 10_000_000,
    res: { food: 100000 },
    prereqs: ["center_for_civil_engineering"],
    minCities: 1,
    effect: "Recycling Centers reduce 75 pollution (up from 70) and max 4 per city.",
    simulatable: true,
  },
  {
    key: "clinical_research_center",
    name: "Clinical Research Center",
    money: 10_000_000,
    res: { food: 100000 },
    prereqs: [],
    minCities: 1,
    effect: "Hospitals reduce 3.5% disease (up from 2.5%) and max 6 per city.",
    simulatable: true,
  },
  {
    key: "iron_works",
    name: "Ironworks",
    money: 10_000_000,
    res: { oil: 500, coal: 500, iron: 500, bauxite: 500, lead: 500 },
    prereqs: [],
    minCities: 1,
    effect: "+36% Steel Mill output (inputs scale).",
    simulatable: true,
  },
  {
    key: "bauxite_works",
    name: "Bauxiteworks",
    money: 10_000_000,
    res: { oil: 500, coal: 500, iron: 500, bauxite: 500, lead: 500 },
    prereqs: [],
    minCities: 1,
    effect: "+36% Aluminum Refinery output (inputs scale).",
    simulatable: true,
  },
  {
    key: "arms_stockpile",
    name: "Arms Stockpile",
    money: 10_000_000,
    res: { oil: 500, coal: 500, iron: 500, bauxite: 500, lead: 500 },
    prereqs: [],
    minCities: 1,
    effect: "+20% Munitions Factory output (Lead usage unchanged).",
    simulatable: true,
  },
  {
    key: "emergency_gasoline_reserve",
    name: "Emergency Gasoline Reserve",
    money: 10_000_000,
    res: { oil: 500, coal: 500, iron: 500, bauxite: 500, lead: 500 },
    prereqs: [],
    minCities: 1,
    effect: "+100% Oil Refinery output (Oil usage scales).",
    simulatable: true,
  },
  {
    key: "uranium_enrichment_program",
    name: "Uranium Enrichment Program",
    money: 25_000_000,
    res: { uranium: 2500, oil: 500, coal: 500, iron: 500, bauxite: 500, lead: 500 },
    prereqs: [],
    minCities: 1,
    effect: "Doubles Uranium Mine output (6/day base).",
    simulatable: true,
  },
  {
    key: "mass_irrigation",
    name: "Mass Irrigation",
    money: 10_000_000,
    res: { food: 50000, oil: 500, coal: 500, iron: 500, bauxite: 500, lead: 500 },
    prereqs: [],
    minCities: 1,
    effect: "+25% Farm output (Land/400 instead of Land/500).",
    simulatable: true,
  },
  {
    key: "fallout_shelter",
    name: "Fallout Shelter",
    money: 25_000_000,
    res: { food: 100000, lead: 10000, aluminum: 15000, steel: 10000 },
    prereqs: ["research_and_development_center", "mass_irrigation"],
    minCities: 1,
    effect: "-10% nuke damage, -25% fallout length, -15% food lost to radiation.",
    simulatable: true,
  },
  {
    key: "government_support_agency",
    name: "Government Support Agency",
    money: 20_000_000,
    res: { aluminum: 10000, food: 200000 },
    prereqs: [],
    minCities: 1,
    effect: "+50% Domestic Policy bonus.",
    simulatable: true,
  },
  {
    key: "bureau_of_domestic_affairs",
    name: "Bureau of Domestic Affairs",
    money: 20_000_000,
    res: { food: 500000, coal: 8000, oil: 8000, iron: 8000, bauxite: 8000, lead: 8000 },
    prereqs: ["government_support_agency"],
    minCities: 1,
    effect: "Removes Domestic Policy timer; +25% Domestic Policy bonus.",
    simulatable: true,
  },
];

export interface CityEval {
  powered: boolean;
  commerce: number;
  maxCommerce: number;
  pollution: number;
  disease: number;
  crime: number;
  population: number;
  grossCash: number;
  resNet: number;
  upkeep: number;
  foodCost: number;
  netProfit: number;
}

export interface CityResult {
  id: number;
  name: string;
  infrastructure: number;
  land: number;
  ageDays: number;
  slots: number;
  currentImpTotal: number;
  skippedLowInfra: boolean;
  current: CityEval;
  optimal: CityEval;
  dailyGain: number;
  currentBuild: BuildMap;
  optimalBuild: BuildMap;
  pnwJson: string;
  changes: Array<{ key: string; label: string; from: number; to: number; delta: number }>;
}

export interface PlaybookGroup {
  isBulk: boolean;
  isSkipped?: boolean;
  step: number;
  infra: number;
  slots: number;
  json: string;
  cities: CityResult[];
  totalGain: number;
  sampleBuild: BuildMap;
  note?: string;
  bulkOverwriteWarning?: string;
}

export interface OptimizationOutput {
  nation: {
    id: number;
    name: string;
    leader: string;
    continent: string;
    color: string;
    numCities: number;
    score: number;
    domesticPolicy: string;
    alliance: string;
  };
  params: {
    mmr: string;
    taxPct: number;
    priceMode: "today" | "avg90";
    joinConvenience: boolean;
    skipLowInfra: boolean;
    wartimeMode: boolean;
    radVal: number;
    prices: Record<string, number>;
  };
  summary: {
    currentDailyNet: number;
    optimalDailyNet: number;
    dailyGain: number;
    monthlyGain: number;
    switchCost: number;
    switchCash: number;
    switchSteel: number;
    switchAlu: number;
    switchPaybackDays: number | null;
    citiesNeedingChanges: number;
    unpoweredCities: number;
    skippedLowInfraCities: number;
    joinedNotes: string[];
  };
  slotProfitability: Array<{
    key: string;
    label: string;
    category: string;
    cap: number;
    pollPerSlot: number;
    netPerSlotFull: number;
  }>;
  playbook: PlaybookGroup[];
  continentComparison: Array<{
    code: string;
    name: string;
    raws: string;
    rawItems: Array<{
      label: string;
      status: "same" | "better" | "worse";
      netPerSlot: number;
    }>;
    combinedRad: number;
    optimalDailyNet: number;
    dailyDiffVsCurrent: number;
    monthlyDiffVsCurrent: number;
    isCurrent: boolean;
  }>;
  cities: CityResult[];
  recommendations: Array<{
    key: string;
    name: string;
    category: string;
    cost: number;
    dailyGain: number;
    isPotentialGain?: boolean;
    paybackDays: number | null;
    eligible: boolean;
    note: string;
  }>;
}

export function parseMmr(mmrStr: string): [number, number, number, number] {
  const digits = mmrStr.replace(/\D/g, "").split("").map(Number);
  if (digits.length !== 4) return [1, 3, 5, 0];
  return [
    Math.min(5, digits[0]),
    Math.min(5, digits[1]),
    Math.min(5, digits[2]),
    Math.min(3, digits[3]),
  ];
}

export function buildPnwJsonString(infra: number, b: BuildMap): string {
  const impTotal = ALL_BUILD_KEYS.reduce((s, k) => s + (b[k] || 0), 0);
  return JSON.stringify({
    infra_needed: Math.round(infra),
    imp_total: impTotal,
    imp_coalpower: b.coal_power || 0,
    imp_oilpower: b.oil_power || 0,
    imp_windpower: b.wind_power || 0,
    imp_nuclearpower: b.nuclear_power || 0,
    imp_coalmine: b.coal_mine || 0,
    imp_oilwell: b.oil_well || 0,
    imp_uramine: b.uranium_mine || 0,
    imp_leadmine: b.lead_mine || 0,
    imp_ironmine: b.iron_mine || 0,
    imp_bauxitemine: b.bauxite_mine || 0,
    imp_farm: b.farm || 0,
    imp_gasrefinery: b.oil_refinery || 0,
    imp_aluminumrefinery: b.aluminum_refinery || 0,
    imp_munitionsfactory: b.munitions_factory || 0,
    imp_steelmill: b.steel_mill || 0,
    imp_policestation: b.police_station || 0,
    imp_hospital: b.hospital || 0,
    imp_recyclingcenter: b.recycling_center || 0,
    imp_subway: b.subway || 0,
    imp_supermarket: b.supermarket || 0,
    imp_bank: b.bank || 0,
    imp_mall: b.shopping_mall || 0,
    imp_stadium: b.stadium || 0,
    imp_barracks: b.barracks || 0,
    imp_factory: b.factory || 0,
    imp_hangars: b.hangar || 0,
    imp_drydock: b.drydock || 0,
  });
}

function isPowered(build: BuildMap, infra: number): boolean {
  if (infra <= 0) return false;
  const cap =
    (build.nuclear_power || 0) * 2000 +
    (build.coal_power || 0) * 500 +
    (build.oil_power || 0) * 500 +
    (build.wind_power || 0) * 250;
  return cap >= infra;
}

export function evaluateCity(
  build: BuildMap,
  infra: number,
  land: number,
  ageDays: number,
  continent: string,
  radPenalty: number,
  projects: Record<string, boolean>,
  domesticPolicy: string,
  prices: Record<string, number>,
  taxPct: number
): CityEval {
  const powered = isPowered(build, infra);
  const basePop = infra * 100;

  const hasItc = Boolean(projects.international_trade_center);
  const hasTsat = Boolean(projects.telecommunications_satellite);
  const hasCrc = Boolean(projects.clinical_research_center);
  const hasSptp = Boolean(projects.specialized_police_training_program);
  const hasRi = Boolean(projects.recycling_initiative);
  const hasGt = Boolean(projects.green_technologies);
  const hasGsa = Boolean(projects.government_support_agency);
  const hasBda = Boolean(projects.bureau_of_domestic_affairs);
  const hasMi = Boolean(projects.mass_irrigation);
  const hasUep = Boolean(projects.uranium_enrichment_program);
  const hasFs = Boolean(projects.fallout_shelter);

  const maxComm = hasTsat ? 125 : hasItc ? 115 : 100;
  const hospRed = hasCrc ? 3.5 : 2.5;
  const polRed = hasSptp ? 3.5 : 2.5;
  const recRed = hasRi ? 75 : 70;
  const subRed = hasGt ? 70 : 45;

  let comm = 0;
  if (powered) {
    comm =
      (build.supermarket || 0) * 4 +
      (build.bank || 0) * 6 +
      (build.shopping_mall || 0) * 8 +
      (build.stadium || 0) * 10 +
      (build.subway || 0) * 8 +
      (hasItc ? 1 : 0) +
      (hasTsat ? 2 : 0) +
      (hasSptp ? 4 : 0);
    comm = Math.min(comm, maxComm);
  }

  let mfgPoll = 0;
  let poweredOtherPoll = 0;
  if (powered) {
    mfgPoll =
      (build.oil_refinery || 0) * 32 +
      (build.steel_mill || 0) * 40 +
      (build.aluminum_refinery || 0) * 40 +
      (build.munitions_factory || 0) * 32;
    if (hasGt) mfgPoll *= 0.75;

    poweredOtherPoll =
      (build.coal_power || 0) * 8 +
      (build.oil_power || 0) * 6 +
      (build.police_station || 0) * 1 +
      (build.hospital || 0) * 4 +
      (build.shopping_mall || 0) * 2 +
      (build.stadium || 0) * 5;
  }

  const rawPoll =
    (build.coal_mine || 0) * 12 +
    (build.oil_well || 0) * 12 +
    (build.uranium_mine || 0) * 20 +
    (build.iron_mine || 0) * 12 +
    (build.bauxite_mine || 0) * 12 +
    (build.lead_mine || 0) * 12 +
    (build.farm || 0) * (hasGt ? 1 : 2);

  const pollReduction = powered
    ? (build.recycling_center || 0) * recRed + (build.subway || 0) * subRed
    : 0;
  const pollution = Math.max(0, rawPoll + poweredOtherPoll + mfgPoll - pollReduction);

  const density = basePop / (land + 0.001);
  const disease = Math.min(
    100,
    Math.max(
      0,
      (density * density * 0.01 - 25) / 100 +
        basePop / 100000 +
        pollution * 0.05 -
        (powered ? (build.hospital || 0) * hospRed : 0)
    )
  );
  const diseaseDeaths = (disease / 100) * basePop;

  const crime = Math.min(
    100,
    Math.max(
      0,
      ((103 - comm) ** 2 + basePop) / 111111 - (powered ? (build.police_station || 0) * polRed : 0)
    )
  );
  const crimeDeaths = crime > 0 ? Math.max((crime / 10) * basePop - 25, 0) : 0;

  const ageBonus = 1 + Math.log(Math.max(1, ageDays)) / 15;
  const population = Math.max(10, (basePop - diseaseDeaths - crimeDeaths) * ageBonus);

  const avgInc = (comm / 50) * 0.725 + 0.725;
  let grossCash = avgInc * population;
  if (domesticPolicy === "OPEN_MARKETS") {
    const polMult = 1 + (hasGsa ? 0.5 : 0) + (hasBda ? 0.25 : 0);
    grossCash *= 1 + 0.01 * polMult;
  }

  let resNet = 0;
  const allowedRaws = new Set(CONTINENT_RAW_MINES[continent] || []);
  for (const [mk, spec] of Object.entries(RAW_SPECS)) {
    const cnt = build[mk] || 0;
    if (cnt <= 0 || !allowedRaws.has(mk)) continue;
    const specBonus = spec.cap > 1 ? 1 + (0.5 * (cnt - 1)) / (spec.cap - 1) : 1;
    const baseOut = mk === "uranium_mine" && hasUep ? spec.baseOut * 2 : spec.baseOut;
    resNet += cnt * baseOut * specBonus * (prices[spec.res] || 0);
  }

  const farms = build.farm || 0;
  if (farms > 0) {
    const farmBonus = 1 + (0.5 * (farms - 1)) / 19;
    const landDiv = hasMi ? 400 : 500;
    const effRad = radPenalty * (hasFs ? 0.85 : 1);
    const continentFarmMult = continent === "an" ? 0.5 : 1.0;
    const foodOut =
      farms * (land / landDiv) * 12 * farmBonus * continentFarmMult * Math.max(0, 1 - effRad);
    resNet += foodOut * (prices.food || 74);
  }

  if (powered) {
    for (const [mk, spec] of Object.entries(MFG_SPECS)) {
      const cnt = build[mk] || 0;
      if (cnt <= 0) continue;
      const specBonus = 1 + (0.5 * (cnt - 1)) / 4;
      const projMult = projects[spec.proj] ? spec.projMult : 1;
      const inProjMult = spec.projScalesInputs ? projMult : 1;
      const outVal = cnt * spec.baseOut * specBonus * projMult * (prices[spec.res] || 0);
      let inVal = 0;
      for (const [inRes, inBase] of Object.entries(spec.inputs)) {
        inVal += cnt * inBase * specBonus * inProjMult * (prices[inRes] || 0);
      }
      resNet += outVal - inVal;
    }
  }

  let resUpkeep = 0;
  for (const [mk, spec] of Object.entries(RAW_SPECS)) resUpkeep += (build[mk] || 0) * spec.upkeep;
  for (const [mk, spec] of Object.entries(MFG_SPECS)) resUpkeep += (build[mk] || 0) * spec.upkeep;
  resUpkeep += (build.farm || 0) * CIVIL_UPKEEP.farm;
  if (hasGt) resUpkeep *= 0.9;

  let otherUpkeep = 0;
  for (const [ck, spec] of Object.entries(COMMERCE_SPECS)) otherUpkeep += (build[ck] || 0) * spec.upkeep;
  for (const cvk of ["police_station", "hospital", "recycling_center"]) {
    otherUpkeep += (build[cvk] || 0) * CIVIL_UPKEEP[cvk];
  }
  for (const [pk, u] of Object.entries(POWER_UPKEEP)) otherUpkeep += (build[pk] || 0) * u;

  const upkeep = resUpkeep + otherUpkeep;

  let fuelCost = 0;
  if (powered) {
    let remInfra = infra;
    // Official PnW fixed power priority: Wind -> Nuclear -> Oil -> Coal
    const winds = build.wind_power || 0;
    if (winds > 0 && remInfra > 0) remInfra = Math.max(0, remInfra - winds * 250);
    const nukes = build.nuclear_power || 0;
    if (nukes > 0 && remInfra > 0) {
      const cov = Math.min(remInfra, nukes * 2000);
      fuelCost += Math.ceil(cov / 1000) * 3.0 * (prices.uranium || 4000);
      remInfra -= cov;
    }
    const oils = build.oil_power || 0;
    if (oils > 0 && remInfra > 0) {
      const cov = Math.min(remInfra, oils * 500);
      fuelCost += Math.ceil(cov / 100) * 1.2 * (prices.oil || 3600);
      remInfra -= cov;
    }
    const coals = build.coal_power || 0;
    if (coals > 0 && remInfra > 0) {
      const cov = Math.min(remInfra, coals * 500);
      fuelCost += Math.ceil(cov / 100) * 1.2 * (prices.coal || 3600);
    }
  }

  const foodConsumed = (basePop * basePop) / 125_000_000 + (basePop * ageBonus - basePop) / 850;
  const foodCost = foodConsumed * (prices.food || 74);

  const taxMult = Math.max(0, 1 - taxPct / 100);
  const netProfit = grossCash * taxMult + resNet * taxMult - upkeep - fuelCost - foodCost;

  return {
    powered,
    commerce: comm,
    maxCommerce: maxComm,
    pollution: Math.round(pollution * 10) / 10,
    disease: Math.round(disease * 100) / 100,
    crime: Math.round(crime * 100) / 100,
    population: Math.round(population),
    grossCash: Math.round(grossCash),
    resNet: Math.round(resNet),
    upkeep: Math.round(upkeep + fuelCost),
    foodCost: Math.round(foodCost),
    netProfit: Math.round(netProfit),
  };
}

function computeSlotProfitability(
  continent: string,
  land: number,
  radPenalty: number,
  projects: Record<string, boolean>,
  prices: Record<string, number>
) {
  const hasGt = Boolean(projects.green_technologies);
  const hasMi = Boolean(projects.mass_irrigation);
  const hasUep = Boolean(projects.uranium_enrichment_program);
  const hasFs = Boolean(projects.fallout_shelter);
  const upkeepMult = hasGt ? 0.9 : 1;

  const rows: Array<{
    key: string;
    label: string;
    category: string;
    cap: number;
    pollPerSlot: number;
    netPerSlotFull: number;
  }> = [];

  for (const mk of CONTINENT_RAW_MINES[continent] || []) {
    const spec = RAW_SPECS[mk];
    const baseOut = mk === "uranium_mine" && hasUep ? spec.baseOut * 2 : spec.baseOut;
    const netPerSlot = baseOut * 1.5 * (prices[spec.res] || 0) - spec.upkeep * upkeepMult;
    rows.push({
      key: mk,
      label: SHORT_LABELS[mk],
      category: "RAW",
      cap: spec.cap,
      pollPerSlot: spec.poll,
      netPerSlotFull: Math.round(netPerSlot),
    });
  }

  const landDiv = hasMi ? 400 : 500;
  const effRad = radPenalty * (hasFs ? 0.85 : 1);
  const continentFarmMult = continent === "an" ? 0.5 : 1.0;
  const farmNet =
    (land / landDiv) * 12 * 1.5 * continentFarmMult * Math.max(0, 1 - effRad) * (prices.food || 74) -
    300 * upkeepMult;
  rows.push({
    key: "farm",
    label: "Farm",
    category: "FOOD",
    cap: 20,
    pollPerSlot: hasGt ? 1 : 2,
    netPerSlotFull: Math.round(farmNet),
  });

  for (const [mk, spec] of Object.entries(MFG_SPECS)) {
    const projMult = projects[spec.proj] ? spec.projMult : 1;
    const inProjMult = spec.projScalesInputs ? projMult : 1;
    const outVal = spec.baseOut * 1.5 * projMult * (prices[spec.res] || 0);
    let inVal = 0;
    for (const [inRes, inBase] of Object.entries(spec.inputs)) {
      inVal += inBase * 1.5 * inProjMult * (prices[inRes] || 0);
    }
    const netPerSlot = outVal - inVal - spec.upkeep * upkeepMult;
    rows.push({
      key: mk,
      label: SHORT_LABELS[mk],
      category: "MFG",
      cap: spec.cap,
      pollPerSlot: Math.round(spec.poll * (hasGt ? 0.75 : 1) * 10) / 10,
      netPerSlotFull: Math.round(netPerSlot),
    });
  }

  rows.sort((a, b) => b.netPerSlotFull - a.netPerSlotFull);
  return rows;
}

function optimalPowerForInfra(infra: number): Record<string, number> {
  if (infra <= 0) return { nuclear_power: 0, wind_power: 0, coal_power: 0, oil_power: 0 };
  if (infra <= 250) return { nuclear_power: 0, wind_power: 1, coal_power: 0, oil_power: 0 };
  const fullNukes = Math.floor(infra / 2000);
  const rem = infra - fullNukes * 2000;
  if (rem === 0) return { nuclear_power: fullNukes, wind_power: 0, coal_power: 0, oil_power: 0 };
  if (rem <= 250) return { nuclear_power: fullNukes, wind_power: 1, coal_power: 0, oil_power: 0 };
  return { nuclear_power: fullNukes + 1, wind_power: 0, coal_power: 0, oil_power: 0 };
}

function optimizeCityBuild(
  currentBuild: BuildMap,
  infra: number,
  land: number,
  ageDays: number,
  continent: string,
  radPenalty: number,
  projects: Record<string, boolean>,
  domesticPolicy: string,
  prices: Record<string, number>,
  mmr: [number, number, number, number],
  taxPct: number,
  wartimeMode = false
): BuildMap {
  const totalSlots = Math.floor(infra / 50);
  // In Wartime Mode, we still fill all current slots (pre-war swap),
  // but score every candidate assuming the city is bombed/rebuilt to min(infra, 900) & 800 radiation!
  const evalInfra = wartimeMode ? Math.min(infra, 900) : infra;
  const evalRadPenalty = wartimeMode ? 0.8 : radPenalty;
  const hasItc = Boolean(projects.international_trade_center);
  const hasTsat = Boolean(projects.telecommunications_satellite);
  const hasCrc = Boolean(projects.clinical_research_center);
  const hasRi = Boolean(projects.recycling_initiative);

  const caps: Record<string, number> = {
    supermarket: 4,
    bank: hasItc ? 6 : 5,
    shopping_mall: hasTsat ? 5 : 4,
    stadium: 3,
    subway: 1,
    hospital: hasCrc ? 6 : 5,
    police_station: 5,
    recycling_center: hasRi ? 4 : 3,
    farm: 20,
    oil_refinery: 5,
    steel_mill: 5,
    aluminum_refinery: 5,
    munitions_factory: 5,
  };
  for (const mk of CONTINENT_RAW_MINES[continent] || []) {
    caps[mk] = RAW_SPECS[mk].cap;
  }

  const tunableKeys = Object.keys(caps);
  const prodKeys = [
    ...(CONTINENT_RAW_MINES[continent] || []),
    "oil_refinery",
    "steel_mill",
    "aluminum_refinery",
    "munitions_factory",
    "farm",
  ];

  const pwr = optimalPowerForInfra(infra);
  const locked = mmr[0] + mmr[1] + mmr[2] + mmr[3] + pwr.nuclear_power + pwr.wind_power;
  const freeSlots = Math.max(0, totalSlots - locked);

  const makeBase = (): BuildMap => {
    const b: BuildMap = {};
    for (const k of ALL_BUILD_KEYS) b[k] = 0;
    b.barracks = mmr[0];
    b.factory = mmr[1];
    b.hangar = mmr[2];
    b.drydock = mmr[3];
    b.nuclear_power = pwr.nuclear_power;
    b.wind_power = pwr.wind_power;
    return b;
  };

  const allowedRawsSet = new Set(CONTINENT_RAW_MINES[continent] || []);
  const score = (b: BuildMap) => {
    const ev = evaluateCity(
      b,
      evalInfra,
      land,
      ageDays,
      continent,
      evalRadPenalty,
      projects,
      domesticPolicy,
      prices,
      taxPct
    );
    if (wartimeMode) {
      // 1) Enforce 0% crime & 0% disease at 900 infra so population stays maxed for military rebuy
      const popPenalty = ev.crime * 500_000 + ev.disease * 100_000;

      // 2) Blockade self-sufficiency preference: modest 15% import-friction penalty on raw inputs
      //    not produced locally in this city, so matching continent raw+manu pairs win unless
      //    another manu has a huge profit advantage.
      const localRawProd: Record<string, number> = {};
      for (const [mk, spec] of Object.entries(RAW_SPECS)) {
        const cnt = b[mk] || 0;
        if (cnt <= 0 || !allowedRawsSet.has(mk)) continue;
        const specBonus = spec.cap > 1 ? 1 + (0.5 * (cnt - 1)) / (spec.cap - 1) : 1;
        localRawProd[spec.res] = (localRawProd[spec.res] || 0) + cnt * spec.baseOut * specBonus;
      }
      const localRawNeed: Record<string, number> = {};
      for (const [mk, spec] of Object.entries(MFG_SPECS)) {
        const cnt = b[mk] || 0;
        if (cnt <= 0) continue;
        const specBonus = 1 + (0.5 * (cnt - 1)) / 4;
        const projMult = projects[spec.proj] ? spec.projMult : 1;
        const inProjMult = spec.projScalesInputs ? projMult : 1;
        for (const [inRes, inBase] of Object.entries(spec.inputs)) {
          localRawNeed[inRes] = (localRawNeed[inRes] || 0) + cnt * inBase * specBonus * inProjMult;
        }
      }
      let importFriction = 0;
      for (const [res, need] of Object.entries(localRawNeed)) {
        const shortfall = Math.max(0, need - (localRawProd[res] || 0));
        importFriction += shortfall * (prices[res] || 0) * 0.15;
      }

      return ev.netProfit - popPenalty - importFriction;
    }
    return ev.netProfit;
  };

  const slotRanks = computeSlotProfitability(continent, land, evalRadPenalty, projects, prices);
  const seed1 = makeBase();
  let rem = freeSlots;
  if (!wartimeMode) {
    for (const [k, qty] of [
      ["subway", 1],
      ["stadium", 3],
      ["shopping_mall", 5],
      ["bank", 6],
      ["supermarket", 1],
      ["police_station", 1],
      ["hospital", 4],
      ["recycling_center", 4],
    ] as const) {
      const take = Math.min(rem, Math.min(qty, caps[k]));
      seed1[k] = take;
      rem -= take;
    }
  } else {
    // Wartime seed: 1 Police + Hospitals first (cheaper upkeep per % disease than Recycling)
    for (const [k, qty] of [
      ["police_station", 1],
      ["hospital", 6],
      ["recycling_center", 2],
    ] as const) {
      const take = Math.min(rem, Math.min(qty, caps[k]));
      seed1[k] = take;
      rem -= take;
    }
  }
  for (const r of slotRanks) {
    if (rem <= 0 || r.netPerSlotFull <= 0) break;
    const take = Math.min(rem, caps[r.key]);
    seed1[r.key] = take;
    rem -= take;
  }

  const seed2 = makeBase();
  let rem2 = freeSlots;
  for (const k of tunableKeys) {
    const take = Math.min(rem2, Math.min(currentBuild[k] || 0, caps[k]));
    seed2[k] = take;
    rem2 -= take;
  }

  let bestBuild = seed1;
  let bestVal = score(seed1);

  for (const candidate of [seed1, seed2]) {
    const b = { ...candidate };
    let curVal = score(b);
    let used = tunableKeys.reduce((s, k) => s + b[k], 0);

    while (used < freeSlots) {
      let bestK: string | null = null;
      let bestV = curVal;
      for (const k of tunableKeys) {
        if (b[k] >= caps[k]) continue;
        b[k] += 1;
        const v = score(b);
        b[k] -= 1;
        if (v > bestV) {
          bestV = v;
          bestK = k;
        }
      }
      if (!bestK) break;
      b[bestK] += 1;
      curVal = bestV;
      used += 1;
    }

    for (let iter = 0; iter < 40; iter++) {
      let improved = false;

      // 1) Block swaps between production types
      let bestBlock: [string, string, number] | null = null;
      let bestBlockVal = curVal;
      for (const src of prodKeys) {
        if (b[src] <= 0) continue;
        for (const dst of prodKeys) {
          if (src === dst || b[dst] >= caps[dst]) continue;
          const moveQty = Math.min(b[src], caps[dst] - b[dst]);
          if (moveQty <= 1) continue;
          b[src] -= moveQty;
          b[dst] += moveQty;
          const v = score(b);
          b[src] += moveQty;
          b[dst] -= moveQty;
          if (v > bestBlockVal + 1) {
            bestBlockVal = v;
            bestBlock = [src, dst, moveQty];
          }
        }
      }
      if (bestBlock) {
        const [src, dst, qty] = bestBlock;
        b[src] -= qty;
        b[dst] += qty;
        curVal = bestBlockVal;
        improved = true;
        continue;
      }

      // 2) Single-slot swap
      let bestSwap: [string, string | null] | null = null;
      let bestSwapVal = curVal;
      for (const src of tunableKeys) {
        if (b[src] <= 0) continue;
        b[src] -= 1;
        const vRm = score(b);
        if (vRm > bestSwapVal + 1) {
          bestSwapVal = vRm;
          bestSwap = [src, null];
        }
        for (const dst of tunableKeys) {
          if (dst === src || b[dst] >= caps[dst]) continue;
          b[dst] += 1;
          const v = score(b);
          b[dst] -= 1;
          if (v > bestSwapVal + 1) {
            bestSwapVal = v;
            bestSwap = [src, dst];
          }
        }
        b[src] += 1;
      }
      if (bestSwap) {
        const [src, dst] = bestSwap;
        b[src] -= 1;
        if (dst) b[dst] += 1;
        curVal = bestSwapVal;
        improved = true;
      }
      if (!improved) break;
    }

    if (curVal > bestVal) {
      bestVal = curVal;
      bestBuild = b;
    }
  }

  return bestBuild;
}

function diffBuilds(cur: BuildMap, opt: BuildMap) {
  const changes: Array<{ key: string; label: string; from: number; to: number; delta: number }> = [];
  for (const k of ALL_BUILD_KEYS) {
    const d = (opt[k] || 0) - (cur[k] || 0);
    if (d !== 0) {
      changes.push({ key: k, label: SHORT_LABELS[k], from: cur[k] || 0, to: opt[k] || 0, delta: d });
    }
  }
  return changes;
}

function policyDiscountPct(projects: Record<string, boolean>): number {
  const polMult =
    1 +
    (projects.government_support_agency ? 0.5 : 0) +
    (projects.bureau_of_domestic_affairs ? 0.25 : 0);
  return 0.05 * polMult; // 5%, 7.5% (GSA), or 8.75% (GSA + BDA)
}

function nextCityCost(
  numCities: number,
  projects: Record<string, boolean>,
  cityAverage: number
): number {
  const x = numCities + 1;
  const shifted = x - cityAverage / 4;
  const formulaA = 100_000 * Math.pow(shifted, 3) + 150_000 * shifted + 75_000;
  const formulaB = 100_000 * x * x;
  const base = Math.max(formulaA, formulaB);
  // Assume player switches to Manifest Destiny before buying a city
  return Math.round(base * (1 - policyDiscountPct(projects)));
}

function infraPurchaseCost(
  fromInfra: number,
  toInfra: number,
  projects: Record<string, boolean>
): number {
  if (toInfra <= fromInfra) return 0;
  let total = 0;
  let cur = fromInfra;
  while (cur < toInfra) {
    const step = Math.min(100, toInfra - cur);
    const unit = Math.pow(Math.abs(cur - 10), 2.2) / 710 + 300;
    total += unit * step;
    cur += step;
  }
  let disc = policyDiscountPct(projects); // Assume Urbanization policy
  if (projects.center_for_civil_engineering) disc += 0.05;
  if (projects.advanced_engineering_corps) disc += 0.05;
  return Math.round(total * Math.max(0.1, 1 - disc));
}

function landPurchaseCost(
  fromLand: number,
  toLand: number,
  projects: Record<string, boolean>
): number {
  if (toLand <= fromLand) return 0;
  let total = 0;
  let cur = fromLand;
  while (cur < toLand) {
    const step = Math.min(500, toLand - cur);
    const unit = 0.002 * Math.pow(cur - 20, 2) + 50;
    total += unit * step;
    cur += step;
  }
  let disc = policyDiscountPct(projects); // Assume Rapid Expansion policy
  if (projects.arable_land_agency) disc += 0.05;
  if (projects.advanced_engineering_corps) disc += 0.05;
  return Math.round(total * Math.max(0.1, 1 - disc));
}

export function runClientOptimization(
  bundle: FetchedPnWBundle,
  opts: {
    mmrStr: string;
    taxPct: number;
    priceMode: "today" | "avg90";
    joinConvenience: boolean;
    skipLowInfra: boolean;
    wartimeMode: boolean;
  }
): OptimizationOutput {
  const n: RawNation = bundle.nation;
  const mmr = parseMmr(opts.mmrStr);
  const prices = opts.priceMode === "avg90" ? bundle.avg90Prices : bundle.todayPrices;
  const continent = (n.continent || "eu").toLowerCase();
  const domesticPolicy = (n.domestic_policy || "").toUpperCase();

  const projects: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(n)) {
    if (typeof v === "boolean") projects[k] = v;
  }

  const radKey = CONTINENT_RAD_KEY[continent] || "global";
  const contRad = Number(bundle.radiation[radKey] || 0);
  const globRad = Number(bundle.radiation.global || 0);
  const radVal = Math.round((contRad + globRad) * 10) / 10;
  const radPenalty = Math.min(1, radVal / 1000);

  const nowMs = Date.now();

  // Step 1: Individually optimize every city (skipping damaged/low-infra cities if requested)
  const cities: CityResult[] = (n.cities || []).map((c: RawCity) => {
    const infra = Number(c.infrastructure || 0);
    const land = Number(c.land || 0);
    const slots = Math.floor(infra / 50);
    const dtMs = Date.parse((c.date || "2025-01-01").slice(0, 10));
    const ageDays = Number.isNaN(dtMs) ? 365 : Math.max(1, Math.floor((nowMs - dtMs) / 86400000));

    const curBuild: BuildMap = {};
    let currentImpTotal = 0;
    for (const k of ALL_BUILD_KEYS) {
      const v = Number((c as any)[k] || 0);
      curBuild[k] = v;
      currentImpTotal += v;
    }

    const evalInfra = opts.wartimeMode ? Math.min(infra, 900) : infra;
    const evalRad = opts.wartimeMode ? 0.8 : radPenalty;

    const curEval = evaluateCity(
      curBuild,
      evalInfra,
      land,
      ageDays,
      continent,
      evalRad,
      projects,
      domesticPolicy,
      prices,
      opts.taxPct
    );

    const pwr = optimalPowerForInfra(infra);
    const minNeededSlots = mmr[0] + mmr[1] + mmr[2] + mmr[3] + pwr.nuclear_power + pwr.wind_power;
    const isLowInfraDamaged = currentImpTotal > slots || slots < minNeededSlots;

    if (opts.skipLowInfra && isLowInfraDamaged) {
      return {
        id: Number(c.id),
        name: c.name,
        infrastructure: infra,
        land,
        ageDays,
        slots,
        currentImpTotal,
        skippedLowInfra: true,
        current: curEval,
        optimal: curEval,
        dailyGain: 0,
        currentBuild: curBuild,
        optimalBuild: { ...curBuild },
        pnwJson: buildPnwJsonString(infra, curBuild),
        changes: [],
      };
    }

    const optBuild = optimizeCityBuild(
      curBuild,
      infra,
      land,
      ageDays,
      continent,
      radPenalty,
      projects,
      domesticPolicy,
      prices,
      mmr,
      opts.taxPct,
      opts.wartimeMode
    );
    const optEval = evaluateCity(
      optBuild,
      evalInfra,
      land,
      ageDays,
      continent,
      evalRad,
      projects,
      domesticPolicy,
      prices,
      opts.taxPct
    );

    return {
      id: Number(c.id),
      name: c.name,
      infrastructure: infra,
      land,
      ageDays,
      slots,
      currentImpTotal,
      skippedLowInfra: false,
      current: curEval,
      optimal: optEval,
      dailyGain: optEval.netProfit - curEval.netProfit,
      currentBuild: curBuild,
      optimalBuild: optBuild,
      pnwJson: buildPnwJsonString(infra, optBuild),
      changes: diffBuilds(curBuild, optBuild),
    };
  });

  // Step 2: Optional "Join builds for convenience" (<= $10,000/day total loss per infra tier)
  const joinedNotes: string[] = [];
  if (opts.joinConvenience) {
    const byInfra = new Map<number, CityResult[]>();
    for (const c of cities) {
      if (c.skippedLowInfra) continue;
      const k = Math.round(c.infrastructure);
      const list = byInfra.get(k) || [];
      list.push(c);
      byInfra.set(k, list);
    }

    for (const [infra, tierCities] of byInfra.entries()) {
      const uniqueJsons = new Map<string, BuildMap>();
      for (const c of tierCities) uniqueJsons.set(c.pnwJson, c.optimalBuild);
      if (uniqueJsons.size <= 1) continue;

      const individualTotal = tierCities.reduce((s, c) => s + c.optimal.netProfit, 0);
      let bestUnifiedBuild: BuildMap | null = null;
      let bestUnifiedTotal = -Infinity;

      for (const candidateBuild of uniqueJsons.values()) {
        let total = 0;
        for (const c of tierCities) {
          total += evaluateCity(
            candidateBuild,
            opts.wartimeMode ? Math.min(c.infrastructure, 900) : c.infrastructure,
            c.land,
            c.ageDays,
            continent,
            opts.wartimeMode ? 0.8 : radPenalty,
            projects,
            domesticPolicy,
            prices,
            opts.taxPct
          ).netProfit;
        }
        if (total > bestUnifiedTotal) {
          bestUnifiedTotal = total;
          bestUnifiedBuild = candidateBuild;
        }
      }

      const loss = individualTotal - bestUnifiedTotal;
      if (bestUnifiedBuild && loss <= 10_000) {
        const unifiedJson = buildPnwJsonString(infra, bestUnifiedBuild);
        for (const c of tierCities) {
          c.optimalBuild = { ...bestUnifiedBuild };
          c.optimal = evaluateCity(
            c.optimalBuild,
            opts.wartimeMode ? Math.min(c.infrastructure, 900) : c.infrastructure,
            c.land,
            c.ageDays,
            continent,
            opts.wartimeMode ? 0.8 : radPenalty,
            projects,
            domesticPolicy,
            prices,
            opts.taxPct
          );
          c.dailyGain = c.optimal.netProfit - c.current.netProfit;
          c.pnwJson = unifiedJson;
          c.changes = diffBuilds(c.currentBuild, c.optimalBuild);
        }
        joinedNotes.push(
          `Unified ${tierCities.length} cities at ${infra.toLocaleString()} infra into 1 bulk build (convenience tradeoff: -$${Math.round(loss).toLocaleString()}/day).`
        );
      }
    }
  }

  // Step 3: Build strict Bulk Import Playbook
  // Rule: At most ONE bulk import per infra size, strictly increasing infra order.
  // Any secondary build at the same infra size OR any 1-city build becomes a SINGLE import.
  // Skipped low-infra cities go LAST, with a warning if their infra >= any bulk step's infra!
  const byInfraGroups = new Map<number, Map<string, CityResult[]>>();
  const skippedCities: CityResult[] = [];
  for (const c of cities) {
    if (c.skippedLowInfra) {
      skippedCities.push(c);
      continue;
    }
    const infra = Math.round(c.infrastructure);
    if (!byInfraGroups.has(infra)) byInfraGroups.set(infra, new Map());
    const m = byInfraGroups.get(infra)!;
    const arr = m.get(c.pnwJson) || [];
    arr.push(c);
    m.set(c.pnwJson, arr);
  }

  const bulkSteps: PlaybookGroup[] = [];
  const singleSteps: PlaybookGroup[] = [];

  const sortedInfras = Array.from(byInfraGroups.keys()).sort((a, b) => a - b);
  for (const infra of sortedInfras) {
    const buildsAtInfra = Array.from(byInfraGroups.get(infra)!.entries()).sort(
      (a, b) => b[1].length - a[1].length
    );
    let bulkUsedForThisInfra = false;

    for (const [json, grpCities] of buildsAtInfra) {
      const totalGain = grpCities.reduce((s, c) => s + c.dailyGain, 0);
      if (!bulkUsedForThisInfra && grpCities.length >= 2) {
        bulkUsedForThisInfra = true;
        bulkSteps.push({
          isBulk: true,
          step: bulkSteps.length + 1,
          infra,
          slots: grpCities[0].slots,
          json,
          cities: grpCities,
          totalGain,
          sampleBuild: grpCities[0].optimalBuild,
        });
      } else {
        for (const c of grpCities) {
          singleSteps.push({
            isBulk: false,
            step: 0,
            infra,
            slots: c.slots,
            json,
            cities: [c],
            totalGain: c.dailyGain,
            sampleBuild: c.optimalBuild,
            note:
              grpCities.length >= 2
                ? `Same infra (${infra.toLocaleString()}) as Bulk #${bulkSteps.length} — import individually`
                : undefined,
          });
        }
      }
    }
  }

  // Skipped low-infra cities placed LAST, checking whether any bulk step would overwrite them
  const skippedSteps: PlaybookGroup[] = skippedCities
    .sort((a, b) => a.infrastructure - b.infrastructure)
    .map((c) => {
      const matchingBulks = bulkSteps.filter((bs) => Math.round(c.infrastructure) >= bs.infra);
      const warn =
        matchingBulks.length > 0
          ? `WARNING: Infra (${Math.round(c.infrastructure).toLocaleString()}) >= Bulk #${matchingBulks[0].step} (${matchingBulks[0].infra.toLocaleString()}) — bulk import WILL overwrite this city!`
          : undefined;
      return {
        isBulk: false,
        isSkipped: true,
        step: 0,
        infra: Math.round(c.infrastructure),
        slots: c.slots,
        json: c.pnwJson,
        cities: [c],
        totalGain: 0,
        sampleBuild: c.currentBuild,
        note: `Excluded: ${c.currentImpTotal} buildings exceed ${c.slots} slots (low infra / damaged)`,
        bulkOverwriteWarning: warn,
      };
    });

  const playbook = [...bulkSteps, ...singleSteps, ...skippedSteps];

  // Step 4: Slot profitability & Fast Project ROI (O(1) closed-form potential for unbuilt resource projects)
  const avgLand = cities.reduce((s, c) => s + c.land, 0) / Math.max(1, cities.length);
  const slotProfitability = computeSlotProfitability(continent, avgLand, radPenalty, projects, prices);

  const numCities = Number(n.num_cities || cities.length);
  const currentTotalNet = cities.reduce((s, c) => s + c.current.netProfit, 0);
  const optimalTotalNet = cities.reduce((s, c) => s + c.optimal.netProfit, 0);
  const avgCityNet = currentTotalNet / Math.max(1, numCities);
  const taxMult = Math.max(0, 1 - opts.taxPct / 100);

  const recs: OptimizationOutput["recommendations"] = [];
  const ncCost = nextCityCost(numCities, projects, bundle.cityAverage || 45);
  recs.push({
    key: "next_city",
    name: `Buy City #${numCities + 1}`,
    category: "EXPANSION",
    cost: ncCost,
    dailyGain: Math.round(avgCityNet),
    paybackDays: avgCityNet > 0 ? Math.round((ncCost / avgCityNet) * 10) / 10 : null,
    eligible: true,
    note: `Assumes Manifest Destiny (-${(policyDiscountPct(projects) * 100).toFixed(2)}%). Gain = avg city net ($${Math.round(avgCityNet).toLocaleString()}/d).`,
  });

  // Expansion ROI: 1) Rebuild all cities to max city infra, 2) +250 infra above max, 3) +1000/+2000/+3000 land
  if (cities.length > 0) {
    const maxInfra = Math.max(...cities.map((c) => c.infrastructure));
    const repCity = cities.find((c) => c.infrastructure === maxInfra) || cities[0];
    const optBuildAtMax = optimizeCityBuild(
      repCity.optimalBuild,
      maxInfra,
      avgLand,
      repCity.ageDays,
      continent,
      radPenalty,
      projects,
      domesticPolicy,
      prices,
      mmr,
      opts.taxPct,
      false
    );

    // 1) Rebuild infra in all cities below maxInfra up to maxInfra
    const belowMax = cities.filter((c) => c.infrastructure < maxInfra - 1);
    if (belowMax.length > 0) {
      let rebuildCost = 0;
      let rebuildGain = 0;
      for (const c of belowMax) {
        rebuildCost += infraPurchaseCost(c.infrastructure, maxInfra, projects);
        const before = evaluateCity(
          c.optimalBuild,
          c.infrastructure,
          c.land,
          c.ageDays,
          continent,
          radPenalty,
          projects,
          domesticPolicy,
          prices,
          opts.taxPct
        ).netProfit;
        const after = evaluateCity(
          optBuildAtMax,
          maxInfra,
          c.land,
          c.ageDays,
          continent,
          radPenalty,
          projects,
          domesticPolicy,
          prices,
          opts.taxPct
        ).netProfit;
        rebuildGain += Math.max(0, after - before);
      }
      recs.push({
        key: "infra_to_max",
        name: `Rebuild ${belowMax.length} Cities to ${Math.round(maxInfra).toLocaleString()} Infra`,
        category: "INFRA",
        cost: rebuildCost,
        dailyGain: Math.round(rebuildGain),
        paybackDays: rebuildGain > 0 ? Math.round((rebuildCost / rebuildGain) * 10) / 10 : null,
        eligible: true,
        note: `Brings all ${belowMax.length} smaller/damaged cities up to your max city (${Math.round(maxInfra).toLocaleString()} infra).`,
      });
    }

    // 2) Add +250 infra on top of maxInfra across all cities (incremental from maxInfra -> maxInfra + 250)
    const targetPlus250 = maxInfra + 250;
    const optBuildPlus250 = optimizeCityBuild(
      optBuildAtMax,
      targetPlus250,
      avgLand,
      repCity.ageDays,
      continent,
      radPenalty,
      projects,
      domesticPolicy,
      prices,
      mmr,
      opts.taxPct,
      false
    );
    let plus250Cost = 0;
    let plus250Gain = 0;
    for (const c of cities) {
      plus250Cost += infraPurchaseCost(maxInfra, targetPlus250, projects);
      const atMax = evaluateCity(
        optBuildAtMax,
        maxInfra,
        c.land,
        c.ageDays,
        continent,
        radPenalty,
        projects,
        domesticPolicy,
        prices,
        opts.taxPct
      ).netProfit;
      const atPlus250 = evaluateCity(
        optBuildPlus250,
        targetPlus250,
        c.land,
        c.ageDays,
        continent,
        radPenalty,
        projects,
        domesticPolicy,
        prices,
        opts.taxPct
      ).netProfit;
      plus250Gain += Math.max(0, atPlus250 - atMax);
    }
    recs.push({
      key: "infra_plus_250",
      name: `Add +250 Infra (${Math.round(maxInfra).toLocaleString()} → ${Math.round(targetPlus250).toLocaleString()}) All Cities`,
      category: "INFRA",
      cost: plus250Cost,
      dailyGain: Math.round(plus250Gain),
      paybackDays: plus250Gain > 0 ? Math.round((plus250Cost / plus250Gain) * 10) / 10 : null,
      eligible: true,
      note: `Incremental cost & gain of +250 infra (+5 slots) above max across all ${cities.length} cities.`,
    });

    // 3) Add +1,000 / +2,000 / +3,000 Land to every city (re-optimizing builds so farming shifts are captured)
    const baseMaxFarms = cities.reduce((m, c) => Math.max(m, c.optimalBuild.farm || 0), 0);
    for (const deltaLand of [1000, 2000, 3000]) {
      let landCostTotal = 0;
      let landGainTotal = 0;
      let maxFarmsAfter = 0;
      const landBucketCache = new Map<string, BuildMap>();

      for (const c of cities) {
        landCostTotal += landPurchaseCost(c.land, c.land + deltaLand, projects);
        const newLand = c.land + deltaLand;
        const before = evaluateCity(
          c.optimalBuild,
          c.infrastructure,
          c.land,
          c.ageDays,
          continent,
          radPenalty,
          projects,
          domesticPolicy,
          prices,
          opts.taxPct
        ).netProfit;

        let afterBuild = c.optimalBuild;
        if (!c.skippedLowInfra) {
          const bKey = `${c.slots}_${Math.round(newLand / 500) * 500}`;
          let cached = landBucketCache.get(bKey);
          if (!cached) {
            cached = optimizeCityBuild(
              c.optimalBuild,
              c.infrastructure,
              newLand,
              c.ageDays,
              continent,
              radPenalty,
              projects,
              domesticPolicy,
              prices,
              mmr,
              opts.taxPct,
              false
            );
            landBucketCache.set(bKey, cached);
          }
          afterBuild = cached;
        }

        const afterSame = evaluateCity(
          c.optimalBuild,
          c.infrastructure,
          newLand,
          c.ageDays,
          continent,
          radPenalty,
          projects,
          domesticPolicy,
          prices,
          opts.taxPct
        ).netProfit;
        const afterOpt = evaluateCity(
          afterBuild,
          c.infrastructure,
          newLand,
          c.ageDays,
          continent,
          radPenalty,
          projects,
          domesticPolicy,
          prices,
          opts.taxPct
        ).netProfit;

        const bestAfter = Math.max(afterSame, afterOpt);
        if (afterOpt >= afterSame) {
          maxFarmsAfter = Math.max(maxFarmsAfter, afterBuild.farm || 0);
        } else {
          maxFarmsAfter = Math.max(maxFarmsAfter, c.optimalBuild.farm || 0);
        }
        landGainTotal += Math.max(0, bestAfter - before);
      }

      const farmNote =
        maxFarmsAfter > baseMaxFarms
          ? `Re-optimized builds (switches up to ${maxFarmsAfter} farms/city) + lower disease across ${cities.length} cities.`
          : `Re-optimized builds across ${cities.length} cities (land still below farm breakeven; gain is mainly lower disease).`;

      recs.push({
        key: `land_plus_${deltaLand}`,
        name: `Add +${deltaLand.toLocaleString()} Land to Every City`,
        category: "LAND",
        cost: landCostTotal,
        dailyGain: Math.round(landGainTotal),
        paybackDays: landGainTotal > 0 ? Math.round((landCostTotal / landGainTotal) * 10) / 10 : null,
        eligible: true,
        note: farmNote,
      });
    }
  }

  // Peacetime optimal baseline for fair apples-to-apples Project ROI (re-optimized builds)
  const basePeaceBuilds: BuildMap[] = [];
  let basePeaceTotal = 0;
  if (!opts.wartimeMode) {
    for (const c of cities) {
      basePeaceBuilds.push(c.optimalBuild);
      basePeaceTotal += c.optimal.netProfit;
    }
  } else {
    const peaceCache = new Map<string, BuildMap>();
    for (const c of cities) {
      if (c.skippedLowInfra) {
        basePeaceBuilds.push(c.currentBuild);
        basePeaceTotal += evaluateCity(
          c.currentBuild,
          c.infrastructure,
          c.land,
          c.ageDays,
          continent,
          radPenalty,
          projects,
          domesticPolicy,
          prices,
          opts.taxPct
        ).netProfit;
      } else {
        const bKey = `${c.slots}_${Math.round(c.land / 500) * 500}`;
        let cached = peaceCache.get(bKey);
        if (!cached) {
          cached = optimizeCityBuild(
            c.optimalBuild,
            c.infrastructure,
            c.land,
            c.ageDays,
            continent,
            radPenalty,
            projects,
            domesticPolicy,
            prices,
            mmr,
            opts.taxPct,
            false
          );
          peaceCache.set(bKey, cached);
        }
        basePeaceBuilds.push(cached);
        basePeaceTotal += evaluateCity(
          cached,
          c.infrastructure,
          c.land,
          c.ageDays,
          continent,
          radPenalty,
          projects,
          domesticPolicy,
          prices,
          opts.taxPct
        ).netProfit;
      }
    }
  }

  const allowedRawsHere = new Set(CONTINENT_RAW_MINES[continent] || []);
  for (const p of ECON_PROJECTS) {
    if (projects[p.key]) continue;
    if (p.maxCities !== undefined && numCities > p.maxCities) continue;
    // Skip Uranium Enrichment Program if the nation's continent cannot mine uranium
    if (p.key === "uranium_enrichment_program" && !allowedRawsHere.has("uranium_mine")) continue;
    const eligible = p.prereqs.every((pr) => projects[pr]) && numCities >= p.minCities;
    let cost = p.money;
    for (const [r, qty] of Object.entries(p.res)) cost += qty * (prices[r] || 0);
    // Assume player switches to Technological Advancement before buying a National Project
    cost *= 1 - policyDiscountPct(projects);

    let dailyGain = 0;
    let note = p.effect;

    if (p.flatDailyGain) {
      dailyGain = p.flatDailyGain;
    } else if (p.simulatable) {
      const simProj = { ...projects, [p.key]: true };
      const projBucketCache = new Map<string, BuildMap>();
      let simTotal = 0;

      for (let i = 0; i < cities.length; i++) {
        const c = cities[i];
        const baseB = basePeaceBuilds[i];
        if (c.skippedLowInfra) {
          simTotal += evaluateCity(
            c.currentBuild,
            c.infrastructure,
            c.land,
            c.ageDays,
            continent,
            radPenalty,
            simProj,
            domesticPolicy,
            prices,
            opts.taxPct
          ).netProfit;
          continue;
        }

        const bKey = `${c.slots}_${Math.round(c.land / 500) * 500}`;
        let optWithProj = projBucketCache.get(bKey);
        if (!optWithProj) {
          optWithProj = optimizeCityBuild(
            baseB,
            c.infrastructure,
            c.land,
            c.ageDays,
            continent,
            radPenalty,
            simProj,
            domesticPolicy,
            prices,
            mmr,
            opts.taxPct,
            false
          );
          projBucketCache.set(bKey, optWithProj);
        }

        const withSame = evaluateCity(
          baseB,
          c.infrastructure,
          c.land,
          c.ageDays,
          continent,
          radPenalty,
          simProj,
          domesticPolicy,
          prices,
          opts.taxPct
        ).netProfit;
        const withOpt = evaluateCity(
          optWithProj,
          c.infrastructure,
          c.land,
          c.ageDays,
          continent,
          radPenalty,
          simProj,
          domesticPolicy,
          prices,
          opts.taxPct
        ).netProfit;
        simTotal += Math.max(withSame, withOpt);
      }

      dailyGain = Math.max(0, simTotal - basePeaceTotal);
      if (dailyGain > 0) {
        note = `${p.effect} (Re-optimized build ROI)`;
      } else {
        note = `${p.effect} (No net gain after re-optimizing at current prices/land)`;
      }
    }

    recs.push({
      key: p.key,
      name: p.name,
      category: "PROJECT",
      cost: Math.round(cost),
      dailyGain: Math.round(dailyGain),
      paybackDays: dailyGain > 0 ? Math.round((cost / dailyGain) * 10) / 10 : null,
      eligible,
      note,
    });
  }

  // Military Research Capacity ROI (only for tracks with level >= 1 and < 20; assumes max unit capacity)
  const mr = n.military_research;
  if (mr) {
    const gCap = Number(mr.ground_capacity || 0);
    const gCost = Number(mr.ground_cost || 0);
    const aCap = Number(mr.air_capacity || 0);
    const aCost = Number(mr.air_cost || 0);
    const nCap = Number(mr.naval_capacity || 0);
    const nCost = Number(mr.naval_cost || 0);
    const totalMr = gCap + gCost + aCap + aCost + nCap + nCost;
    const docMult = projects.military_doctrine ? 0.95 : 1.0;

    const mrNextCost = (branchTotalAfter: number, newTrackLevel: number): number => {
      const N = totalMr + 1;
      const T = branchTotalAfter;
      const L = newTrackLevel;
      const money = 0.6 * (1_000_000 * N + 3750 * Math.pow(N, 2.75)) * docMult;
      const food = 10_000 * L * docMult;
      const gms =
        (100 * T + 500 * Math.round(T / 5) + 1000 * Math.round(T / 10) + 2000 * Math.round(T / 20)) *
        docMult;
      const alu =
        (400 * T + 1000 * Math.round(T / 5) + 2000 * Math.round(T / 10) + 4000 * Math.round(T / 20)) *
        docMult;
      return (
        money +
        food * (prices.food || 74) +
        gms * ((prices.gasoline || 0) + (prices.munitions || 0) + (prices.steel || 0)) +
        alu * (prices.aluminum || 0)
      );
    };

    const impMult =
      domesticPolicy === "IMPERIALISM"
        ? 1 -
          0.05 *
            (1 +
              (projects.government_support_agency ? 0.5 : 0) +
              (projects.bureau_of_domestic_affairs ? 0.25 : 0))
        : 1.0;

    const totalBarracks = cities.reduce((s, c) => s + (c.optimal.powered ? c.optimalBuild.barracks || 0 : 0), 0);
    const totalFactories = cities.reduce((s, c) => s + (c.optimal.powered ? c.optimalBuild.factory || 0 : 0), 0);
    const totalHangars = cities.reduce((s, c) => s + (c.optimal.powered ? c.optimalBuild.hangar || 0 : 0), 0);
    const totalDrydocks = cities.reduce((s, c) => s + (c.optimal.powered ? c.optimalBuild.drydock || 0 : 0), 0);
    const docTag = projects.military_doctrine ? " · incl. -5% Mil. Doctrine" : "";

    if (aCap >= 1 && aCap < 20) {
      const maxPlanes = totalHangars > 0 ? totalHangars * 15 + aCap * 15 : 0;
      const cost = mrNextCost(aCap + aCost + 1, aCap + 1);
      const dailyGain = maxPlanes * 30 * impMult;
      recs.push({
        key: "mr_air_capacity",
        name: `Air Capacity Lvl ${aCap + 1} (${aCap} → ${aCap + 1})`,
        category: "RESEARCH",
        cost: Math.round(cost),
        dailyGain: Math.round(dailyGain),
        paybackDays: dailyGain > 0 ? Math.round((cost / dailyGain) * 10) / 10 : null,
        eligible: Boolean(projects.military_research_center),
        note: `Peacetime upkeep saved at max ${maxPlanes.toLocaleString()} planes (-$30/plane/d) + +15 cap${docTag}.`,
      });
    }

    if (gCap >= 1 && gCap < 20) {
      const maxSoldiers = totalBarracks > 0 ? totalBarracks * 3000 + gCap * 3000 : 0;
      const maxTanks = totalFactories > 0 ? totalFactories * 250 + gCap * 250 : 0;
      const cost = mrNextCost(gCap + gCost + 1, gCap + 1);
      const soldierFoodSaved =
        maxSoldiers *
        (1 / (750 + 20 * gCap) - 1 / (750 + 20 * (gCap + 1))) *
        (prices.food || 74);
      const dailyGain = (maxSoldiers * 0.04 + maxTanks * 2.0) * impMult + soldierFoodSaved;
      recs.push({
        key: "mr_ground_capacity",
        name: `Ground Capacity Lvl ${gCap + 1} (${gCap} → ${gCap + 1})`,
        category: "RESEARCH",
        cost: Math.round(cost),
        dailyGain: Math.round(dailyGain),
        paybackDays: dailyGain > 0 ? Math.round((cost / dailyGain) * 10) / 10 : null,
        eligible: Boolean(projects.military_research_center),
        note: `Peacetime upkeep saved at max ${maxSoldiers.toLocaleString()} soldiers & ${maxTanks.toLocaleString()} tanks${docTag}.`,
      });
    }

    if (nCap >= 1 && nCap < 20) {
      const maxShips = totalDrydocks > 0 ? totalDrydocks * 5 + nCap * 5 : 0;
      const cost = mrNextCost(nCap + nCost + 1, nCap + 1);
      const dailyGain = maxShips * 60 * impMult;
      recs.push({
        key: "mr_naval_capacity",
        name: `Naval Capacity Lvl ${nCap + 1} (${nCap} → ${nCap + 1})`,
        category: "RESEARCH",
        cost: Math.round(cost),
        dailyGain: Math.round(dailyGain),
        paybackDays: dailyGain > 0 ? Math.round((cost / dailyGain) * 10) / 10 : null,
        eligible: Boolean(projects.military_research_center),
        note: `Peacetime upkeep saved at max ${maxShips.toLocaleString()} ships (-$60/ship/d) + +5 cap${docTag}.`,
      });
    }
  }

  recs.sort((a, b) => {
    if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
    return (a.paybackDays ?? 999999) - (b.paybackDays ?? 999999);
  });

  // Step 5: Fast Continent Switcher Comparison (optimizes 1 representative city per infra/land bucket per continent)
  const continentComparison: OptimizationOutput["continentComparison"] = [];
  const evalRadGlob = Number(bundle.radiation.global || 0);
  const currentOptTotal = cities.reduce((s, c) => s + c.optimal.netProfit, 0);

  const RAW_SHORT_NAME: Record<string, string> = {
    coal_mine: "Coal",
    oil_well: "Oil",
    uranium_mine: "Uranium",
    iron_mine: "Iron",
    bauxite_mine: "Bauxite",
    lead_mine: "Lead",
  };
  const hasGtHere = Boolean(projects.green_technologies);
  const hasUepHere = Boolean(projects.uranium_enrichment_program);
  const recRedHere = projects.recycling_initiative ? 75 : 70;
  const rawAdjNet = (mk: string): number => {
    const spec = RAW_SPECS[mk];
    if (!spec) return 0;
    const baseOut = mk === "uranium_mine" && hasUepHere ? spec.baseOut * 2 : spec.baseOut;
    const rawNet = baseOut * 1.5 * (prices[spec.res] || 0) - spec.upkeep * (hasGtHere ? 0.9 : 1);
    const cleanSlots = spec.poll / recRedHere;
    return Math.round((rawNet - cleanSlots * 2500) / (1 + cleanSlots));
  };
  const currentContRawList = CONTINENT_RAW_MINES[continent] || [];
  const currentContRawSet = new Set(currentContRawList);
  const bestCurrentRawNet = Math.max(...currentContRawList.map(rawAdjNet), 0);

  for (const contCode of Object.keys(CONTINENT_RAW_MINES)) {
    const rKey = CONTINENT_RAD_KEY[contCode] || "global";
    const cRad = opts.wartimeMode ? 800 : Math.round((Number(bundle.radiation[rKey] || 0) + evalRadGlob) * 10) / 10;
    const cRadPen = opts.wartimeMode ? 0.8 : Math.min(1, cRad / 1000);

    let contNet = 0;
    if (contCode === continent) {
      contNet = currentOptTotal;
    } else {
      const bucketCache = new Map<string, BuildMap>();
      for (const c of cities) {
        if (c.skippedLowInfra) {
          contNet += c.current.netProfit;
          continue;
        }
        const evalInf = opts.wartimeMode ? Math.min(c.infrastructure, 900) : c.infrastructure;
        const bKey = `${c.slots}_${Math.round(c.land / 500) * 500}`;
        let optB = bucketCache.get(bKey);
        if (!optB) {
          optB = optimizeCityBuild(
            c.optimalBuild,
            c.infrastructure,
            c.land,
            c.ageDays,
            contCode,
            cRadPen,
            projects,
            domesticPolicy,
            prices,
            mmr,
            opts.taxPct,
            opts.wartimeMode
          );
          bucketCache.set(bKey, optB);
        }
        contNet += evaluateCity(
          optB,
          evalInf,
          c.land,
          c.ageDays,
          contCode,
          cRadPen,
          projects,
          domesticPolicy,
          prices,
          opts.taxPct
        ).netProfit;
      }
    }

    const diffDay = Math.round(contNet - currentOptTotal);
    const rawItems = (CONTINENT_RAW_MINES[contCode] || []).map((mk) => {
      const net = rawAdjNet(mk);
      let status: "same" | "better" | "worse" = "same";
      if (contCode !== continent && !currentContRawSet.has(mk)) {
        status = net > bestCurrentRawNet ? "better" : "worse";
      }
      return {
        label: RAW_SHORT_NAME[mk] || mk,
        status,
        netPerSlot: net,
      };
    });

    continentComparison.push({
      code: contCode.toUpperCase(),
      name: CONTINENT_NAMES[contCode] || contCode.toUpperCase(),
      raws: CONTINENT_RAW_LABELS[contCode] || "",
      rawItems,
      combinedRad: cRad,
      optimalDailyNet: Math.round(contNet),
      dailyDiffVsCurrent: diffDay,
      monthlyDiffVsCurrent: diffDay * 30,
      isCurrent: contCode === continent,
    });
  }
  continentComparison.sort((a, b) => b.optimalDailyNet - a.optimalDailyNet);

  // Net build switch cost across all non-skipped cities (demolition refunds 50% cash + 75% steel/aluminum)
  let switchCash = 0;
  let switchSteel = 0;
  let switchAlu = 0;
  for (const c of cities) {
    if (c.skippedLowInfra) continue;
    for (const k of ALL_BUILD_KEYS) {
      const delta = (c.optimalBuild[k] || 0) - (c.currentBuild[k] || 0);
      if (delta === 0) continue;
      const spec = BUILDING_COSTS[k];
      if (!spec) continue;
      if (delta > 0) {
        switchCash += delta * spec.money;
        switchSteel += delta * (spec.steel || 0);
        switchAlu += delta * (spec.aluminum || 0);
      } else {
        const sold = Math.abs(delta);
        switchCash -= sold * spec.money * 0.5;
        switchSteel -= sold * (spec.steel || 0) * 0.75;
        switchAlu -= sold * (spec.aluminum || 0) * 0.75;
      }
    }
  }
  const switchCost = Math.round(
    switchCash + switchSteel * (prices.steel || 0) + switchAlu * (prices.aluminum || 0)
  );
  const totalDailyGain = optimalTotalNet - currentTotalNet;
  const switchPaybackDays =
    totalDailyGain > 0
      ? switchCost <= 0
        ? 0
        : Math.round((switchCost / totalDailyGain) * 10) / 10
      : null;

  return {
    nation: {
      id: Number(n.id),
      name: n.nation_name,
      leader: n.leader_name,
      continent: continent.toUpperCase(),
      color: n.color,
      numCities,
      score: Number(n.score || 0),
      domesticPolicy,
      alliance: n.alliance?.name || "None",
    },
    params: {
      mmr: `${mmr[0]}${mmr[1]}${mmr[2]}${mmr[3]}`,
      taxPct: opts.taxPct,
      priceMode: opts.priceMode,
      joinConvenience: opts.joinConvenience,
      skipLowInfra: opts.skipLowInfra,
      wartimeMode: opts.wartimeMode,
      radVal: opts.wartimeMode ? 800 : radVal,
      prices,
    },
    summary: {
      currentDailyNet: currentTotalNet,
      optimalDailyNet: optimalTotalNet,
      dailyGain: totalDailyGain,
      monthlyGain: totalDailyGain * 30,
      switchCost,
      switchCash: Math.round(switchCash),
      switchSteel: Math.round(switchSteel * 10) / 10,
      switchAlu: Math.round(switchAlu * 10) / 10,
      switchPaybackDays,
      citiesNeedingChanges: cities.filter((c) => !c.skippedLowInfra && c.dailyGain > 5000).length,
      unpoweredCities: cities.filter((c) => !c.current.powered).length,
      skippedLowInfraCities: skippedCities.length,
      joinedNotes,
    },
    slotProfitability,
    playbook,
    continentComparison,
    cities,
    recommendations: recs,
  };
}

export interface TierAuditRow {
  nationId: number;
  nationName: string;
  leaderName: string;
  continent: string;
  numCities: number;
  avgInfra: number;
  avgLand: number;
  avgMmr: string;
  mrDisplay: string;
  mrTotal: number;
  mrTooltip: string;
  unitFillPct: number | null;
  unitFillTooltip: string;
  currentDailyNet: number;
  approxOptDailyNet: number;
  dailyLoss: number;
  efficiencyPct: number;
  unpoweredCities: number;
  damagedCities: number;
  avgCommerce: number;
  maxCommerce: number;
  flags: string[];
}

export interface TierAuditOutput {
  elapsedMs: number;
  nationsCount: number;
  avgEfficiencyPct: number;
  under90Count: number;
  totalDailyLoss: number;
  rows: TierAuditRow[];
}

export function runTierAudit(
  nations: RawNation[],
  bundle: FetchedPnWBundle,
  opts: {
    priceMode: "today" | "avg90";
    taxPct: number;
    skipLowInfra: boolean;
  }
): TierAuditOutput {
  const t0 = performance.now();
  const prices = opts.priceMode === "avg90" ? bundle.avg90Prices : bundle.todayPrices;
  const nowMs = Date.now();
  const rows: TierAuditRow[] = [];
  const seenIds = new Set<number>();

  for (const n of nations) {
    const nid = Number(n.id);
    if (seenIds.has(nid)) continue;
    seenIds.add(nid);
    const continent = (n.continent || "eu").toLowerCase();
    const domesticPolicy = (n.domestic_policy || "").toUpperCase();
    const projects: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(n)) {
      if (typeof v === "boolean") projects[k] = v;
    }

    const radKey = CONTINENT_RAD_KEY[continent] || "global";
    const radVal = Number(bundle.radiation[radKey] || 0) + Number(bundle.radiation.global || 0);
    const radPenalty = Math.min(1, radVal / 1000);

    const rawCities = n.cities || [];
    if (rawCities.length === 0) continue;

    let currentNet = 0;
    let approxOptNet = 0;
    let unpoweredCount = 0;
    let damagedCount = 0;
    let sumInfra = 0;
    let sumLand = 0;
    let sumComm = 0;
    let maxComm = 100;
    let sumB = 0;
    let sumF = 0;
    let sumH = 0;
    let sumD = 0;
    let pwrB = 0;
    let pwrF = 0;
    let pwrH = 0;
    let pwrD = 0;
    let sumCrime = 0;
    let sumDisease = 0;
    let emptySlotsTotal = 0;
    let dirtyPowerCities = 0;
    let sumCurFarms = 0;
    let sumOptFarms = 0;
    let optEvaluatedCities = 0;
    let sumUnboostedMfg = 0;

    // Cache representative optimal build per (slots, landBucket500, mmr) within this nation
    const bucketCache = new Map<string, BuildMap>();

    for (const c of rawCities) {
      const infra = Number(c.infrastructure || 0);
      const land = Number(c.land || 0);
      const slots = Math.floor(infra / 50);
      const dtMs = Date.parse((c.date || "2025-01-01").slice(0, 10));
      const ageDays = Number.isNaN(dtMs) ? 365 : Math.max(1, Math.floor((nowMs - dtMs) / 86400000));

      const curBuild: BuildMap = {};
      let impTotal = 0;
      for (const k of ALL_BUILD_KEYS) {
        const v = Number((c as any)[k] || 0);
        curBuild[k] = v;
        impTotal += v;
      }

      const b = Math.min(5, curBuild.barracks || 0);
      const f = Math.min(5, curBuild.factory || 0);
      const h = Math.min(5, curBuild.hangar || 0);
      const d = Math.min(3, curBuild.drydock || 0);
      sumB += b;
      sumF += f;
      sumH += h;
      sumD += d;
      sumInfra += infra;
      sumLand += land;

      const curEval = evaluateCity(
        curBuild,
        infra,
        land,
        ageDays,
        continent,
        radPenalty,
        projects,
        domesticPolicy,
        prices,
        opts.taxPct
      );
      currentNet += curEval.netProfit;
      sumComm += curEval.commerce;
      sumCrime += curEval.crime;
      sumDisease += curEval.disease;
      maxComm = curEval.maxCommerce;
      if (!curEval.powered) {
        unpoweredCount += 1;
      } else {
        pwrB += b;
        pwrF += f;
        pwrH += h;
        pwrD += d;
      }

      const pwr = optimalPowerForInfra(infra);
      const minNeeded = b + f + h + d + pwr.nuclear_power + pwr.wind_power;
      const isDamaged = impTotal > slots || slots < minNeeded;
      if (isDamaged) damagedCount += 1;
      if (!isDamaged && slots > impTotal) {
        emptySlotsTotal += slots - impTotal;
      }

      // Dirty/wasteful power check: Coal/Oil at >=1000 infra or more power slots than optimal
      const curPowerPlants =
        (curBuild.nuclear_power || 0) +
        (curBuild.coal_power || 0) +
        (curBuild.oil_power || 0) +
        (curBuild.wind_power || 0);
      const optPowerPlants = pwr.nuclear_power + pwr.wind_power;
      if (
        (infra >= 1000 && ((curBuild.coal_power || 0) > 0 || (curBuild.oil_power || 0) > 0)) ||
        curPowerPlants > optPowerPlants
      ) {
        dirtyPowerCities += 1;
      }

      // Unboosted manufacturing check (running mfg buildings without their matching project)
      if (!projects.iron_works) sumUnboostedMfg += curBuild.steel_mill || 0;
      if (!projects.bauxite_works) sumUnboostedMfg += curBuild.aluminum_refinery || 0;
      if (!projects.emergency_gasoline_reserve) sumUnboostedMfg += curBuild.oil_refinery || 0;
      if (!projects.arms_stockpile) sumUnboostedMfg += curBuild.munitions_factory || 0;

      if (opts.skipLowInfra && isDamaged) {
        approxOptNet += curEval.netProfit;
        continue;
      }

      const landBucket = Math.round(land / 500) * 500;
      const bucketKey = `${slots}_${landBucket}_${b}${f}${h}${d}`;
      let optBuild = bucketCache.get(bucketKey);
      if (!optBuild) {
        optBuild = optimizeCityBuild(
          curBuild,
          infra,
          land,
          ageDays,
          continent,
          radPenalty,
          projects,
          domesticPolicy,
          prices,
          [b, f, h, d],
          opts.taxPct,
          false
        );
        bucketCache.set(bucketKey, optBuild);
      }

      const optEval = evaluateCity(
        optBuild,
        infra,
        land,
        ageDays,
        continent,
        radPenalty,
        projects,
        domesticPolicy,
        prices,
        opts.taxPct
      );
      approxOptNet += Math.max(curEval.netProfit, optEval.netProfit);
      sumCurFarms += curBuild.farm || 0;
      sumOptFarms += optBuild.farm || 0;
      optEvaluatedCities += 1;
    }

    const cnt = rawCities.length;
    const avgComm = Math.round(sumComm / cnt);
    const avgCrime = Math.round((sumCrime / cnt) * 10) / 10;
    const avgDisease = Math.round((sumDisease / cnt) * 10) / 10;
    const dailyLoss = Math.max(0, approxOptNet - currentNet);
    const effPct =
      approxOptNet > 0
        ? Math.max(0, Math.min(100, Math.round((currentNet / approxOptNet) * 1000) / 10))
        : 100;

    const flags: string[] = [];
    if (unpoweredCount > 0) flags.push(`${unpoweredCount} Unpowered`);
    if (avgComm < maxComm - 8) flags.push(`Low Comm (${avgComm}%/${maxComm}%)`);
    if (optEvaluatedCities > 0) {
      const avgCurFarms = sumCurFarms / optEvaluatedCities;
      const avgOptFarms = sumOptFarms / optEvaluatedCities;
      if (avgCurFarms - avgOptFarms >= 2) {
        flags.push(`Unprofitable Farms (${Math.round(avgCurFarms)}/c)`);
      }
    }
    if (avgCrime >= 0.5) flags.push(`High Crime (${avgCrime}%)`);
    if (avgDisease >= 4.0) flags.push(`High Disease (${avgDisease}%)`);
    if (emptySlotsTotal >= 5) flags.push(`Empty Slots (${emptySlotsTotal})`);
    if (dirtyPowerCities >= Math.max(2, Math.ceil(cnt * 0.25))) flags.push(`Dirty/Extra Power`);
    if (sumUnboostedMfg / cnt >= 3) flags.push(`Unboosted Mfg`);
    if (damagedCount > 0) flags.push(`${damagedCount} Low-Infra`);

    const mr = n.military_research;
    const gCap = Number(mr?.ground_capacity || 0);
    const gCost = Number(mr?.ground_cost || 0);
    const aCap = Number(mr?.air_capacity || 0);
    const aCost = Number(mr?.air_cost || 0);
    const nCap = Number(mr?.naval_capacity || 0);
    const nCost = Number(mr?.naval_cost || 0);
    const mrTotal = gCap + gCost + aCap + aCost + nCap + nCost;
    const mrDisplay = `${gCap} ${gCost} ${aCap} ${aCost} ${nCap} ${nCost}`;
    const mrTooltip = `Ground Cap/Eff: ${gCap}/${gCost} · Air Cap/Eff: ${aCap}/${aCost} · Naval Cap/Eff: ${nCap}/${nCost} (Total: ${mrTotal})`;

    const maxSoldiers = pwrB > 0 ? pwrB * 3000 + gCap * 3000 : 0;
    const maxTanks = pwrF > 0 ? pwrF * 250 + gCap * 250 : 0;
    const maxPlanes = pwrH > 0 ? pwrH * 15 + aCap * 15 : 0;
    const maxShips = pwrD > 0 ? pwrD * 5 + nCap * 5 : 0;

    const unitParts: number[] = [];
    const tipParts: string[] = [];
    const curSoldiers = Number(n.soldiers || 0);
    const curTanks = Number(n.tanks || 0);
    const curPlanes = Number(n.aircraft || 0);
    const curShips = Number(n.ships || 0);

    if (maxSoldiers > 0) {
      const pct = Math.min(100, (curSoldiers / maxSoldiers) * 100);
      unitParts.push(pct);
      tipParts.push(`Soldiers: ${pct.toFixed(1)}% (${curSoldiers.toLocaleString()}/${maxSoldiers.toLocaleString()})`);
    }
    if (maxTanks > 0) {
      const pct = Math.min(100, (curTanks / maxTanks) * 100);
      unitParts.push(pct);
      tipParts.push(`Tanks: ${pct.toFixed(1)}% (${curTanks.toLocaleString()}/${maxTanks.toLocaleString()})`);
    }
    if (maxPlanes > 0) {
      const pct = Math.min(100, (curPlanes / maxPlanes) * 100);
      unitParts.push(pct);
      tipParts.push(`Planes: ${pct.toFixed(1)}% (${curPlanes.toLocaleString()}/${maxPlanes.toLocaleString()})`);
    }
    if (maxShips > 0) {
      const pct = Math.min(100, (curShips / maxShips) * 100);
      unitParts.push(pct);
      tipParts.push(`Ships: ${pct.toFixed(1)}% (${curShips.toLocaleString()}/${maxShips.toLocaleString()})`);
    }
    const unitFillPct =
      unitParts.length > 0
        ? Math.round((unitParts.reduce((s, p) => s + p, 0) / unitParts.length) * 10) / 10
        : null;
    const unitFillTooltip =
      tipParts.length > 0 ? tipParts.join(" · ") : "No powered military buildings";

    rows.push({
      nationId: Number(n.id),
      nationName: n.nation_name,
      leaderName: n.leader_name,
      continent: continent.toUpperCase(),
      numCities: Number(n.num_cities || cnt),
      avgInfra: Math.round(sumInfra / cnt),
      avgLand: Math.round(sumLand / cnt),
      avgMmr: `${Math.round(sumB / cnt)}${Math.round(sumF / cnt)}${Math.round(sumH / cnt)}${Math.round(sumD / cnt)}`,
      mrDisplay,
      mrTotal,
      mrTooltip,
      unitFillPct,
      unitFillTooltip,
      currentDailyNet: Math.round(currentNet),
      approxOptDailyNet: Math.round(approxOptNet),
      dailyLoss: Math.round(dailyLoss),
      efficiencyPct: effPct,
      unpoweredCities: unpoweredCount,
      damagedCities: damagedCount,
      avgCommerce: avgComm,
      maxCommerce: maxComm,
      flags,
    });
  }

  rows.sort((a, b) => a.efficiencyPct - b.efficiencyPct || b.dailyLoss - a.dailyLoss);
  const elapsedMs = Math.round(performance.now() - t0);
  const avgEff =
    rows.length > 0
      ? Math.round((rows.reduce((s, r) => s + r.efficiencyPct, 0) / rows.length) * 10) / 10
      : 0;

  return {
    elapsedMs,
    nationsCount: rows.length,
    avgEfficiencyPct: avgEff,
    under90Count: rows.filter((r) => r.efficiencyPct < 90).length,
    totalDailyLoss: rows.reduce((s, r) => s + r.dailyLoss, 0),
    rows,
  };
}

export function fmtMoney(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? "-" : "";
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}
