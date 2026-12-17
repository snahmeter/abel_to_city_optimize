export interface RawCity {
  id: string;
  name: string;
  date: string;
  infrastructure: number;
  land: number;
  powered: boolean;
  coal_power: number;
  oil_power: number;
  nuclear_power: number;
  wind_power: number;
  coal_mine: number;
  oil_well: number;
  uranium_mine: number;
  iron_mine: number;
  bauxite_mine: number;
  lead_mine: number;
  farm: number;
  oil_refinery: number;
  steel_mill: number;
  aluminum_refinery: number;
  munitions_factory: number;
  police_station: number;
  hospital: number;
  recycling_center: number;
  subway: number;
  supermarket: number;
  bank: number;
  shopping_mall: number;
  stadium: number;
  barracks: number;
  factory: number;
  hangar: number;
  drydock: number;
}

export interface RawNation {
  id: string;
  nation_name: string;
  leader_name: string;
  continent: string;
  color: string;
  num_cities: number;
  score: number;
  population: number;
  soldiers?: number;
  tanks?: number;
  aircraft?: number;
  ships?: number;
  domestic_policy: string;
  war_policy: string;
  alliance_id: string;
  alliance_position: string;
  vacation_mode_turns: number;
  alliance: { name: string; acronym: string } | null;
  iron_works: boolean;
  bauxite_works: boolean;
  arms_stockpile: boolean;
  emergency_gasoline_reserve: boolean;
  mass_irrigation: boolean;
  international_trade_center: boolean;
  center_for_civil_engineering: boolean;
  uranium_enrichment_program: boolean;
  recycling_initiative: boolean;
  telecommunications_satellite: boolean;
  green_technologies: boolean;
  arable_land_agency: boolean;
  clinical_research_center: boolean;
  specialized_police_training_program: boolean;
  advanced_engineering_corps: boolean;
  government_support_agency: boolean;
  bureau_of_domestic_affairs: boolean;
  activity_center: boolean;
  space_program: boolean;
  research_and_development_center: boolean;
  fallout_shelter: boolean;
  military_research_center?: boolean;
  military_doctrine?: boolean;
  military_research?: {
    ground_capacity: number;
    ground_cost: number;
    air_capacity: number;
    air_cost: number;
    naval_capacity: number;
    naval_cost: number;
  } | null;
  cities: RawCity[];
}

export interface TradePriceRow {
  date: string;
  coal: number;
  oil: number;
  uranium: number;
  iron: number;
  bauxite: number;
  lead: number;
  gasoline: number;
  munitions: number;
  steel: number;
  aluminum: number;
  food: number;
}

export interface FetchedPnWBundle {
  nation: RawNation;
  gameDate: string;
  cityAverage: number;
  radiation: Record<string, number>;
  todayPrices: Record<string, number>;
  avg90Prices: Record<string, number>;
  priceDaysCount: number;
  latestPriceDate: string;
}

const RESOURCE_KEYS = [
  "coal",
  "oil",
  "uranium",
  "iron",
  "bauxite",
  "lead",
  "gasoline",
  "munitions",
  "steel",
  "aluminum",
  "food",
] as const;

async function gqlPost(apiKey: string, query: string): Promise<any> {
  const url = `https://api.politicsandwar.com/graphql?api_key=${encodeURIComponent(apiKey.trim())}`;
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!resp.ok) {
    throw new Error(`PnW API HTTP ${resp.status}`);
  }
  const json = await resp.json();
  if (json.errors && json.errors.length > 0 && !json.data) {
    throw new Error(json.errors[0].message || "GraphQL error");
  }
  return json.data;
}

const NATION_FIELDS = `
  id nation_name leader_name continent color num_cities score population
  soldiers tanks aircraft ships
  domestic_policy war_policy alliance_id alliance_position vacation_mode_turns
  alliance { name acronym }
  iron_works bauxite_works arms_stockpile emergency_gasoline_reserve
  mass_irrigation international_trade_center center_for_civil_engineering
  uranium_enrichment_program recycling_initiative telecommunications_satellite
  green_technologies arable_land_agency clinical_research_center
  specialized_police_training_program advanced_engineering_corps
  government_support_agency bureau_of_domestic_affairs activity_center
  space_program research_and_development_center fallout_shelter
  military_research_center military_doctrine
  military_research {
    ground_capacity ground_cost air_capacity air_cost naval_capacity naval_cost
  }
  cities {
    id name date infrastructure land powered
    coal_power oil_power nuclear_power wind_power
    coal_mine oil_well uranium_mine iron_mine bauxite_mine lead_mine farm
    oil_refinery steel_mill aluminum_refinery munitions_factory
    police_station hospital recycling_center subway
    supermarket bank shopping_mall stadium
    barracks factory hangar drydock
  }
`;

