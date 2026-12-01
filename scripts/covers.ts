/* Gera as capas dos projetos numa receita só, em vez de um mockup diferente por projeto:
   - capa (4:3): fundo liso na cor `brand`, a janela do desktop e o celular por cima, à direita.
     Sai em public/projects/cover/p<id>.webp.
   - tile (3:2): a logo do projeto centrada sobre a mesma cor, para as linhas pequenas do índice,
     onde um mockup vira mancha. Sai em public/projects/tile/p<id>.webp. Sem `logo`, não tem tile.
   - a página inteira no desktop, sem moldura, para a tela que rola nos destaques da home.
     Sai em public/projects/screen/p<id>-full.webp.
   As telas são capturadas do site no ar (`demo`) pelo Edge em modo headless — o caminho dele pode
   vir de EDGE_PATH. Só entram projetos com `brand` e `demo`.

   Rodar quando o site de um projeto mudar ou um projeto novo entrar: `npm run covers`, ou só alguns
   projetos pelo id: `npm run covers -- 2 7`. Depois
   apontar `cover` e `tile` do projeto em data/projects.ts para os arquivos gerados. */

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { fullScreen, projects, sideProjects, type Project } from "../src/data/projects.ts";

const PUBLIC = fileURLToPath(new URL("../public", import.meta.url));
const EDGE = process.env.EDGE_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

const CANVAS = { w: 1600, h: 1200 };
const TILE = { w: 480, h: 320 };
/* a janela do desktop: captura em 1440×900, desenhada com 1180 de largura e a barra do navegador */
const DESKTOP = { x: 120, y: 170, w: 1180, h: 738, bar: 34, r: 14 };
/* O celular: captura em 492×1065 a 2x, com a moldura preta em volta da tela. 492 e não 390 porque
   é a menor viewport que o Edge headless aceita — pedindo 390 ele desenha o site em 492 e a
   captura corta a direita. Ainda é layout mobile; a altura segue a proporção da tela (290×628). */
const PHONE = { x: 1166, y: 438, w: 290, h: 628, bezel: 12, r: 36 };

