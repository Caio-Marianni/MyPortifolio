import { getCloudflareContext } from "@opennextjs/cloudflare";
import { db } from "@/services/db";
import { emptyMonitor, listIsStale, monitorKey, type MonitorData, type SiteState } from "@/services/monitor";

/* Onde o monitor guarda o estado: uma chave no KV (binding MONITOR_KV em wrangler.jsonc). Fora
   do Worker (`next dev`) não há KV — o painel só não mostra o status. */

const KEY = "monitor";

type Kv = { get(key: string, type: "json"): Promise<unknown>; put(key: string, value: string): Promise<void> };

const kv = (): Kv => (getCloudflareContext().env as unknown as { MONITOR_KV: Kv }).MONITOR_KV;

/** Sites monitorados: os marcados "Monitorar o site" na ficha do cliente. */
async function monitoredSites(): Promise<string[]> {
  const rows = (await db()`select site from clients where monitor and site is not null`) as { site: string }[];
  return [...new Set(rows.map((row) => monitorKey(row.site)))];
}

/** O estado guardado, com a lista de sites renovada do banco quando passou de LIST_TTL.
    `refreshed`: a lista mudou de data, e precisa ser gravada mesmo sem mudança de status. */
export async function loadMonitor(now: Date): Promise<{ data: MonitorData; refreshed: boolean }> {
  const data = ((await kv().get(KEY, "json")) as MonitorData | null) ?? emptyMonitor();
  if (!listIsStale(data, now)) return { data, refreshed: false };
  const sites = await monitoredSites();
  const state = Object.fromEntries(Object.entries(data.state).filter(([url]) => sites.includes(url)));
  return { data: { sites, listedAt: now.toISOString(), state }, refreshed: true };
}

/** Cliente salvo: a próxima checagem relê a lista do banco em vez de esperar LIST_TTL. Fora do
    Worker não há KV, e aí não há o que renovar. */
export async function refreshMonitorList(): Promise<void> {
  let store: Kv;
  try {
    store = kv();
  } catch {
    return;
  }
  const data = (await store.get(KEY, "json")) as MonitorData | null;
  if (data) await store.put(KEY, JSON.stringify({ ...data, listedAt: emptyMonitor().listedAt }));
}

export const saveMonitor = (data: MonitorData): Promise<void> => kv().put(KEY, JSON.stringify(data));

/** Pro painel: o estado por site, ou null fora do Worker / sem nenhuma checagem ainda. */
export async function siteStatuses(): Promise<Record<string, SiteState> | null> {
  try {
    const data = (await kv().get(KEY, "json")) as MonitorData | null;
    return data?.state ?? null;
  } catch {
    return null;
  }
}
