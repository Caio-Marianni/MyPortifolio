/* Os caminhos do idioma (src/data/locale.ts): o PT/EN e todo link interno passam por eles, e um
   erro aqui manda o visitante para uma 404 ou o Google para a versão errada.
   Sem framework — `node scripts/check-locale.ts` passa calado ou joga. */

import assert from "node:assert/strict";
import { languageOf, localePath, otherLanguagePath } from "../src/data/locale.ts";

assert.equal(languageOf("/"), "pt");
assert.equal(languageOf("/reviews"), "pt");
assert.equal(languageOf("/en"), "en");
assert.equal(languageOf("/en/reviews"), "en");
assert.equal(languageOf("/english"), "pt", "só o segmento /en conta, não qualquer coisa começando com en");

assert.equal(localePath("/reviews", "pt"), "/reviews");
assert.equal(localePath("/", "en"), "/en");
assert.equal(localePath("/#p3", "en"), "/en#p3", "âncora da home sem a barra antes do #");
assert.equal(localePath("/reviews", "en"), "/en/reviews");

assert.equal(otherLanguagePath("/"), "/en");
assert.equal(otherLanguagePath("/en"), "/");
assert.equal(otherLanguagePath("/thumbnails"), "/en/thumbnails");
assert.equal(otherLanguagePath("/en/thumbnails"), "/thumbnails");
