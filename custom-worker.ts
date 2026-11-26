/* O Worker da Cloudflare: o do OpenNext (o site inteiro) e, junto, os crons — o lembrete diário
   (/api/lembrete) e o monitor dos sites dos clientes a cada 5 minutos (/api/monitor). O cron não
   importa nada do app — chama a rota pelo próprio `fetch` do Worker, sem sair pra rede, e a rota
   faz o resto com as peças do Next. Os horários ficam em wrangler.jsonc (`triggers`).
   Os Durable Objects que o worker gerado exporta não são reexportados: o wrangler.jsonc não usa
   nenhum. */

// @ts-ignore -- gerado pelo `opennextjs-cloudflare build`; antes do primeiro build não existe
import handler from "./.open-next/worker.js";

type Env = { NTFY_TOPIC?: string };

const SITE = "https://www.caiomarianni.com.br";
/* a expressão do cron (igual à de wrangler.jsonc) → a rota que ela chama */
const ROUTES: Record<string, string> = { "0 12 * * *": "/api/lembrete", "*/5 * * * *": "/api/monitor" };

const worker = {
  fetch: handler.fetch,

  /** Sem NTFY_TOPIC os dois ficam desligados. A falha sobe pro log do Worker (observability). */
  async scheduled(controller: { cron: string }, env: Env, ctx: unknown) {
    if (!env.NTFY_TOPIC) return;
    const route = ROUTES[controller.cron];
    if (!route) throw new Error(`cron sem rota: "${controller.cron}" — confira ROUTES e wrangler.jsonc`);
    const request = new Request(SITE + route, { method: "POST", headers: { authorization: `Bearer ${env.NTFY_TOPIC}` } });
    const res: Response = await handler.fetch(request, env, ctx);
    if (!res.ok) throw new Error(`${route} respondeu ${res.status} — ${await res.text()}`);
  },
};

export default worker;