function capture(url: string, out: string, size: string, scale: number) {
  for (let attempt = 0; attempt < 2 && !existsSync(out); attempt++) {
    /* Um perfil novo por captura: com um perfil em uso — o Edge aberto, ou a instância da captura
       anterior ainda fechando — o comando é repassado a ela e sai sem gravar nada. */
    const profile = `${out}.profile${attempt}`;
    const args = ["--headless=new", `--user-data-dir=${profile}`, "--disable-gpu", "--hide-scrollbars", "--force-prefers-reduced-motion", "--virtual-time-budget=20000", `--force-device-scale-factor=${scale}`, `--window-size=${size}`, `--screenshot=${out}`, url];
    /* No Windows o msedge.exe é só o lançador: sai na hora e quem grava a captura é outro
       processo, segundos depois. Então espera o arquivo aparecer e parar de crescer, até 60 s. */
    spawnSync(EDGE, args, { timeout: 60_000, stdio: "ignore" });
    let bytes = -1;
    for (let waited = 0; waited < 60_000; waited += 500) {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
      if (!existsSync(out)) continue;
      const now = statSync(out).size;
      if (now > 0 && now === bytes) break;
      bytes = now;
    }
  }
  if (!existsSync(out)) throw new Error(`Não consegui capturar ${url} (${size}). Confira o EDGE_PATH e se o site está no ar.`);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A página inteira, para a rolagem no hover dos destaques. Não dá para só abrir uma janela alta:
    o hero de 100vh esticaria junto. Então abre o Edge numa viewport de 1440×900 pelo protocolo de
    depuração, desce tela por tela e emenda as capturas. Do segundo pedaço em diante esconde o que
    é fixo e pequeno (header, botão de WhatsApp), que senão se repetiria em cada emenda. */
async function captureFull(url: string, out: string) {
  const VIEW = { w: 1440, h: 900 };
  const MAX = 9000; /* landing muito longa: o fim rolaria rápido demais para alguém ver */
  const port = 9300 + Math.floor(Math.random() * 600);
  const profile = mkdtempSync(join(tmpdir(), "covers-full-"));
  const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "--force-prefers-reduced-motion", `--window-size=${VIEW.w},${VIEW.h}`, "about:blank"], { stdio: "ignore" });

  try {
    let socketUrl: string | undefined;
    for (let i = 0; i < 40 && !socketUrl; i++) {
      await sleep(500);
      try {
        const targets = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()) as { type: string; webSocketDebuggerUrl: string }[];
        socketUrl = targets.find((t) => t.type === "page")?.webSocketDebuggerUrl;
      } catch {
        /* o Edge ainda não abriu a porta: tenta de novo */
      }
    }
    if (!socketUrl) throw new Error(`O Edge não abriu a porta de depuração para capturar ${url}.`);

    const ws = new WebSocket(socketUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });
    let next = 0;
    const pending = new Map<number, (message: { result?: Record<string, unknown> }) => void>();
    ws.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data));
      pending.get(message.id)?.(message);
      pending.delete(message.id);
    });
    const send = (method: string, params = {}) =>
      new Promise<{ result?: Record<string, unknown> }>((resolve) => {
        const id = ++next;
        pending.set(id, resolve);
        ws.send(JSON.stringify({ id, method, params }));
      });
    const evaluate = async <T>(expression: string) =>
      ((await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.result as { value: T }).value;

    await send("Emulation.setDeviceMetricsOverride", { width: VIEW.w, height: VIEW.h, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url });
    await sleep(7000);
    /* desce até o fim e volta, para o lazy load e as entradas por rolagem dispararem antes */
    await evaluate(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 250)); } scrollTo(0, 0); await new Promise(r => setTimeout(r, 800)); })()`);
    const height = Math.min(await evaluate<number>("document.documentElement.scrollHeight"), MAX);
    if (height < VIEW.h) throw new Error(`${url} tem menos de uma tela de altura.`);

    const parts: { input: Buffer; top: number; left: number }[] = [];
    for (let y = 0; y < height; y += VIEW.h) {
      await evaluate(`scrollTo(0, ${y}); new Promise(r => setTimeout(r, 600))`);
      if (y > 0)
        await evaluate(
          `document.querySelectorAll('body *').forEach(el => { const p = getComputedStyle(el).position; if ((p === 'fixed' || p === 'sticky') && el.getBoundingClientRect().height < 200) el.style.visibility = 'hidden'; })`,
        );
      const top = Math.min(await evaluate<number>("scrollY"), height - VIEW.h);
      const shot = (await send("Page.captureScreenshot", { format: "png" })).result?.data as string;
      /* a captura pode vir noutra escala: normaliza para a viewport */
      parts.push({ input: await sharp(Buffer.from(shot, "base64")).resize(VIEW.w, VIEW.h, { fit: "cover", position: "top" }).png().toBuffer(), top, left: 0 });
    }
    ws.close();

    /* o sharp redimensiona antes de compor, então são dois passos */
    const page = await sharp({ create: { width: VIEW.w, height, channels: 3, background: "#ffffff" } }).composite(parts).png().toBuffer();
    await sharp(page).resize(1200).webp({ quality: 78 }).toFile(out);
  } finally {
    edge.kill();
  }
}

const roundMask =(w: number, h: number, r: number) => Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}"/></svg>`);

async function rounded(input: Buffer, w: number, h: number, r: number) {
  return sharp(input).resize(w, h).composite([{ input: roundMask(w, h, r), blend: "dest-in" }]).png().toBuffer();
}

/** sombra de verdade embaixo da peça: o mesmo retângulo arredondado, preto e desfocado */
async function shadow(w: number, h: number, r: number) {
  const pad = 60;
  const svg = `<svg width="${w + pad * 2}" height="${h + pad * 2}"><rect x="${pad}" y="${pad}" width="${w}" height="${h}" rx="${r}" fill="black" fill-opacity="0.45"/></svg>`;
  return { input: await sharp(Buffer.from(svg)).blur(28).png().toBuffer(), pad };
}

