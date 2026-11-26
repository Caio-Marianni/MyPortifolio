/* Checagem do monitor dos sites sem rede e sem KV: quando vira queda, quando volta e quando grava.
   `node scripts/check-monitor.ts` passa calado ou joga. */

import assert from "node:assert/strict";
import { checkSites, emptyMonitor, listIsStale, monitorKey, nextState, type MonitorData, type Probe } from "../src/services/monitor.ts";

const ok: Probe = { ok: true, detail: "HTTP 200" };
const bad: Probe = { ok: false, detail: "HTTP 503" };
const T1 = "2026-11-23T12:00:00.000Z";
const T2 = "2026-11-23T12:05:00.000Z";
const T3 = "2026-11-23T12:10:00.000Z";

// primeira checagem no ar: sem aviso
assert.deepEqual(nextState(undefined, ok, T1), { state: { up: true, since: T1, fails: 0 }, alert: null });

// uma falha solta não é queda; a segunda seguida é, com o horário dela
const once = nextState({ up: true, since: T1, fails: 0 }, bad, T2);
assert.equal(once.alert, null);
assert.equal(once.state.up, true);
const twice = nextState(once.state, bad, T3);
assert.equal(twice.alert, "down");
assert.deepEqual(twice.state, { up: false, since: T3, fails: 2, detail: "HTTP 503" });

// continua fora: não avisa de novo nem muda o "desde"
const still = nextState(twice.state, { ok: false, detail: "não conectou" }, T3);
assert.equal(still.alert, null);
assert.equal(still.state.since, T3);
assert.equal(still.state.detail, "não conectou");

// voltou: avisa, e uma falha solta seguida de sucesso não avisa nada
assert.equal(nextState(twice.state, ok, T3).alert, "up");
assert.equal(nextState(once.state, ok, T3).alert, null);

// a chave é o endereço que a ficha abre
assert.equal(monitorKey(" loja.com.br "), "https://loja.com.br");
assert.equal(monitorKey("http://loja.com.br"), "http://loja.com.br");

// lista vazia é velha: a primeira rodada lê o banco
assert.ok(listIsStale(emptyMonitor(), new Date(T1)));
assert.ok(!listIsStale({ ...emptyMonitor(), listedAt: T1 }, new Date(T2)));

// checkSites: aviso com o domínio e o motivo; sem mudança, não grava
const data: MonitorData = {
  sites: ["https://a.com.br", "https://b.com.br"],
  listedAt: T1,
  state: { "https://a.com.br": { up: true, since: T1, fails: 1, detail: "HTTP 503" }, "https://b.com.br": { up: true, since: T1, fails: 0 } },
};
const run = await checkSites(data, T2, async (url) => (url.includes("a.") ? bad : ok));
assert.deepEqual(run.down, ["a.com.br — HTTP 503"]);
assert.deepEqual(run.up, []);
assert.ok(run.changed);
const calm = await checkSites({ ...data, state: { "https://b.com.br": { up: true, since: T1, fails: 0 } }, sites: ["https://b.com.br"] }, T2, async () => ok);
assert.ok(!calm.changed, "tudo igual: não gasta escrita no KV");
