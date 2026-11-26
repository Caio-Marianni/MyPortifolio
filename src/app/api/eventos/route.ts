import { NextResponse, type NextRequest } from "next/server";
import { reminderAuthorized } from "@/services/reminders";
import { readEvent, saveEvent } from "@/services/scoreboard";

/* Entrada do placar: o celular (MacroDroid) manda treino, passos e gasto pra cá. Pública como toda
   rota, então só segue com `Authorization: Bearer <EVENTS_TOKEN>`. */

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  const token = process.env.EVENTS_TOKEN;
  if (!token) return fail("EVENTS_TOKEN não definido — eventos desligados.", 503);
  /* a mesma comparação do tópico do ntfy: digest + timingSafeEqual */
  if (!reminderAuthorized(request.headers.get("authorization"), token)) return fail("Não autorizado.", 401);

  const body: unknown = await request.json().catch(() => null);
  const parsed = readEvent(body);
  if ("error" in parsed) return fail(parsed.error, 400);

  try {
    const id = await saveEvent(parsed.event);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    console.error("[eventos] falhou ao gravar:", error);
    return fail("Não consegui gravar o evento.", 500);
  }
}
