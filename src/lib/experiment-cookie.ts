/**
 * Shared anonymous experiment cookie.
 * `anystride_xv` may hold one `experiment.variant` token per experiment, joined by `~`.
 * Local storage stays a bare `control` or `treatment` under each experiment's own key.
 * Bare `control` / `treatment` is the original plan_start_cta value, kept so that experiment is not reassigned.
 */

export const EXPERIMENT_COOKIE = "anystride_xv";
export const EXPERIMENT_MAX_AGE = 15_552_000;
export const EXPERIMENT_VARIANTS = ["control", "treatment"] as const;
export type ExperimentVariant = (typeof EXPERIMENT_VARIANTS)[number];

const LEGACY_BARE_EXPERIMENT = "plan_start_cta";
const TOKEN = /^([a-z0-9_]+)\.(control|treatment)$/;

export interface ExperimentPersistence {
  getLocal: () => string | null;
  setLocal: (value: string) => void;
  getCookie: () => string | null;
  setCookie: (value: string) => void;
}

export function parseStoredVariant(value: string | null | undefined): ExperimentVariant | null {
  if (value === "control" || value === "treatment") return value;
  return null;
}

export function experimentTokens(raw: string | null | undefined) {
  const tokens = new Map<string, ExperimentVariant>();
  if (!raw) return tokens;
  for (const part of raw.split(/[\s,~]+/)) {
    const match = TOKEN.exec(part);
    if (!match) continue;
    tokens.set(match[1], match[2] as ExperimentVariant);
  }
  return tokens;
}

/** `legacyBare` accepts a cookie that is only `control` or `treatment` for plan_start_cta. */
export function readExperimentVariant(
  raw: string | null | undefined,
  experimentId: string,
  options?: { legacyBare?: boolean },
): ExperimentVariant | null {
  if (!raw) return null;
  if (options?.legacyBare && (raw === "control" || raw === "treatment")) return raw;
  return experimentTokens(raw).get(experimentId) ?? null;
}

/**
 * Writes this experiment's token and keeps every other valid token.
 * `barePlanFallback` copies a legacy bare cookie onto plan_start_cta before adding a different experiment.
 */
export function writeExperimentCookie(
  raw: string | null | undefined,
  experimentId: string,
  variant: ExperimentVariant,
  options?: { barePlanFallback?: boolean },
): string {
  const tokens = experimentTokens(raw);
  if (options?.barePlanFallback && (raw === "control" || raw === "treatment") && !tokens.has(LEGACY_BARE_EXPERIMENT)) {
    tokens.set(LEGACY_BARE_EXPERIMENT, raw);
  }
  tokens.set(experimentId, variant);
  return [...tokens.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([id, value]) => `${id}.${value}`)
    .join("~");
}

/** Uniform draw on [0, 1). Values outside that range stay on control. */
export function assignExperimentVariant(randomUnit: number): ExperimentVariant {
  if (!Number.isFinite(randomUnit) || randomUnit < 0 || randomUnit >= 1) return "control";
  return randomUnit < 0.5 ? "control" : "treatment";
}

export function randomUnitInterval() {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const values = new Uint32Array(1);
    crypto.getRandomValues(values);
    return values[0] / 4294967296;
  }
  return Math.random();
}

/**
 * Runs before paint. It writes only the anonymous variant for one experiment
 * and leaves any other experiment token in the shared cookie.
 */
export function experimentBootScript(options: {
  storageKey: string;
  experimentId: string;
  datasetKey: "planStart" | "homepageCta";
  path?: string;
  barePlanFallback?: boolean;
}) {
  const pathGuard = options.path ? `if(location.pathname!==${JSON.stringify(options.path)})return;` : "";
  const legacyRead = options.experimentId === LEGACY_BARE_EXPERIMENT
    ? `if(!found&&(raw==="control"||raw==="treatment"))found=raw;`
    : "";
  const bareWrite = options.barePlanFallback
    ? `if((raw==="control"||raw==="treatment")&&!seen["${LEGACY_BARE_EXPERIMENT}"])kept.push("${LEGACY_BARE_EXPERIMENT}."+raw);`
    : "";
  return `(function(){try{${pathGuard}var key=${JSON.stringify(options.storageKey)};var id=${JSON.stringify(options.experimentId)};var variant=null;try{variant=localStorage.getItem(key);}catch(e){variant=null;}var parts=document.cookie?document.cookie.split("; "):[];var raw="";for(var i=0;i<parts.length;i++){if(parts[i].indexOf(${JSON.stringify(`${EXPERIMENT_COOKIE}=`)})===0)raw=parts[i].slice(${EXPERIMENT_COOKIE.length + 1});}if(raw){try{raw=decodeURIComponent(raw);}catch(e){raw="";}}function tokensOf(value){var out=[];if(!value)return out;var bits=value.split(/[\\s,~]+/);for(var n=0;n<bits.length;n++){var bit=bits[n];var dot=bit.lastIndexOf(".");if(dot<=0)continue;var name=bit.slice(0,dot);var which=bit.slice(dot+1);if((which!=="control"&&which!=="treatment")||!/^[a-z0-9_]+$/.test(name))continue;out.push([name,which]);}return out;}if(variant!=="control"&&variant!=="treatment"){var found="";var parsed=tokensOf(raw);for(var p=0;p<parsed.length;p++){if(parsed[p][0]===id)found=parsed[p][1];}${legacyRead}variant=found;}if(variant!=="control"&&variant!=="treatment"){var unit=Math.random();try{var buf=new Uint32Array(1);crypto.getRandomValues(buf);unit=buf[0]/4294967296;}catch(e){}variant=unit<0.5?"control":"treatment";}try{localStorage.setItem(key,variant);}catch(e){}var kept=[];var seen={};var existing=tokensOf(raw);for(var k=0;k<existing.length;k++){if(existing[k][0]===id||seen[existing[k][0]])continue;seen[existing[k][0]]=1;kept.push(existing[k][0]+"."+existing[k][1]);}${bareWrite}kept.push(id+"."+variant);kept.sort();var secure=location.protocol==="https:"?"; Secure":"";document.cookie=${JSON.stringify(`${EXPERIMENT_COOKIE}=`)}+kept.join("~")+"; Path=/; Max-Age=${EXPERIMENT_MAX_AGE}; SameSite=Lax"+secure;document.documentElement.dataset.${options.datasetKey}=variant;}catch(e){}})();`;
}
