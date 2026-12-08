// Prüft die Aufgabenbank von NMG «Epochen» (epochen/data.js, aufgaben-a.js, aufgaben-b.js):
//   node tools/test-epochen/check.js
// - jede Aufgabe hat gültiges Thema, gültige Lernziele und die Pflichtfelder ihres Typs
// - MC: 3 verschiedene falsche Antworten, richtige Antwort nicht darunter
// - Lücken/Reihenfolge/Zuordnen/Paare: Daten konsistent und eindeutig
// - jedes Lernziel und jedes Thema hat genug Aufgaben, jeder Aufgabentyp kommt vor
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const dir = path.join(__dirname, "../../epochen");
const ctx = {};
vm.createContext(ctx);
["data.js", "aufgaben-a.js", "aufgaben-b.js"].forEach((f) =>
  vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx, { filename: f }));
vm.runInContext("this.out = { EPOCHEN, THEMEN, LERNZIELE, KARTEN, AUFGABEN, TYP_LABEL, lernzieleVon };", ctx);
const { EPOCHEN, THEMEN, LERNZIELE, KARTEN, AUFGABEN, TYP_LABEL, lernzieleVon } = ctx.out;

const fehler = [];
const lzIds = new Set(LERNZIELE.map((l) => l.id));
const epochenIds = new Set(EPOCHEN.map((e) => e.id));
const eindeutig = (liste) => new Set(liste).size === liste.length;

Object.entries(THEMEN).forEach(([k, t]) => t.lz.forEach((id) => { if (!lzIds.has(id)) fehler.push(`Thema ${k}: unbekanntes Lernziel ${id}`); }));
KARTEN.forEach((k) => {
  if (!THEMEN[k.thema]) fehler.push(`Karte «${k.titel}»: unbekanntes Thema ${k.thema}`);
  if (k.epoche && !epochenIds.has(k.epoche)) fehler.push(`Karte «${k.titel}»: unbekannte Epoche ${k.epoche}`);
  if (!k.punkte || !k.punkte.length) fehler.push(`Karte «${k.titel}»: keine Punkte`);
});

