import { Fragment, useEffect, useMemo, useState } from "react";
import {
  fmtMoney,
  runClientOptimization,
  runTierAudit,
  type BuildMap,
  type OptimizationOutput,
  type TierAuditOutput,
  type TierAuditRow,
} from "./optimizer";
import {
  fetchAllAllianceNations,
  fetchPnWBundle,
  type FetchedPnWBundle,
  type RawNation,
} from "./pnwApi";

const CITY_TIERS: Array<{ id: string; label: string; min: number; max: number | null }> = [
  { id: "ALL", label: "ALL", min: 1, max: null },
  { id: "1-5", label: "1–5", min: 1, max: 5 },
  { id: "6-10", label: "6–10", min: 6, max: 10 },
  { id: "11-15", label: "11–15", min: 11, max: 15 },
  { id: "16-20", label: "16–20", min: 16, max: 20 },
  { id: "21-25", label: "21–25", min: 21, max: 25 },
  { id: "26-30", label: "26–30", min: 26, max: 30 },
  { id: "31-35", label: "31–35", min: 31, max: 35 },
  { id: "36-40", label: "36–40", min: 36, max: 40 },
  { id: "41-45", label: "41–45", min: 41, max: 45 },
  { id: "46-50", label: "46–50", min: 46, max: 50 },
  { id: "51+", label: "51+", min: 51, max: null },
];

function tierIdForCities(numCities: number): string {
  for (const t of CITY_TIERS) {
    if (t.id === "ALL") continue;
    if (numCities >= t.min && (t.max === null || numCities <= t.max)) return t.id;
  }
  return "41-45";
}

const STORAGE_KEY_API = "pnw_city_opt_api_key";
const STORAGE_KEY_NATION = "pnw_city_opt_nation_id";
const STORAGE_KEY_MMR = "pnw_city_opt_mmr";

const MMR_PRESETS = [
  { code: "0250", label: "0250 - Standard" },
  { code: "1351", label: "1351 - Ready" },
  { code: "5251", label: "5251 - WallGuard" },
  { code: "5553", label: "5553 - War" },
];

const BUILD_GROUPS: Array<{ title: string; keys: Array<[string, string]> }> = [
  {
    title: "Power",
    keys: [
      ["nuclear_power", "Nuclear"],
      ["wind_power", "Wind"],
      ["oil_power", "Oil Pwr"],
      ["coal_power", "Coal Pwr"],
    ],
  },
  {
    title: "Military (MMR)",
    keys: [
      ["barracks", "Barracks"],
      ["factory", "Factory"],
      ["hangar", "Hangar"],
      ["drydock", "Drydock"],
    ],
  },
  {
    title: "Commerce",
    keys: [
      ["supermarket", "Market"],
      ["bank", "Bank"],
      ["shopping_mall", "Mall"],
      ["stadium", "Stadium"],
      ["subway", "Subway"],
    ],
  },
  {
    title: "Civil",
    keys: [
      ["police_station", "Police"],
      ["hospital", "Hospital"],
      ["recycling_center", "Recycle"],
    ],
  },
  {
    title: "Production",
    keys: [
      ["coal_mine", "Coal"],
      ["oil_well", "Oil"],
      ["uranium_mine", "Uranium"],
      ["iron_mine", "Iron"],
      ["bauxite_mine", "Bauxite"],
      ["lead_mine", "Lead"],
      ["farm", "Farm"],
      ["oil_refinery", "Gas Ref"],
      ["steel_mill", "Steel"],
      ["aluminum_refinery", "Alu"],
      ["munitions_factory", "Munitions"],
    ],
  },
];

function formatShortBuild(b: BuildMap): string {
  const parts: string[] = [];
  const prodLabels: Array<[string, string]> = [
    ["coal_mine", "Coal"],
    ["oil_well", "Oil"],
    ["uranium_mine", "Uran"],
    ["iron_mine", "Iron"],
    ["bauxite_mine", "Baux"],
    ["lead_mine", "Lead"],
    ["farm", "Farm"],
    ["oil_refinery", "Gas"],
    ["steel_mill", "Steel"],
    ["aluminum_refinery", "Alu"],
    ["munitions_factory", "Mun"],
  ];
  for (const [k, lbl] of prodLabels) {
    if ((b[k] || 0) > 0) parts.push(`${b[k]} ${lbl}`);
  }
  const comm = `${b.supermarket || 0}${b.bank || 0}${b.shopping_mall || 0}${b.stadium || 0}${
    b.subway ? "+Sub" : ""
  }`;
  const civil = `${b.police_station || 0}P/${b.hospital || 0}H/${b.recycling_center || 0}R`;
  return `Comm ${comm} · Civil ${civil} · ${parts.join(", ")}`;
}