async function desktopWindow(shot: string) {
  const { w, h, bar, r } = DESKTOP;
  const dots = [0, 1, 2].map((i) => `<circle cx="${22 + i * 20}" cy="${bar / 2}" r="6" fill="#cfcfcf"/>`).join("");
  const frame = Buffer.from(`<svg width="${w}" height="${h + bar}"><rect width="${w}" height="${h + bar}" fill="#f4f4f4"/>${dots}</svg>`);
  const screen = await sharp(shot).resize(w, h).png().toBuffer();
  const window = await sharp(frame).composite([{ input: screen, top: bar, left: 0 }]).png().toBuffer();
  return rounded(window, w, h + bar, r);
}

async function phone(shot: string) {
  const { w, h, bezel, r } = PHONE;
  const body = Buffer.from(`<svg width="${w + bezel * 2}" height="${h + bezel * 2}"><rect width="${w + bezel * 2}" height="${h + bezel * 2}" rx="${r + bezel}" fill="#0d0d0d"/></svg>`);
  const screen = await rounded(await sharp(shot).resize(w, h, { position: "top" }).png().toBuffer(), w, h, r);
  return sharp(body).composite([{ input: screen, top: bezel, left: bezel }]).png().toBuffer();
}

async function cover(brand: string, desktopShot: string, phoneShot: string, out: string) {
  const d = DESKTOP;
  const p = PHONE;
  const dShadow = await shadow(d.w, d.h + d.bar, d.r);
  const pShadow = await shadow(p.w + p.bezel * 2, p.h + p.bezel * 2, p.r + p.bezel);

  await sharp({ create: { width: CANVAS.w, height: CANVAS.h, channels: 3, background: brand } })
    .composite([
      { input: dShadow.input, left: d.x - dShadow.pad, top: d.y - dShadow.pad + 24 },
      { input: await desktopWindow(desktopShot), left: d.x, top: d.y },
      { input: pShadow.input, left: p.x - pShadow.pad, top: p.y - pShadow.pad + 24 },
      { input: await phone(phoneShot), left: p.x, top: p.y },
    ])
    .webp({ quality: 82 })
    .toFile(out);
}

async function tile(brand: string, logo: string, out: string) {
  /* a logo cabe numa caixa de 62% × 46% do tile: a wordmark larga do USD e o símbolo quadrado
     da GoPack terminam com o mesmo peso visual */
  const mark = await sharp(join(PUBLIC, logo), { density: 300 })
    .resize(Math.round(TILE.w * 0.62), Math.round(TILE.h * 0.46), { fit: "inside" })
    .png()
    .toBuffer();
  const { width = 0, height = 0 } = await sharp(mark).metadata();

  await sharp({ create: { width: TILE.w, height: TILE.h, channels: 3, background: brand } })
    .composite([{ input: mark, left: Math.round((TILE.w - width) / 2), top: Math.round((TILE.h - height) / 2) }])
    .webp({ quality: 88 })
    .toFile(out);
}

async function main() {
  const tmp = mkdtempSync(join(tmpdir(), "covers-"));
  mkdirSync(join(PUBLIC, "projects/cover"), { recursive: true });
  mkdirSync(join(PUBLIC, "projects/tile"), { recursive: true });
  mkdirSync(join(PUBLIC, "projects/screen"), { recursive: true });

  const only = process.argv.slice(2).map(Number);
  const all: Pick<Project, "id" | "title" | "demo" | "brand" | "logo">[] = [...projects, ...sideProjects];
  for (const project of all) {
    if (!project.brand || !project.demo || (only.length > 0 && !only.includes(project.id))) continue;
    const desktopShot = join(tmp, `${project.id}-d.png`);
    const phoneShot = join(tmp, `${project.id}-m.png`);
    capture(project.demo, desktopShot, "1440,900", 1);
    capture(project.demo, phoneShot, "492,1065", 2);

    await cover(project.brand, desktopShot, phoneShot, join(PUBLIC, `projects/cover/p${project.id}.webp`));
    /* a página inteira, para a tela que rola nos destaques da home (site/device-showcase) */
    const screen = sideProjects.some((side) => side.id === project.id) ? null : fullScreen(project);
    if (screen) await captureFull(project.demo, join(PUBLIC, screen));
    if (project.logo) await tile(project.brand, project.logo, join(PUBLIC, `projects/tile/p${project.id}.webp`));
    process.stdout.write(`${project.title}: ok\n`);
  }
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
