/* Checagem do placar sem rede e sem banco: o que /api/eventos aceita e como a semana é contada.
   `node scripts/check-scoreboard.ts` passa calado ou joga. */

import assert from "node:assert/strict";
import { readEvent, summarizeEvents, weekStart, type EventRow } from "../src/services/scoreboard.ts";

// a semana começa na segunda: segunda é ela mesma, domingo volta seis dias
assert.equal(weekStart("2026-11-23"), "2026-11-23");
assert.equal(weekStart("2026-11-29"), "2026-11-23");
assert.equal(weekStart("2026-11-25"), "2026-11-23");
assert.equal(weekStart("2026-03-01"), "2026-02-23");

// gasto em reais vira centavos, sem erro de ponto flutuante
assert.deepEqual(readEvent({ tipo: "gasto", valor: 45.9, descricao: " IFOOD " }), {
  event: { kind: "gasto", amount: 4590, label: "IFOOD", raw: null },
});
assert.deepEqual(readEvent({ tipo: "gasto", valor: 0.29 }), { event: { kind: "gasto", amount: 29, label: null, raw: null } });
// treino sem duração vale; com duração, em minutos
assert.deepEqual(readEvent({ tipo: "treino" }), { event: { kind: "treino", amount: null, label: null, raw: null } });
assert.deepEqual(readEvent({ tipo: "treino", valor: 52 }), { event: { kind: "treino", amount: 52, label: null, raw: null } });

// o que é recusado: tipo desconhecido, gasto zerado ou em texto, passos quebrados, corpo que não é objeto
for (const bad of [null, "gasto", {}, { tipo: "comida" }, { tipo: "gasto" }, { tipo: "gasto", valor: 0 }, { tipo: "gasto", valor: "45,90" }, { tipo: "passos", valor: 12.5 }, { tipo: "treino", valor: 0 }]) {
  assert.ok("error" in readEvent(bad), `devia recusar ${JSON.stringify(bad)}`);
}

// treino conta por dia; passos valem o maior total de cada dia; gasto soma
const rows: EventRow[] = [
  { kind: "gasto", amount: 1820, label: "UBER", day: "2026-11-25", time: "19:00" },
  { kind: "passos", amount: 8214, label: null, day: "2026-11-25", time: "18:30" },
  { kind: "treino", amount: 52, label: null, day: "2026-11-25", time: "18:10" },
  { kind: "treino", amount: null, label: null, day: "2026-11-25", time: "17:15" },
  { kind: "passos", amount: 3000, label: null, day: "2026-11-25", time: "12:00" },
  { kind: "gasto", amount: 4590, label: "IFOOD", day: "2026-11-24", time: "21:00" },
  { kind: "passos", amount: 6000, label: null, day: "2026-11-24", time: "23:50" },
  { kind: "treino", amount: 40, label: null, day: "2026-11-23", time: "07:00" },
];
const summary = summarizeEvents(rows);
assert.equal(summary.health.workouts, 2);
assert.equal(summary.health.steps, 14_214);
assert.equal(summary.money.spent, 6410);
assert.deepEqual(
  summary.health.items.map((item) => `${item.day} ${item.title}`),
  ["2026-11-25 Treino", "2026-11-25 Treino", "2026-11-25 8.214 passos", "2026-11-24 6.000 passos", "2026-11-23 Treino"],
);
assert.deepEqual(summarizeEvents([]), { health: { workouts: 0, steps: 0, items: [] }, money: { spent: 0, items: [] } });