export default function App() {
  const [sessionOnlyKey, setSessionOnlyKey] = useState<boolean>(false);
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem(STORAGE_KEY_API) || "");
  const [nationIdInput, setNationIdInput] = useState<string>(
    () => localStorage.getItem(STORAGE_KEY_NATION) || ""
  );
  const [mmrInput, setMmrInput] = useState<string>(
    () => localStorage.getItem(STORAGE_KEY_MMR) || "0250"
  );
  const [taxInput, setTaxInput] = useState<string>("0");
  const [priceMode, setPriceMode] = useState<"today" | "avg90">("today");
  const [joinConvenience, setJoinConvenience] = useState<boolean>(true);
  const [skipLowInfra, setSkipLowInfra] = useState<boolean>(true);
  const [wartimeMode, setWartimeMode] = useState<boolean>(false);

  const [bundle, setBundle] = useState<FetchedPnWBundle | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedCityId, setExpandedCityId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | number | null>(null);

  // Alliance Tier Audit state (caches entire alliance once for instant tier switching)
  const [activeTab, setActiveTab] = useState<"optimizer" | "tier">("optimizer");
  const [selectedTierId, setSelectedTierId] = useState<string>("41-45");
  const [allianceNations, setAllianceNations] = useState<RawNation[] | null>(null);
  const [tierProgress, setTierProgress] = useState<{ loaded: number; total: number }>({
    loaded: 0,
    total: 0,
  });
  const [tierLoading, setTierLoading] = useState(false);
  const [tierError, setTierError] = useState<string | null>(null);
  const [tierSortKey, setTierSortKey] = useState<
    | "efficiencyPct"
    | "dailyLoss"
    | "currentDailyNet"
    | "numCities"
    | "avgInfra"
    | "leaderName"
    | "mrTotal"
    | "unitFillPct"
  >("efficiencyPct");
  const [tierSortAsc, setTierSortAsc] = useState(true);

  const handleFetch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const key = apiKey.trim();
    if (!key) {
      setError("Enter your Politics & War API key (found on your in-game Account page).");
      return;
    }
    if (!sessionOnlyKey) {
      localStorage.setItem(STORAGE_KEY_API, key);
    } else {
      localStorage.removeItem(STORAGE_KEY_API);
    }
    const cleanMmr = mmrInput.replace(/\D/g, "").padEnd(4, "0").slice(0, 4);
    setMmrInput(cleanMmr);
    localStorage.setItem(STORAGE_KEY_MMR, cleanMmr);

    setLoading(true);
    setError(null);
    try {
      const nid = nationIdInput.trim() ? parseInt(nationIdInput.trim(), 10) : undefined;
      if (nationIdInput.trim()) {
        localStorage.setItem(STORAGE_KEY_NATION, nationIdInput.trim());
      } else {
        localStorage.removeItem(STORAGE_KEY_NATION);
      }
      const fetched = await fetchPnWBundle(key, nid && !Number.isNaN(nid) ? nid : undefined);
      setBundle(fetched);
      setSelectedTierId(tierIdForCities(Number(fetched.nation.num_cities || 1)));
      if (!nationIdInput.trim()) {
        const detected = String(fetched.nation.id);
        setNationIdInput(detected);
        localStorage.setItem(STORAGE_KEY_NATION, detected);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch data from PnW API.");
    } finally {
      setLoading(false);
    }
  };

  // Auto-load on startup if API key is already saved in browser localStorage
  useEffect(() => {
    if (apiKey.trim()) {
      handleFetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-run optimization instantaneously whenever MMR, Tax, Price Basis, or Convenience Join changes!
  const data: OptimizationOutput | null = useMemo(() => {
    if (!bundle) return null;
    return runClientOptimization(bundle, {
      mmrStr: mmrInput,
      taxPct: Math.max(0, Math.min(100, parseFloat(taxInput) || 0)),
      priceMode,
      joinConvenience,
      skipLowInfra,
      wartimeMode,
    });
  }, [bundle, mmrInput, taxInput, priceMode, joinConvenience, skipLowInfra, wartimeMode]);

  const tierCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!allianceNations) return counts;
    counts.ALL = allianceNations.length;
    for (const n of allianceNations) {
      const tid = tierIdForCities(Number(n.num_cities || 0));
      counts[tid] = (counts[tid] || 0) + 1;
    }
    return counts;
  }, [allianceNations]);

  const filteredTierNations = useMemo(() => {
    if (!allianceNations) return null;
    if (selectedTierId === "ALL") return allianceNations;
    const tier = CITY_TIERS.find((t) => t.id === selectedTierId);
    if (!tier) return allianceNations;
    return allianceNations.filter((n) => {
      const c = Number(n.num_cities || 0);
      return c >= tier.min && (tier.max === null || c <= tier.max);
    });
  }, [allianceNations, selectedTierId]);

  const tierAudit: TierAuditOutput | null = useMemo(() => {
    if (!filteredTierNations || !bundle) return null;
    return runTierAudit(filteredTierNations, bundle, {
      priceMode,
      taxPct: Math.max(0, Math.min(100, parseFloat(taxInput) || 0)),
      skipLowInfra,
    });
  }, [filteredTierNations, bundle, priceMode, taxInput, skipLowInfra]);

  const sortedTierRows: TierAuditRow[] = useMemo(() => {
    if (!tierAudit) return [];
    return [...tierAudit.rows].sort((a, b) => {
      if (tierSortKey === "leaderName") {
        return tierSortAsc
          ? a.leaderName.localeCompare(b.leaderName)
          : b.leaderName.localeCompare(a.leaderName);
      }
      const av = a[tierSortKey] ?? -1;
      const bv = b[tierSortKey] ?? -1;
      const diff = av - bv;
      return tierSortAsc ? diff : -diff;
    });
  }, [tierAudit, tierSortKey, tierSortAsc]);

  const handleLoadAlliance = async () => {
    const key = apiKey.trim();
    const aaId = Number(bundle?.nation.alliance_id || 0);
    if (!key) {
      setTierError("Enter your API key first.");
      return;
    }
    if (!aaId) {
      setTierError("Load your nation first (or your nation is not in an alliance).");
      return;
    }
    setTierLoading(true);
    setTierError(null);
    setTierProgress({ loaded: 0, total: 0 });
    try {
      const all = await fetchAllAllianceNations(key, aaId, (partial, total) => {
        setAllianceNations(partial);
        setTierProgress({ loaded: partial.length, total });
      });
      setAllianceNations(all);
    } catch (err) {
      setTierError(err instanceof Error ? err.message : "Failed to load alliance members.");
    } finally {
      setTierLoading(false);
    }
  };

  const handleInspectNation = async (nid: number) => {
    setNationIdInput(String(nid));
    localStorage.setItem(STORAGE_KEY_NATION, String(nid));
    setActiveTab("optimizer");
    // Instant 0ms load if already cached in allianceNations!
    const cached = allianceNations?.find((n) => Number(n.id) === nid);
    if (cached && bundle) {
      setBundle({ ...bundle, nation: cached });
      return;
    }
    const key = apiKey.trim();
    if (!key) return;
    setLoading(true);
    setError(null);
    try {
      const fetched = await fetchPnWBundle(key, nid);
      setBundle(fetched);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load nation.");
    } finally {
      setLoading(false);
    }
  };

  const toggleTierSort = (
    key:
      | "efficiencyPct"
      | "dailyLoss"
      | "currentDailyNet"
      | "numCities"
      | "avgInfra"
      | "leaderName"
      | "mrTotal"
      | "unitFillPct"
  ) => {
    if (tierSortKey === key) {
      setTierSortAsc(!tierSortAsc);
    } else {
      setTierSortKey(key);
      setTierSortAsc(key === "efficiencyPct" || key === "leaderName");
    }
  };

  const copyText = (key: string | number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const copyAndOpenCityImport = (key: string | number, text: string, cityId: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 2000);
    window.open(
      `https://politicsandwar.com/city/improvements/import/id=${cityId}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const copyAndOpenBulkImport = (key: string | number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 2000);
    window.open(
      "https://politicsandwar.com/city/improvements/bulk-import/",
      "_blank",
      "noopener,noreferrer"
    );
  };

  const clearSavedKey = () => {
    localStorage.removeItem(STORAGE_KEY_API);
    setApiKey("");
    setBundle(null);
  };

  return (
    <div className="min-h-screen px-2 py-3 sm:px-4">
      <div className="mx-auto max-w-[1160px] space-y-3">
        {/* Classic Masthead */}
        <header className="old-panel">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1e2d3d] px-3 py-2 text-[#f5f3ea] border-b-2 border-[#0e1720]">
            <div>
              <div className="font-serif-title text-xl font-bold tracking-wide">
                ORBIS CITY OPTIMIZER
              </div>
              <div className="font-mono-data text-[11px] text-[#c8d4e0]">
                Politics &amp; War city builds, bulk import &amp; alliance tier audit
              </div>
            </div>
            <div className="text-right font-mono-data text-[11px] text-[#d6e0ea]">
              <div>
                ORBIS DATE:{" "}
                <strong className="text-white">
                  {bundle?.gameDate ? bundle.gameDate.slice(0, 10) : "---"}
                </strong>
              </div>
              <div>
                PRICES:{" "}
                <strong className="text-[#ffe28a]">
                  {priceMode === "avg90"
                    ? `${bundle?.priceDaysCount ?? 90}-DAY AVG`
                    : `TODAY (${bundle?.latestPriceDate || "---"})`}
                </strong>
              </div>
            </div>
          </div>

          {/* Classic Mode Navigation Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#e8e4d6] px-3 py-1.5 border-b border-[#9c9888]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("optimizer")}
                className={`old-btn ${activeTab === "optimizer" ? "old-btn-active" : ""}`}
              >
                [1] CITY OPTIMIZER
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("tier");
                  if (!allianceNations && bundle && !tierLoading) {
                    handleLoadAlliance();
                  }
                }}
                className={`old-btn ${activeTab === "tier" ? "old-btn-active" : ""}`}
              >
                [2] ALLIANCE TIER AUDIT
                {bundle?.nation.alliance?.acronym ? ` (${bundle.nation.alliance.acronym})` : ""}
              </button>
            </div>
            {bundle && (
              <div className="font-mono-data text-[10px] text-[#525046]">
                ACTIVE NATION: <strong>{bundle.nation.nation_name}</strong> ({bundle.nation.num_cities}c)
                {bundle.nation.alliance?.name ? ` · ${bundle.nation.alliance.name}` : ""}
              </div>
            )}
          </div>

          {/* Controls Form */}
          <form onSubmit={handleFetch} className="space-y-2.5 bg-[#efece0] p-3">
            <div className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-[#33322c]">
                Nation ID (blank = yours)
                <input
                  type="text"
                  value={nationIdInput}
                  onChange={(e) => setNationIdInput(e.target.value)}
                  placeholder="Auto-detect"
                  className="old-input w-28 font-mono-data"
                />
              </label>
              <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-[#33322c]">
                <span>
                  P&amp;W API Key ·{" "}
                  <a
                    href="https://politicsandwar.com/account/#7"
                    target="_blank"
                    rel="noreferrer"
                    className="normal-case"
                  >
                    Get blank key ↗
                  </a>
                </span>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => {
                    const val = e.target.value;
                    setApiKey(val);
                    if (!sessionOnlyKey) {
                      localStorage.setItem(STORAGE_KEY_API, val.trim());
                    }
                  }}
                  placeholder="Paste blank read-only API key..."
                  className="old-input w-64 font-mono-data"
                />
              </label>
              <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-[#33322c]">
                Alliance MMR (B-F-H-D)
                <input
                  type="text"
                  maxLength={4}
                  value={mmrInput}
                  onChange={(e) => {
                    setMmrInput(e.target.value);
                    if (e.target.value.replace(/\D/g, "").length === 4) {
                      localStorage.setItem(STORAGE_KEY_MMR, e.target.value.replace(/\D/g, ""));
                    }
                  }}
                  className="old-input w-24 font-mono-data"
                />
              </label>
              <label className="flex flex-col gap-1 text-[10px] font-bold uppercase text-[#33322c]">
                Tax %
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={taxInput}
                  onChange={(e) => setTaxInput(e.target.value)}
                  className="old-input w-16 font-mono-data"
                />
              </label>
              <button type="submit" disabled={loading} className="old-btn old-btn-active">
                {loading ? "FETCHING..." : bundle ? "REFRESH FROM P&W" : "LOAD & OPTIMIZE"}
              </button>
              {apiKey && (
                <button type="button" onClick={clearSavedKey} className="old-btn">
                  CLEAR KEY
                </button>
              )}
              <label className="flex cursor-pointer items-center gap-1.5 pb-1 font-mono-data text-[10px] text-[#3b3a33]">
                <input
                  type="checkbox"
                  checked={sessionOnlyKey}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSessionOnlyKey(checked);
                    if (checked) {
                      localStorage.removeItem(STORAGE_KEY_API);
                    } else if (apiKey.trim()) {
                      localStorage.setItem(STORAGE_KEY_API, apiKey.trim());
                    }
                  }}
                />
                Don&apos;t save key (session only)
              </label>
            </div>

            {/* Compact Key Safety Info */}
            <details className="border-t border-[#c7c3b2] pt-1.5 font-mono-data text-[10px] text-[#45433b]">
              <summary className="cursor-pointer font-bold text-[#1e2d3d]">
                Key Safety &amp; Verification (click to inspect)
              </summary>
              <div className="mt-1 space-y-0.5 pl-3">
                <div>
                  1. Create a <strong>blank API key with zero extra permissions</strong> at{" "}
                  <a
                    href="https://politicsandwar.com/account/#7"
                    target="_blank"
                    rel="noreferrer"
                  >
                    politicsandwar.com/account/#7 ↗
                  </a>{" "}
                  (you can delete or regenerate it anytime).
                </div>
                <div>
                  2. This page sets a strict browser <code>Content-Security-Policy</code> (
                  <code>connect-src https://api.politicsandwar.com</code>) — your browser physically
                  blocks network requests to any other domain.
                </div>
                <div>
                  3. Verify in <strong>F12 → Network</strong> that only{" "}
                  <code>api.politicsandwar.com/graphql</code> is contacted, or read the full API
                  code in{" "}
                  <a
                    href="https://github.com/snahmeter/abel_to_city_optimize/blob/main/src/pnwApi.ts"
                    target="_blank"
                    rel="noreferrer"
                  >
                    src/pnwApi.ts ↗
                  </a>
                  .
                </div>
              </div>
            </details>

            {/* Instant Switches Bar: Price Basis + Join Convenience + MMR Presets */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#c7c3b2] pt-2">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-data text-[10px] font-bold uppercase text-[#33322c]">
                    RESOURCE PRICES:
                  </span>
                  <button
                    type="button"
                    onClick={() => setPriceMode("today")}
                    className={`old-btn ${priceMode === "today" ? "old-btn-active" : ""}`}
                  >
                    TODAY&apos;S PRICES
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriceMode("avg90")}
                    className={`old-btn ${priceMode === "avg90" ? "old-btn-active" : ""}`}
                  >
                    90-DAY AVERAGE
                  </button>
                </div>

                <label className="flex cursor-pointer items-center gap-1.5 font-mono-data text-[11px] font-bold text-[#1e2d3d]">
                  <input
                    type="checkbox"
                    checked={joinConvenience}
                    onChange={(e) => setJoinConvenience(e.target.checked)}
                  />
                  Join builds for convenience (&le; $10K/d)
                </label>

                <label className="flex cursor-pointer items-center gap-1.5 font-mono-data text-[11px] font-bold text-[#6e1414]">
                  <input
                    type="checkbox"
                    checked={skipLowInfra}
                    onChange={(e) => setSkipLowInfra(e.target.checked)}
                  />
                  Do not rebuild low infra cities
                </label>

                <label className="flex cursor-pointer items-center gap-1.5 font-mono-data text-[11px] font-bold text-[#9a4d00]">
                  <input
                    type="checkbox"
                    checked={wartimeMode}
                    onChange={(e) => setWartimeMode(e.target.checked)}
                  />
                  Wartime Build Mode (900 infra, 800 rad, 0% crime/disease)
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <span className="font-mono-data text-[10px] font-bold text-[#525046]">MMR:</span>
                {MMR_PRESETS.map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => {
                      setMmrInput(p.code);
                      localStorage.setItem(STORAGE_KEY_MMR, p.code);
                    }}
                    className={`old-btn ${mmrInput === p.code ? "old-btn-active" : ""}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </header>

        {error && (
          <div className="border-2 border-[#990000] bg-[#fceaea] px-3 py-2 font-mono-data text-xs font-bold text-[#7a0000]">
            ERROR: {error}
          </div>
        )}

        {!data && !loading && (
          <div className="old-panel p-6 text-center space-y-2">
            <div className="font-serif-title text-base font-bold text-[#1e2d3d]">
              Enter your Politics &amp; War API key above to analyze your cities.
            </div>
            <p className="font-mono-data text-[11px] text-[#525046]">
              Get an API key at{" "}
              <a
                href="https://politicsandwar.com/account/#7"
                target="_blank"
                rel="noreferrer"
                className="font-bold"
              >
                politicsandwar.com/account/#7 ↗
              </a>{" "}
              — you can create a <strong>new blank key with no extra privileges</strong> (this tool only reads public nation, city, and market data).
            </p>
            <p className="font-mono-data text-[10px] text-[#6e6b5e]">
              Your key stays strictly in your browser&apos;s localStorage and only talks directly to{" "}
              <strong>api.politicsandwar.com</strong>. Leave Nation ID blank to auto-detect your own nation.
            </p>
          </div>
        )}

        {data && activeTab === "tier" && (
          <div className="space-y-3">
            <div className="old-panel">
              <div className="old-panel-header flex flex-wrap items-center justify-between gap-2">
                <span>
                  ALLIANCE TIER AUDIT — {(bundle?.nation.alliance?.name || "YOUR ALLIANCE").toUpperCase()}
                </span>
                <span className="font-mono-data text-[10px] font-normal text-[#ffe28a]">
                  KEEPS EACH NATION&apos;S OWN MMR · EXCLUDES VM &amp; APPLICANTS · CLICK ANY NATION TO INSPECT
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#efece0] p-2.5">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="mr-1 font-mono-data text-[10px] font-bold uppercase text-[#33322c]">
                    CITY TIER:
                  </span>
                  {CITY_TIERS.map((t) => {
                    const cnt = tierCounts[t.id];
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTierId(t.id)}
                        className={`old-btn ${selectedTierId === t.id ? "old-btn-active" : ""}`}
                      >
                        {t.label}
                        {cnt !== undefined ? ` (${cnt})` : ""}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={tierLoading}
                  onClick={handleLoadAlliance}
                  className="old-btn old-btn-active"
                >
                  {tierLoading
                    ? `LOADING ${tierProgress.loaded}/${tierProgress.total || "?"}...`
                    : "REFRESH ALLIANCE"}
                </button>
              </div>
            </div>

            {tierError && (
              <div className="border-2 border-[#990000] bg-[#fceaea] px-3 py-2 font-mono-data text-xs font-bold text-[#7a0000]">
                ERROR: {tierError}
              </div>
            )}

            {tierLoading && (
              <div className="old-panel px-3 py-2 font-mono-data text-xs text-[#3b3a33] bg-[#f9f6ea]">
                STREAMING ALLIANCE MEMBERS IN PARALLEL: <strong>{tierProgress.loaded}</strong>
                {tierProgress.total > 0 ? ` / ${tierProgress.total}` : ""} active nations loaded —
                tier switching is instant once cached...
              </div>
            )}

            {tierAudit && (
              <>
                <div className="old-panel">
                  <div className="old-panel-header-olive flex flex-wrap items-center justify-between gap-2">
                    <span>
                      TIER {selectedTierId} SUMMARY ({tierAudit.nationsCount} ACTIVE MEMBERS)
                    </span>
                    <span className="font-mono-data text-[10px] font-normal">
                      APPROXIMATED IN {tierAudit.elapsedMs} MS · PRICES:{" "}
                      {priceMode === "avg90" ? "90D AVG" : "TODAY"}
                    </span>
                  </div>
                  <div className="p-2 overflow-x-auto">
                    <table className="old-table">
                      <thead>
                        <tr>
                          <th>Active Nations in Tier</th>
                          <th>Tier Avg Efficiency</th>
                          <th>Nations Below 90%</th>
                          <th>Total Tier Daily Leak</th>
                          <th>30-Day Tier Leak</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="text-center font-mono-data font-bold">
                          <td>{tierAudit.nationsCount}</td>
                          <td
                            className={
                              tierAudit.avgEfficiencyPct < 85
                                ? "text-[#990000]"
                                : tierAudit.avgEfficiencyPct < 94
                                ? "text-[#9a4d00]"
                                : "text-[#135e28]"
                            }
                          >
                            {tierAudit.avgEfficiencyPct}%
                          </td>
                          <td className={tierAudit.under90Count > 0 ? "text-[#990000]" : "text-[#135e28]"}>
                            {tierAudit.under90Count}
                          </td>
                          <td className="text-[#990000]">-{fmtMoney(tierAudit.totalDailyLoss)}/day</td>
                          <td className="text-[#990000]">
                            -{fmtMoney(tierAudit.totalDailyLoss * 30)}/mo
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="old-panel">
                  <div className="old-panel-header">
                    NATION BUILD EFFICIENCY LEDGER (SORTED WORST &rarr; BEST)
                  </div>
                  <div className="p-2 overflow-x-auto">
                    {sortedTierRows.length === 0 ? (
                      <div className="p-4 text-center font-mono-data text-xs text-[#525046]">
                        No active non-VM members found in tier {selectedTierId}.
                      </div>
                    ) : (
                      <table className="old-table">
                        <thead>
                          <tr>
                            <th
                              className="cursor-pointer text-left"
                              onClick={() => toggleTierSort("leaderName")}
                            >
                              Leader (Nation){" "}
                              {tierSortKey === "leaderName" ? (tierSortAsc ? "▲" : "▼") : ""}
                            </th>
                            <th
                              className="cursor-pointer text-right"
                              onClick={() => toggleTierSort("numCities")}
                            >
                              Cities {tierSortKey === "numCities" ? (tierSortAsc ? "▲" : "▼") : ""}
                            </th>
                            <th
                              className="cursor-pointer text-right"
                              onClick={() => toggleTierSort("avgInfra")}
                            >
                              Avg Infra {tierSortKey === "avgInfra" ? (tierSortAsc ? "▲" : "▼") : ""}
                            </th>
                            <th className="text-center">Avg MMR</th>
                            <th
                              className="cursor-pointer text-center"
                              title="Ground Cap, Ground Eff, Air Cap, Air Eff, Naval Cap, Naval Eff (click to sort by total levels)"
                              onClick={() => toggleTierSort("mrTotal")}
                            >
                              Mil. Research {tierSortKey === "mrTotal" ? (tierSortAsc ? "▲" : "▼") : ""}
                            </th>
                            <th
                              className="cursor-pointer text-right"
                              title="Average % of max unit capacity filled across powered military buildings"
                              onClick={() => toggleTierSort("unitFillPct")}
                            >
                              Units % {tierSortKey === "unitFillPct" ? (tierSortAsc ? "▲" : "▼") : ""}
                            </th>
                            <th
                              className="cursor-pointer text-right"
                              onClick={() => toggleTierSort("efficiencyPct")}
                            >
                              Efficiency {tierSortKey === "efficiencyPct" ? (tierSortAsc ? "▲" : "▼") : ""}
                            </th>
                            <th
                              className="cursor-pointer text-right"
                              onClick={() => toggleTierSort("currentDailyNet")}
                            >
                              Current Net {tierSortKey === "currentDailyNet" ? (tierSortAsc ? "▲" : "▼") : ""}
                            </th>
                            <th
                              className="cursor-pointer text-right"
                              onClick={() => toggleTierSort("dailyLoss")}
                            >
                              Est. Daily Leak {tierSortKey === "dailyLoss" ? (tierSortAsc ? "▲" : "▼") : ""}
                            </th>
                            <th className="text-left">Flags</th>
                            <th className="text-center">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sortedTierRows.map((r) => (
                            <tr
                              key={r.nationId}
                              onClick={() => handleInspectNation(r.nationId)}
                              className="cursor-pointer"
                            >
                              <td>
                                <span className="font-bold text-[#003388] underline">
                                  {r.leaderName}
                                </span>
                                <span className="ml-1.5 text-[11px] text-[#3b3a33]">
                                  ({r.nationName})
                                </span>
                                <span className="ml-1.5 font-mono-data text-[10px] text-[#525046]">
                                  [{r.continent}]
                                </span>
                              </td>
                              <td className="text-right font-mono-data font-bold">{r.numCities}</td>
                              <td className="text-right font-mono-data">
                                {r.avgInfra.toLocaleString()}
                              </td>
                              <td className="text-center font-mono-data">{r.avgMmr}</td>
                              <td
                                className="text-center font-mono-data text-[10px] whitespace-nowrap"
                                title={r.mrTooltip}
                              >
                                {r.mrDisplay}
                              </td>
                              <td
                                className={`text-right font-mono-data font-bold whitespace-nowrap ${
                                  r.unitFillPct === null
                                    ? "text-[#525046]"
                                    : r.unitFillPct < 50
                                    ? "text-[#990000]"
                                    : r.unitFillPct < 90
                                    ? "text-[#9a4d00]"
                                    : "text-[#135e28]"
                                }`}
                                title={r.unitFillTooltip}
                              >
                                {r.unitFillPct !== null ? `${r.unitFillPct.toFixed(1)}%` : "—"}
                              </td>
                              <td className="text-right font-mono-data font-bold">
                                <span
                                  className={`inline-block px-1.5 py-0.5 ${
                                    r.efficiencyPct < 80
                                      ? "bg-[#990000] text-white"
                                      : r.efficiencyPct < 92
                                      ? "bg-[#d98c2b] text-[#1a1a18]"
                                      : "bg-[#e7f5ea] text-[#135e28]"
                                  }`}
                                >
                                  {r.efficiencyPct.toFixed(1)}%
                                </span>
                              </td>
                              <td className="text-right font-mono-data">
                                {fmtMoney(r.currentDailyNet)}/d
                              </td>
                              <td
                                className={`text-right font-mono-data font-bold ${
                                  r.dailyLoss > 200000
                                    ? "text-[#990000]"
                                    : r.dailyLoss > 50000
                                    ? "text-[#9a4d00]"
                                    : "text-[#525046]"
                                }`}
                              >
                                {r.dailyLoss > 0 ? `-${fmtMoney(r.dailyLoss)}/d` : "$0"}
                              </td>
                              <td className="font-mono-data text-[10px] text-[#990000]">
                                {r.flags.length > 0 ? r.flags.join(" · ") : "—"}
                              </td>
                              <td className="text-center">
                                <button
                                  type="button"
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    handleInspectNation(r.nationId);
                                  }}
                                  className="old-btn whitespace-nowrap"
                                >
                                  INSPECT &rarr;
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {data && activeTab === "optimizer" && (
          <>
            {/* Summary Ledger */}
            <div className="old-panel">
              <div className="old-panel-header-olive flex flex-wrap items-center justify-between gap-2">
                <span>
                  ECONOMIC AUDIT — {data.nation.name.toUpperCase()} ({data.nation.numCities} CITIES ·{" "}
                  {data.nation.continent} · {data.nation.domesticPolicy || "NO POLICY"})
                </span>
                <span className="font-mono-data text-[10px] font-normal">
                  {data.params.wartimeMode ? "⚠ WARTIME BUILD (900 INFRA / 800 RAD / 0% CRIME & DISEASE) · " : ""}
                  LOCKED MMR: {data.params.mmr} · COMBINED RAD: {data.params.radVal} · PRICES:{" "}
                  {data.params.priceMode === "avg90" ? "90D AVG" : "TODAY"}
                </span>
              </div>
              <div className="p-2 overflow-x-auto space-y-2">
                <table className="old-table">
                  <thead>
                    <tr>
                      <th>Current Daily Net</th>
                      <th>Optimal Daily Net (MMR {data.params.mmr})</th>
                      <th>Daily Gain Available</th>
                      <th>30-Day Gain</th>
                      <th>Cities w/ Upgrades (&gt;$5K/d)</th>
                      <th>Unpowered Cities</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="text-center font-mono-data font-bold">
                      <td>{fmtMoney(data.summary.currentDailyNet)}/day</td>
                      <td className="text-[#135e28] text-sm">
                        {fmtMoney(data.summary.optimalDailyNet)}/day
                      </td>
                      <td
                        className={
                          data.summary.dailyGain > 0
                            ? "bg-[#e7f5ea] text-[#135e28] text-sm"
                            : "text-[#525046]"
                        }
                      >
                        {data.summary.dailyGain >= 0 ? "+" : ""}
                        {fmtMoney(data.summary.dailyGain)}/day
                      </td>
                      <td className="text-[#135e28]">
                        {data.summary.monthlyGain >= 0 ? "+" : ""}
                        {fmtMoney(data.summary.monthlyGain)}/mo
                      </td>
                      <td>
                        {data.summary.citiesNeedingChanges} / {data.cities.length}
                      </td>
                      <td
                        className={
                          data.summary.unpoweredCities > 0
                            ? "bg-[#fceaea] text-[#990000]"
                            : "text-[#135e28]"
                        }
                      >
                        {data.summary.unpoweredCities}
                      </td>
                    </tr>
                  </tbody>
                </table>
                <table className="old-table">
                  <thead>
                    <tr>
                      <th title="Net cost of buying new improvements minus demolition refunds (50% cash, 75% Steel/Aluminum)">
                        Net Build Switch Cost
                      </th>
                      <th>Net Cash</th>
                      <th>Net Steel</th>
                      <th>Net Aluminum</th>
                      <th title="Days of daily gain needed to pay back the switch cost">
                        Switch ROI (Payback)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="text-center font-mono-data font-bold">
                      <td
                        className={
                          data.summary.switchCost <= 0 ? "text-[#135e28]" : "text-[#1a1a18]"
                        }
                      >
                        {data.summary.switchCost < 0
                          ? `-${fmtMoney(Math.abs(data.summary.switchCost))} (Refund)`
                          : fmtMoney(data.summary.switchCost)}
                      </td>
                      <td className="text-[#3b3a33]">
                        {data.summary.switchCash < 0
                          ? `-${fmtMoney(Math.abs(data.summary.switchCash))}`
                          : fmtMoney(data.summary.switchCash)}
                      </td>
                      <td className="text-[#3b3a33]">
                        {data.summary.switchSteel > 0
                          ? `+${data.summary.switchSteel.toLocaleString()}`
                          : data.summary.switchSteel.toLocaleString()}
                      </td>
                      <td className="text-[#3b3a33]">
                        {data.summary.switchAlu > 0
                          ? `+${data.summary.switchAlu.toLocaleString()}`
                          : data.summary.switchAlu.toLocaleString()}
                      </td>
                      <td
                        className={
                          data.summary.switchPaybackDays === null
                            ? "text-[#525046]"
                            : data.summary.switchPaybackDays <= 7
                            ? "bg-[#e7f5ea] text-[#135e28]"
                            : data.summary.switchPaybackDays <= 30
                            ? "bg-[#fef4db] text-[#9a4d00]"
                            : "bg-[#fceaea] text-[#990000]"
                        }
                      >
                        {data.summary.switchPaybackDays === null
                          ? "—"
                          : data.summary.switchPaybackDays === 0
                          ? "Instant (Refund)"
                          : `${data.summary.switchPaybackDays} days`}
                      </td>
                    </tr>
                  </tbody>
                </table>
                {data.summary.joinedNotes.length > 0 && (
                  <div className="border border-[#9c9888] bg-[#f9f6ea] px-2.5 py-1.5 font-mono-data text-[10px] text-[#3b3a33]">
                    <strong>CONVENIENCE JOIN APPLIED:</strong>{" "}
                    {data.summary.joinedNotes.join(" · ")}
                  </div>
                )}
              </div>
            </div>

            {/* Bulk Import Playbook (Strictly Increasing Infra Sizes; Max 1 Bulk per Infra Size; Skipped Last) */}
            <div className="old-panel">
              <div className="old-panel-header flex flex-wrap items-center justify-between gap-2">
                <span>
                  BULK IMPORT PLAYBOOK (
                  {data.playbook.filter((g) => g.isBulk).length} BULK STEP
                  {data.playbook.filter((g) => g.isBulk).length === 1 ? "" : "S"} ·{" "}
                  {data.playbook.filter((g) => !g.isBulk && !g.isSkipped).length} SINGLE ·{" "}
                  {data.playbook.filter((g) => g.isSkipped).length} SKIPPED LOW-INFRA)
                </span>
                <span className="font-mono-data text-[10px] font-normal text-[#ffe28a]">
                  APPLY BULK STEPS TOP &rarr; BOTTOM (SMALLEST INFRA TO LARGEST), THEN SINGLES INDIVIDUALLY
                </span>
              </div>
              <div className="p-2 overflow-x-auto">
                <table className="old-table">
                  <thead>
                    <tr>
                      <th className="text-left">Order</th>
                      <th className="text-right">Infra / Slots</th>
                      <th className="text-right">Cities</th>
                      <th className="text-left">Build Summary &amp; Cities</th>
                      <th className="text-right">Group Gain</th>
                      <th className="text-left">P&amp;W Import JSON</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.playbook.map((g, idx) => {
                      const key = `pb-${idx}`;
                      const names = g.cities.map((c) => c.name);
                      const preview =
                        names.length <= 4
                          ? names.join(", ")
                          : `${names.slice(0, 4).join(", ")} +${names.length - 4} more`;
                      return (
                        <tr
                          key={key}
                          className={
                            g.isSkipped
                              ? "!bg-[#fdf2f2]"
                              : !g.isBulk
                              ? "!bg-[#f9f6ea]"
                              : ""
                          }
                        >
                          <td className="font-mono-data font-bold whitespace-nowrap">
                            {g.isBulk ? (
                              <span className="bg-[#1e2d3d] px-1.5 py-0.5 text-[10px] text-white">
                                BULK #{g.step}
                              </span>
                            ) : g.isSkipped ? (
                              <span className="bg-[#990000] px-1.5 py-0.5 text-[10px] text-white">
                                SKIPPED
                              </span>
                            ) : (
                              <span className="bg-[#7c786a] px-1.5 py-0.5 text-[10px] text-white">
                                SINGLE
                              </span>
                            )}
                          </td>
                          <td className="text-right font-mono-data whitespace-nowrap font-bold">
                            {g.infra.toLocaleString()} ({g.slots}s)
                          </td>
                          <td className="text-right font-mono-data font-bold">
                            {g.cities.length}
                          </td>
                          <td className="max-w-md">
                            <div className="font-mono-data text-[10px] font-bold text-[#1a1a18]">
                              {formatShortBuild(g.sampleBuild)}
                            </div>
                            <div className="text-[10px] text-[#525046]" title={names.join(", ")}>
                              {preview}
                              {g.note ? ` — ${g.note}` : ""}
                            </div>
                            {g.bulkOverwriteWarning && (
                              <div className="mt-1 border border-[#990000] bg-[#fceaea] px-1.5 py-0.5 font-mono-data text-[10px] font-bold text-[#990000]">
                                ⚠ {g.bulkOverwriteWarning}
                              </div>
                            )}
                          </td>
                          <td
                            className={`text-right font-mono-data font-bold whitespace-nowrap ${
                              g.totalGain > 0 ? "text-[#135e28]" : "text-[#525046]"
                            }`}
                          >
                            {g.isSkipped
                              ? "$0/d"
                              : `${g.totalGain >= 0 ? "+" : ""}${fmtMoney(g.totalGain)}/d`}
                          </td>
                          <td className="min-w-[260px]">
                            {g.isSkipped ? (
                              <span className="font-mono-data text-[10px] text-[#7a0000]">
                                Do not rebuild — keep existing buildings
                              </span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  readOnly
                                  value={g.json}
                                  onClick={(ev) => (ev.target as HTMLInputElement).select()}
                                  className="old-input w-full font-mono-data text-[10px]"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    g.isBulk
                                      ? copyAndOpenBulkImport(key, g.json)
                                      : g.cities.length === 1
                                      ? copyAndOpenCityImport(key, g.json, g.cities[0].id)
                                      : copyText(key, g.json)
                                  }
                                  className="old-btn whitespace-nowrap"
                                  title={
                                    g.isBulk
                                      ? "Copy JSON & open Politics & War Bulk Import page"
                                      : g.cities.length === 1
                                      ? "Copy JSON & open this city's Import page on Politics & War"
                                      : "Copy JSON to clipboard"
                                  }
                                >
                                  {copiedId === key
                                    ? "COPIED ✓"
                                    : g.isBulk
                                    ? "COPY & BULK ↗"
                                    : g.cities.length === 1
                                    ? "COPY & OPEN ↗"
                                    : "COPY"}
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Continent Comparison + Project ROI */}
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
              <div className="old-panel lg:col-span-5">
                <div className="old-panel-header flex flex-wrap items-center justify-between gap-1">
                  <span>
                    CONTINENT COMPARISON ({data.params.priceMode === "avg90" ? "90D AVG" : "TODAY"}
                    {data.params.wartimeMode ? " · WAR" : ""})
                  </span>
                </div>
                <div className="p-2 overflow-x-auto">
                  <table className="old-table">
                    <thead>
                      <tr>
                        <th className="text-left">Continent</th>
                        <th className="text-left">Raws</th>
                        <th className="text-right">Rad</th>
                        <th className="text-right">Optimal/d</th>
                        <th className="text-right">Diff/d</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.continentComparison.map((ct) => (
                        <tr key={ct.code} className={ct.isCurrent ? "!bg-[#d7e5f2]" : ""}>
                          <td className="font-bold whitespace-nowrap">
                            {ct.name}
                            {ct.isCurrent && (
                              <span className="ml-1 bg-[#1e2d3d] px-1 py-0.5 font-mono-data text-[8px] text-white">
                                NOW
                              </span>
                            )}
                          </td>
                          <td className="font-mono-data text-[10px]">
                            {ct.rawItems.map((ri, idx) => (
                              <span key={ri.label}>
                                {idx > 0 ? ", " : ""}
                                <span
                                  title={`${ri.label}: ~${fmtMoney(ri.netPerSlot)}/slot (pollution-adjusted)`}
                                  className={
                                    ri.status === "better"
                                      ? "font-bold text-[#135e28]"
                                      : ri.status === "worse"
                                      ? "text-[#990000]"
                                      : "text-[#3b3a33]"
                                  }
                                >
                                  {ri.label}
                                </span>
                              </span>
                            ))}
                          </td>
                          <td className="text-right font-mono-data text-[10px]">
                            {ct.combinedRad}
                          </td>
                          <td className="text-right font-mono-data font-bold whitespace-nowrap">
                            {fmtMoney(ct.optimalDailyNet)}
                          </td>
                          <td
                            className={`text-right font-mono-data font-bold whitespace-nowrap ${
                              ct.isCurrent
                                ? "text-[#525046]"
                                : ct.dailyDiffVsCurrent > 0
                                ? "text-[#135e28]"
                                : "text-[#990000]"
                            }`}
                          >
                            {ct.isCurrent
                              ? "—"
                              : `${ct.dailyDiffVsCurrent >= 0 ? "+" : ""}${fmtMoney(
                                  ct.dailyDiffVsCurrent
                                )}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="mt-1.5 font-mono-data text-[9px] text-[#525046]">
                    Raws vs. current best:{" "}
                    <span className="font-bold text-[#135e28]">green = better</span> ·{" "}
                    <span className="text-[#990000]">red = worse</span> · neutral = same raw
                  </div>
                </div>
              </div>

              <div className="old-panel lg:col-span-7">
                <div className="old-panel-header">
                  PROJECT &amp; EXPANSION ROI
                </div>
                <div className="p-2 overflow-x-auto max-h-80 overflow-y-auto">
                  <table className="old-table">
                    <thead>
                      <tr>
                        <th className="text-left">Option</th>
                        <th className="text-right">Cost</th>
                        <th className="text-right">Daily Gain</th>
                        <th className="text-right">Payback</th>
                        <th className="text-left">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recommendations.slice(0, 20).map((r) => (
                        <tr key={r.key} className={!r.eligible ? "opacity-60" : ""}>
                          <td className="font-bold">
                            {r.category === "EXPANSION" && (
                              <span className="mr-1 bg-[#1e2d3d] px-1 py-0.5 font-mono-data text-[9px] text-white">
                                CITY
                              </span>
                            )}
                            {r.category === "INFRA" && (
                              <span className="mr-1 bg-[#2c3e2f] px-1 py-0.5 font-mono-data text-[9px] text-white">
                                INFRA
                              </span>
                            )}
                            {r.category === "LAND" && (
                              <span className="mr-1 bg-[#7a5a1c] px-1 py-0.5 font-mono-data text-[9px] text-white">
                                LAND
                              </span>
                            )}
                            {r.category === "RESEARCH" && (
                              <span className="mr-1 bg-[#5a2d5a] px-1 py-0.5 font-mono-data text-[9px] text-white">
                                MR
                              </span>
                            )}
                            {r.name}
                            {!r.eligible && (
                              <span className="ml-1 font-mono-data text-[9px] text-[#990000]">
                                [LOCKED]
                              </span>
                            )}
                          </td>
                          <td className="text-right font-mono-data">{fmtMoney(r.cost)}</td>
                          <td className="text-right font-mono-data text-[#135e28] font-bold">
                            {r.dailyGain > 0
                              ? `${r.isPotentialGain ? "~" : "+"}${fmtMoney(r.dailyGain)}/d`
                              : "—"}
                          </td>
                          <td className="text-right font-mono-data font-bold">
                            {r.paybackDays !== null ? `${r.paybackDays}d` : "—"}
                          </td>
                          <td className="text-[10px] text-[#3b3a33]">{r.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* City-by-City Full Ledger */}
            <div className="old-panel">
              <div className="old-panel-header flex flex-wrap items-center justify-between gap-2">
                <span>CITY-BY-CITY LEDGER ({data.cities.length} CITIES)</span>
                <span className="font-mono-data text-[10px] font-normal text-[#d6e0ea]">
                  CLICK ANY ROW TO INSPECT FULL BLUEPRINT
                </span>
              </div>
              <div className="p-2 overflow-x-auto">
                <table className="old-table">
                  <thead>
                    <tr>
                      <th className="text-left">City</th>
                      <th className="text-right">Infra / Land</th>
                      <th className="text-right">Comm</th>
                      <th className="text-right">Poll</th>
                      <th className="text-right">Current Net</th>
                      <th className="text-right">Optimal Net</th>
                      <th className="text-right">Daily Gain</th>
                      <th className="text-left">Recommended Changes</th>
                      <th className="text-center">JSON</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.cities.map((c) => {
                      const isOpen = expandedCityId === c.id;
                      return (
                        <Fragment key={c.id}>
                          <tr
                            onClick={() => setExpandedCityId(isOpen ? null : c.id)}
                            className="cursor-pointer"
                          >
                            <td className="font-bold text-[#003388] underline">
                              {isOpen ? "▼ " : "▶ "}
                              {c.name}
                            </td>
                            <td className="text-right font-mono-data">
                              {c.infrastructure.toLocaleString()} / {c.land.toLocaleString()}
                            </td>
                            <td className="text-right font-mono-data">
                              {c.current.commerce}% &rarr; <strong>{c.optimal.commerce}%</strong>
                            </td>
                            <td className="text-right font-mono-data">
                              {c.current.pollution} &rarr; {c.optimal.pollution}
                            </td>
                            <td className="text-right font-mono-data">
                              {fmtMoney(c.current.netProfit)}
                            </td>
                            <td className="text-right font-mono-data font-bold text-[#135e28]">
                              {fmtMoney(c.optimal.netProfit)}
                            </td>
                            <td
                              className={`text-right font-mono-data font-bold ${
                                c.dailyGain > 5000
                                  ? "text-[#135e28]"
                                  : c.dailyGain < 0
                                  ? "text-[#990000]"
                                  : "text-[#525046]"
                              }`}
                            >
                              {c.dailyGain >= 0 ? "+" : ""}
                              {fmtMoney(c.dailyGain)}/d
                            </td>
                            <td className="font-mono-data text-[10px]">
                              {c.skippedLowInfra ? (
                                <span className="font-bold text-[#990000]">
                                  SKIPPED ({c.currentImpTotal} bldgs &gt; {c.slots} slots)
                                </span>
                              ) : c.changes.length === 0 ? (
                                <span className="font-bold text-[#135e28]">OPTIMAL ✓</span>
                              ) : (
                                c.changes.map((ch, idx) => (
                                  <span
                                    key={ch.key}
                                    className={
                                      ch.delta > 0 ? "text-[#135e28] font-bold" : "text-[#990000]"
                                    }
                                  >
                                    {idx > 0 ? ", " : ""}
                                    {ch.delta > 0 ? `+${ch.delta}` : ch.delta} {ch.label}
                                  </span>
                                ))
                              )}
                            </td>
                            <td className="text-center">
                              <button
                                type="button"
                                onClick={(ev) => {
                                  ev.stopPropagation();
                                  copyAndOpenCityImport(c.id, c.pnwJson, c.id);
                                }}
                                className="old-btn whitespace-nowrap"
                                title="Copy JSON to clipboard & open this city's Import page on Politics & War"
                              >
                                {copiedId === c.id ? "COPIED ✓" : "COPY & OPEN ↗"}
                              </button>
                            </td>
                          </tr>
                          {isOpen && (
                            <tr className="!bg-[#fbfaf5]">
                              <td colSpan={9} className="p-3">
                                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#c7c3b2] pb-2 font-mono-data text-[11px]">
                                  <span>
                                    <strong>{c.name}</strong> ({c.slots} slots) · Cash:{" "}
                                    <strong>{fmtMoney(c.optimal.grossCash)}</strong> · Res Net:{" "}
                                    <strong>{fmtMoney(c.optimal.resNet)}</strong> · Upkeep+Fuel:{" "}
                                    <strong>{fmtMoney(c.optimal.upkeep)}</strong> · Disease:{" "}
                                    <strong>{c.optimal.disease}%</strong>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(ev) => {
                                      ev.stopPropagation();
                                      copyText(c.id, c.pnwJson);
                                    }}
                                    className="old-btn"
                                  >
                                    {copiedId === c.id ? "COPIED ✓" : "COPY P&W JSON"}
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  readOnly
                                  value={c.pnwJson}
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    (ev.target as HTMLInputElement).select();
                                  }}
                                  className="old-input mb-2.5 w-full font-mono-data text-[10px]"
                                />
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                                  {BUILD_GROUPS.map((g) => {
                                    const active = g.keys.filter(
                                      ([k]) =>
                                        (c.optimalBuild[k] || 0) > 0 || (c.currentBuild[k] || 0) > 0
                                    );
                                    return (
                                      <div
                                        key={g.title}
                                        className="border border-[#c7c3b2] bg-[#f5f3ea] p-2"
                                      >
                                        <div className="mb-1 border-b border-[#c7c3b2] pb-0.5 text-[10px] font-bold uppercase text-[#1e2d3d]">
                                          {g.title}
                                        </div>
                                        {active.length === 0 ? (
                                          <div className="font-mono-data text-[10px] text-[#8a8675]">
                                            None
                                          </div>
                                        ) : (
                                          <div className="space-y-0.5 font-mono-data text-[11px]">
                                            {active.map(([k, lbl]) => {
                                              const cur = c.currentBuild[k] || 0;
                                              const opt = c.optimalBuild[k] || 0;
                                              return (
                                                <div key={k} className="flex justify-between">
                                                  <span>{lbl}</span>
                                                  <span>
                                                    {cur === opt ? (
                                                      <strong>{opt}</strong>
                                                    ) : (
                                                      <>
                                                        <span className="text-[#8a8675]">
                                                          {cur}&rarr;
                                                        </span>
                                                        <strong
                                                          className={
                                                            opt > cur
                                                              ? "text-[#135e28]"
                                                              : "text-[#990000]"
                                                          }
                                                        >
                                                          {opt}
                                                        </strong>
                                                      </>
                                                    )}
                                                  </span>
                                                </div>
                                              );
                                            })}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        <footer className="border-t border-[#9c9888] pt-2 pb-4 text-center font-mono-data text-[10px] text-[#5c5a4f]">
          Source:{" "}
          <a
            href="https://github.com/snahmeter/abel_to_city_optimize"
            target="_blank"
            rel="noreferrer"
          >
            github.com/snahmeter/abel_to_city_optimize
          </a>{" "}
          · API code:{" "}
          <a
            href="https://github.com/snahmeter/abel_to_city_optimize/blob/main/src/pnwApi.ts"
            target="_blank"
            rel="noreferrer"
          >
            src/pnwApi.ts
          </a>
        </footer>
      </div>
    </div>
  );
}
