import { NextResponse, type NextRequest } from "next/server";
import { checkSites } from "@/services/monitor";
import { loadMonitor, saveMonitor } from "@/services/monitor-store";
import { notify, reminderAuthorized } from "@/services/reminders";

/* Chamada a cada 5 minutos pelo cron da Cloudflare (custom-worker.ts). Trancada como /api/lembrete:
   só com o tópico do ntfy no Authorization. Avisa primeiro e grava depois — se o ntfy falhar, o
   estado não muda e a próxima checagem tenta avisar de novo. */

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  const topic = process.env.NTFY_TOPIC;
  if (!topic) return fail("NTFY_TOPIC não definido — monitor desligado.", 503);
  if (!reminderAuthorized(request.headers.get("authorization"), topic)) return fail("Não autorizado.", 401);

  try {
    const now = new Date();
    const loaded = await loadMonitor(now);
    const { data, changed, down, up } = await checkSites(loaded.data, now.toISOString());
    /* o domínio do site é público; nome do cliente e valores não saem pro ntfy */
    const email = process.env.ALERT_EMAIL || undefined;
    if (down.length > 0) await notify(topic, { title: "Site fora do ar", lines: down, priority: 5, email });
    if (up.length > 0) await notify(topic, { title: "Site de volta", lines: up, email });
    if (changed || loaded.refreshed) await saveMonitor(data);
    return NextResponse.json({ ok: true, sites: data.sites.length, down: down.length, up: up.length });
  } catch (error) {
    console.error("[monitor] falhou:", error);
    return fail("Não consegui checar os sites.", 500);
  }
}