const fragen = new Set();
AUFGABEN.forEach((q, i) => {
  const name = `Aufgabe ${i + 1} [${q.typ}/${q.thema}] «${String(q.frage || q.aussage).slice(0, 55)}…»`;
  if (!THEMEN[q.thema]) { fehler.push(`${name}: unbekanntes Thema`); return; }
  if (!TYP_LABEL[q.typ]) fehler.push(`${name}: unbekannter Typ`);
  lernzieleVon(q).forEach((id) => { if (!lzIds.has(id)) fehler.push(`${name}: unbekanntes Lernziel ${id}`); });
  const schluessel = q.typ + "|" + (q.typ === "rf" ? q.aussage : q.frage) + "|" + (q.text || "");
  if (fragen.has(schluessel)) fehler.push(`${name}: doppelte Aufgabe`);
  fragen.add(schluessel);

  switch (q.typ) {
    case "mc": {
      const alle = [q.antwort, ...q.falsch];
      if (!q.frage || !q.antwort) fehler.push(`${name}: frage/antwort fehlt`);
      if (q.falsch.length !== 3) fehler.push(`${name}: braucht genau 3 falsche Antworten`);
      if (!eindeutig(alle)) fehler.push(`${name}: doppelte Antworten`);
      break;
    }
    case "rf":
      if (typeof q.wahr !== "boolean") fehler.push(`${name}: wahr muss boolean sein`);
      if (!q.wahr && !q.korrektur) fehler.push(`${name}: falsche Aussage braucht korrektur`);
      break;
    case "luecken": {
      const gaps = [...q.text.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
      if (gaps.length < 2) fehler.push(`${name}: weniger als 2 Lücken`);
      if (gaps.length > 8) fehler.push(`${name}: mehr als 8 Lücken`);
      (q.falsch || []).forEach((w) => { if (gaps.includes(w)) fehler.push(`${name}: falsches Wort «${w}» ist auch eine Lösung`); });
      if (!q.falsch || q.falsch.length < 2) fehler.push(`${name}: mindestens 2 falsche Wörter nötig`);
      break;
    }
    case "reihenfolge":
      if (q.items.length < 3 || q.items.length > 7) fehler.push(`${name}: 3–7 Elemente erwartet`);
      if (!eindeutig(q.items)) fehler.push(`${name}: doppelte Elemente`);
      break;
    case "zuordnen":
      if (q.kategorien.length < 2 || q.kategorien.length > 4) fehler.push(`${name}: 2–4 Kategorien erwartet`);
      q.items.forEach(([t, k]) => { if (!q.kategorien[k]) fehler.push(`${name}: «${t}» hat ungültige Kategorie`); });
      q.kategorien.forEach((_, k) => { if (!q.items.some((it) => it[1] === k)) fehler.push(`${name}: Kategorie ${k} hat keine Elemente`); });
      if (!eindeutig(q.items.map((it) => it[0]))) fehler.push(`${name}: doppelte Elemente`);
      break;
    case "paare":
      if (q.paare.length < 2 || q.paare.length > 6) fehler.push(`${name}: 2–6 Paare erwartet`);
      if (!eindeutig(q.paare.map((p) => p[0]))) fehler.push(`${name}: doppelte linke Seite`);
      if (!eindeutig(q.paare.map((p) => p[1]))) fehler.push(`${name}: doppelte rechte Seite`);
      break;
    case "frei":
      if (!q.antwort || !Array.isArray(q.akzeptiert) || !q.akzeptiert.length) fehler.push(`${name}: akzeptiert fehlt`);
      break;
    case "offen":
      if (!q.punkte || q.punkte.length < 3) fehler.push(`${name}: mindestens 3 Checklisten-Punkte`);
      if (!q.muster) fehler.push(`${name}: Musterlösung fehlt`);
      break;
  }
});

// Abdeckung
console.log(`${AUFGABEN.length} Aufgaben`);
const proTyp = {};
AUFGABEN.forEach((q) => (proTyp[q.typ] = (proTyp[q.typ] || 0) + 1));
Object.keys(TYP_LABEL).forEach((t) => {
  console.log(`  Typ ${t.padEnd(12)} ${proTyp[t] || 0}`);
  if (!proTyp[t]) fehler.push(`Aufgabentyp ${t} kommt nicht vor`);
});
console.log("Pro Thema:");
Object.entries(THEMEN).forEach(([k, t]) => {
  const n = AUFGABEN.filter((q) => q.thema === k).length;
  const typen = new Set(AUFGABEN.filter((q) => q.thema === k).map((q) => q.typ)).size;
  const karten = KARTEN.filter((c) => c.thema === k).length;
  console.log(`  ${k.padEnd(18)} ${String(n).padStart(3)} Aufgaben, ${typen} Typen, ${karten} Karten`);
  if (n < 8) fehler.push(`Thema ${k}: nur ${n} Aufgaben`);
  if (!karten) fehler.push(`Thema ${k}: keine Lernkarte`);
});
console.log("Pro Lernziel:");
LERNZIELE.forEach((l) => {
  const n = AUFGABEN.filter((q) => lernzieleVon(q).includes(l.id)).length;
  console.log(`  Lernziel ${String(l.nr).padEnd(2)} ${l.wichtig ? "⭐" : "  "} ${String(n).padStart(3)} Aufgaben`);
  if (n < 10) fehler.push(`Lernziel ${l.nr}: nur ${n} Aufgaben`);
});

if (fehler.length) {
  console.error(`\n${fehler.length} Fehler:`);
  fehler.forEach((f) => console.error("  - " + f));
  process.exit(1);
}
console.log("\nAlles in Ordnung ✔");