export async function fetchPnWBundle(
  apiKey: string,
  nationId?: number
): Promise<FetchedPnWBundle> {
  const targetQuery =
    nationId && nationId > 0
      ? `nations(id: [${Math.floor(nationId)}]) { data { ${NATION_FIELDS} } }`
      : `me { nation { ${NATION_FIELDS} } }`;

  const query = `
  {
    ${targetQuery}
    game_info {
      game_date
      city_average
      radiation { global north_america south_america europe africa asia australia antarctica }
    }
    tradeprices(first: 90, page: 1) {
      data {
        date coal oil uranium iron bauxite lead
        gasoline munitions steel aluminum food
      }
    }
  }
  `;

  const data = await gqlPost(apiKey, query);
  const nation: RawNation | undefined =
    nationId && nationId > 0
      ? data?.nations?.data?.[0]
      : data?.me?.nation;

  if (!nation) {
    throw new Error(
      nationId
        ? `Nation ID ${nationId} not found.`
        : "Could not detect your nation from this API key."
    );
  }

  const tpRows: TradePriceRow[] = data?.tradeprices?.data || [];
  if (tpRows.length === 0) {
    throw new Error("No trade price data returned from PnW API.");
  }

  const latest = tpRows[0];
  const todayPrices: Record<string, number> = {};
  const avg90Prices: Record<string, number> = {};

  for (const k of RESOURCE_KEYS) {
    todayPrices[k] = Number(latest[k] || 0);
    const vals = tpRows.map((r) => Number(r[k] || 0)).filter((v) => v > 0);
    avg90Prices[k] =
      vals.length > 0
        ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)
        : todayPrices[k];
  }

  return {
    nation,
    gameDate: data?.game_info?.game_date || "",
    cityAverage: Number(data?.game_info?.city_average || 45),
    radiation: data?.game_info?.radiation || {},
    todayPrices,
    avg90Prices,
    priceDaysCount: tpRows.length,
    latestPriceDate: latest.date || "",
  };
}

export async function fetchAllAllianceNations(
  apiKey: string,
  allianceId: number,
  onProgress?: (loaded: RawNation[], totalEstimate: number) => void
): Promise<RawNation[]> {
  if (!allianceId || allianceId <= 0) {
    throw new Error("Your nation is not in an alliance.");
  }

  const pageSize = 15;
  const buildPageQuery = (page: number) => `
  {
    nations(
      alliance_id: [${Math.floor(allianceId)}],
      vmode: false,
      first: ${pageSize},
      page: ${page},
      orderBy: [{ column: CITIES, order: DESC }]
    ) {
      paginatorInfo { lastPage total }
      data {
        ${NATION_FIELDS}
      }
    }
  }
  `;

  const filterActive = (list: RawNation[]) =>
    list.filter(
      (n) =>
        Number(n.vacation_mode_turns || 0) === 0 &&
        String(n.alliance_position || "").toUpperCase() !== "APPLICANT"
    );

  // Page 1 first to discover lastPage & total
  const p1Data = await gqlPost(apiKey, buildPageQuery(1));
  const p1Node = p1Data?.nations || {};
  const lastPage = Math.min(25, Number(p1Node?.paginatorInfo?.lastPage || 1));
  const totalEst = Number(p1Node?.paginatorInfo?.total || 0);
  // Deduplicate by nation ID (PnW pagination can repeat nations across page boundaries on tie sorts)
  const byId = new Map<string, RawNation>();
  for (const n of filterActive(p1Node?.data || [])) byId.set(String(n.id), n);
  if (onProgress) onProgress(Array.from(byId.values()), totalEst);

  if (lastPage <= 1) return Array.from(byId.values());

  // Fetch remaining pages in parallel with concurrency limit 6
  const pages = Array.from({ length: lastPage - 1 }, (_, i) => i + 2);
  const concurrency = 6;
  let cursor = 0;

  const worker = async () => {
    while (cursor < pages.length) {
      const page = pages[cursor++];
      const data = await gqlPost(apiKey, buildPageQuery(page));
      for (const n of filterActive(data?.nations?.data || [])) {
        byId.set(String(n.id), n);
      }
      if (onProgress) onProgress(Array.from(byId.values()), totalEst);
    }
  };

  await Promise.all(Array.from({ length: Math.min(concurrency, pages.length) }, () => worker()));
  return Array.from(byId.values());
}
