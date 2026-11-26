/* caminho relativo com extensão: o `npm run check` roda isto no node puro */
import { siteHref } from "./client-format.ts";

/* Monitor dos sites dos clientes: o cron da Cloudflare chama /api/monitor a cada 5 minutos, que
   abre cada site e guarda o estado no KV — não no Neon, que acordaria 288 vezes por dia e comeria
   a cota grátis de computação. O banco só é lido pra renovar a lista de sites (LIST_TTL).

   Fora do ar só depois de FAILS_TO_ALERT falhas seguidas: uma falha solta (deploy, rede) não
   acorda ninguém. Notifica na virada (caiu / voltou), não a cada checagem. */

export const FAILS_TO_ALERT = 2;
export const LIST_TTL_MS = 6 * 60 * 60 * 1000;
const TIMEOUT_MS = 10_000;

export interface SiteState {
  up: boolean;
  /** ISO: desde quando está assim */
  since: string;
  /** falhas seguidas; com o site no ar e 1 falha, ainda não é queda */
  fails: number;
  /** "HTTP 503", "sem resposta em 10s"… o motivo da última falha */
  detail?: string;
}

/** O que mora no KV, numa chave só. `state` é indexado pela URL (siteHref). */
export interface MonitorData {
  sites: string[];
  listedAt: string;
  state: Record<string, SiteState>;
}

export interface Probe {
  ok: boolean;
  detail: string;
}

export const emptyMonitor = (): MonitorData => ({ sites: [], listedAt: new Date(0).toISOString(), state: {} });

/** A chave do site no monitor: o mesmo endereço que a ficha abre. */
export const monitorKey = (site: string): string => siteHref(site.trim());

export const listIsStale = (data: MonitorData, now: Date): boolean => now.getTime() - Date.parse(data.listedAt) > LIST_TTL_MS;

/** Abre o site como um visitante. 2xx/3xx (seguindo o redirect) é no ar; o resto é falha. */
export async function probe(url: string): Promise<Probe> {
  try {
    const res = await fetch(url, { redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
    await res.body?.cancel();
    return { ok: res.ok, detail: `HTTP ${res.status}` };
  } catch (error) {
    const timeout = error instanceof Error && error.name === "TimeoutError";
    return { ok: false, detail: timeout ? `sem resposta em ${TIMEOUT_MS / 1000}s` : "não conectou" };
  }
}

/** O estado depois de uma checagem e, se virou, o aviso. */
export function nextState(prev: SiteState | undefined, result: Probe, now: string): { state: SiteState; alert: "down" | "up" | null } {
  if (result.ok) {
    if (prev && !prev.up) return { state: { up: true, since: now, fails: 0 }, alert: "up" };
    return { state: { up: true, since: prev?.since ?? now, fails: 0 }, alert: null };
  }
  const fails = (prev?.fails ?? 0) + 1;
  if (prev && !prev.up) return { state: { ...prev, fails, detail: result.detail }, alert: null };
  if (fails >= FAILS_TO_ALERT) return { state: { up: false, since: now, fails, detail: result.detail }, alert: "down" };
  /* primeira falha: segue "no ar" até confirmar */
  return { state: { up: true, since: prev?.since ?? now, fails, detail: result.detail }, alert: null };
}

/** Checa todos de uma vez. `changed` diz se vale gravar no KV (escrita no KV tem cota diária). */
export async function checkSites(
  data: MonitorData,
  now: string,
  check: (url: string) => Promise<Probe> = probe,
): Promise<{ data: MonitorData; changed: boolean; down: string[]; up: string[] }> {
  const results = await Promise.all(data.sites.map(async (url) => [url, await check(url)] as const));
  const state: Record<string, SiteState> = {};
  const down: string[] = [];
  const up: string[] = [];
  for (const [url, result] of results) {
    const next = nextState(data.state[url], result, now);
    state[url] = next.state;
    if (next.alert === "down") down.push(`${new URL(url).host} — ${result.detail}`);
    if (next.alert === "up") up.push(new URL(url).host);
  }
  /* site que saiu da lista leva o estado junto */
  const changed = JSON.stringify(state) !== JSON.stringify(data.state);
  return { data: { ...data, state }, changed, down, up };
}
