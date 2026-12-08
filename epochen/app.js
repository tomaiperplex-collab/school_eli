// epochen/app.js — Lernmodus (Zeitstrahl + Karten), Üben (8 Aufgabentypen),
// Prüfungs-Check und Lernziele-Fortschritt für NMG «Epochen».
// Daten kommen aus data.js (EPOCHEN, THEMEN, LERNZIELE, KARTEN) und
// aufgaben-a.js / aufgaben-b.js (AUFGABEN).

const STORAGE_KEY = "epochenLernapp.fortschritt.v1";
const TEST_ANZAHL = 20;

const state = {
  modus: "lernmodus",
  aktiveThemen: new Set(Object.keys(THEMEN)),
  lzFilter: null,        // Lernziel-ID, wenn gezielt ein Lernziel geübt wird
  typFilter: "alle",
  fortschritt: fortschrittLaden(),
  aufgabe: null,
  beantwortet: false,
  sessionRichtig: 0,
  sessionGesamt: 0,
  stapel: [],            // gemischter Kartenstapel (jede Aufgabe einmal)
  sonderStapel: [],      // z. B. Fehler aus dem Prüfungs-Check
  kartenIndex: 0,
  test: null,            // { aufgaben, index, ergebnisse }
};

// ---------------------------------------------------------------------------
// Fortschritt (localStorage)
// ---------------------------------------------------------------------------
function leererFortschritt() {
  const themen = {};
  Object.keys(THEMEN).forEach((k) => (themen[k] = { richtig: 0, gesamt: 0 }));
  const lernziele = {};
  LERNZIELE.forEach((l) => (lernziele[l.id] = { richtig: 0, gesamt: 0 }));
  return { punkte: 0, themen, lernziele, test: { letzte: null, beste: null } };
}

function fortschrittLaden() {
  const leer = leererFortschritt();
  try {
    const roh = localStorage.getItem(STORAGE_KEY);
    if (roh) {
      const f = JSON.parse(roh);
      return {
        punkte: f.punkte || 0,
        themen: { ...leer.themen, ...(f.themen || {}) },
        lernziele: { ...leer.lernziele, ...(f.lernziele || {}) },
        test: { ...leer.test, ...(f.test || {}) },
      };
    }
  } catch (e) { /* localStorage evtl. blockiert – dann ohne Speicherung */ }
  return leer;
}

function fortschrittSpeichern() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.fortschritt)); } catch (e) { /* ignorieren */ }
}

// ---------------------------------------------------------------------------
// Hilfsfunktionen
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const el = {
  modeBar: $("mode-bar"),
  filterBar: $("filter-bar"),
  themenChips: $("themen-chips"),
  typSelect: $("typ-select"),
  lernmodus: $("lernmodus"),
  uebung: $("uebung"),
  testErgebnis: $("test-ergebnis"),
  lernziele: $("lernziele"),
  zeitstrahl: $("zeitstrahl"),
  kartenZaehler: $("lernmodus-zaehler"),
  kartenThema: $("lernmodus-thema"),
  kartenTitel: $("lernmodus-titel"),
  kartenListe: $("lernmodus-punkte"),
  kartenHinweis: $("lernmodus-hinweis"),
  kartenMerksatz: $("lernmodus-merksatz"),
  lzBanner: $("lz-banner"),
  zaehler: $("frage-zaehler"),
  punktestand: $("punktestand"),
  frageText: $("frage-text"),
  inhalt: $("aufgabe-inhalt"),
  feedback: $("feedback"),
  weiterBtn: $("weiter-btn"),
};

function mischen(liste) {
  const k = [...liste];
  for (let i = k.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [k[i], k[j]] = [k[j], k[i]];
  }
  return k;
}

function esc(t) {
  return String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function normalisiere(t) {
  return String(t)
    .trim()
    .toLowerCase()
    .replace(/(\d)['’´` ](?=\d{3}(?!\d))/g, "$1")
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function editDistanz(a, b) {
  const m = a.length, n = b.length;
  let vor = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const akt = [i];
    for (let j = 1; j <= n; j++) {
      akt[j] = Math.min(vor[j] + 1, akt[j - 1] + 1, vor[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    vor = akt;
  }
  return vor[n];
}

// Freitext: exakter Treffer oder kleiner Tippfehler (nur bei Wörtern ohne Ziffern)
function istFreitextRichtig(eingabe, q) {
  const e = normalisiere(eingabe);
  if (!e) return false;
  const gueltig = [q.antwort, ...(q.akzeptiert || [])].map(normalisiere);
  if (gueltig.includes(e)) return true;
  return gueltig.some((g) => {
    if (/\d/.test(g) || g.length < 5) return false;
    return editDistanz(e, g) <= (g.length >= 9 ? 2 : 1);
  });
}

function aufgabenText(q) {
  return q.typ === "rf" ? q.aussage : q.frage;
}

function erzeugeButton(text, klasse, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = klasse;
  b.textContent = text;
  if (onClick) b.addEventListener("click", onClick);
  return b;
}

// ---------------------------------------------------------------------------
// Themen-Filter
// ---------------------------------------------------------------------------
function baueFilter() {
  Object.entries(THEMEN).forEach(([key, t]) => {
    const label = document.createElement("label");
    label.className = "filter-chip";
    label.style.borderColor = t.farbe;
    label.innerHTML = `<input type="checkbox" checked data-thema="${key}" /> ${t.symbol} ${esc(t.label)}`;
    label.querySelector("input").addEventListener("change", (ev) => {
      if (ev.target.checked) state.aktiveThemen.add(key);
      else state.aktiveThemen.delete(key);
      if (state.aktiveThemen.size === 0) {
        state.aktiveThemen.add(key);
        ev.target.checked = true;
      }
      filterGeaendert();
    });
    el.themenChips.appendChild(label);
  });
  el.typSelect.innerHTML = '<option value="alle">Alle Aufgabentypen</option>' +
    Object.entries(TYP_LABEL).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("");
  el.typSelect.addEventListener("change", () => { state.typFilter = el.typSelect.value; filterGeaendert(); });
}

function setzeAlleThemen() {
  state.aktiveThemen = new Set(Object.keys(THEMEN));
  el.themenChips.querySelectorAll("input").forEach((i) => (i.checked = true));
}

function filterGeaendert() {
  state.lzFilter = null;
  state.stapel = [];
  state.sonderStapel = [];
  if (state.modus === "lernmodus") { state.kartenIndex = 0; zeigeKarte(); }
  else if (state.modus === "uebung") naechsteAufgabe();
}

// ---------------------------------------------------------------------------
// Modus-Wechsel
// ---------------------------------------------------------------------------
function setzeModus(modus) {
  state.modus = modus;
  [...el.modeBar.children].forEach((b) => b.classList.toggle("aktiv", b.dataset.mode === modus || (modus === "test-ergebnis" && b.dataset.mode === "test")));
  el.lernmodus.classList.toggle("hidden", modus !== "lernmodus");
  el.uebung.classList.toggle("hidden", modus !== "uebung" && modus !== "test");
  el.testErgebnis.classList.toggle("hidden", modus !== "test-ergebnis");
  el.lernziele.classList.toggle("hidden", modus !== "lernziele");
  el.filterBar.classList.toggle("hidden", modus !== "lernmodus" && modus !== "uebung");
  el.typSelect.classList.toggle("hidden", modus !== "uebung");

  if (modus !== "test") state.test = null;
  if (modus === "lernmodus") zeigeKarte();
  else if (modus === "uebung") {
    state.sessionRichtig = 0;
    state.sessionGesamt = 0;
    state.aufgabe = null;
    naechsteAufgabe();
  } else if (modus === "test") starteTest();
  else if (modus === "lernziele") renderLernziele();
}

// ---------------------------------------------------------------------------
// Lernmodus: Zeitstrahl + Karten
// ---------------------------------------------------------------------------
function aktiveKarten() {
  return KARTEN.filter((k) => state.aktiveThemen.has(k.thema));
}

function baueZeitstrahl() {
  el.zeitstrahl.innerHTML = "";
  EPOCHEN.forEach((e, i) => {
    if (i === 6) {
      const trenner = document.createElement("span");
      trenner.className = "zs-trenner";
      trenner.textContent = "danach …";
      el.zeitstrahl.appendChild(trenner);
    }
    const b = document.createElement("button");
    b.type = "button";
    b.className = "zs-epoche" + (e.kern ? "" : " zusatz");
    b.dataset.id = e.id;
    b.style.setProperty("--ep-farbe", e.farbe);
    b.innerHTML = `<span class="zs-symbol">${e.symbol}</span><span class="zs-name">${esc(e.kurz)}</span><span class="zs-zeit">${esc(e.zeit.split(" (")[0])}</span>`;
    b.addEventListener("click", () => springeZuEpoche(e.id));
    el.zeitstrahl.appendChild(b);
  });
}

function springeZuEpoche(id) {
  let idx = aktiveKarten().findIndex((k) => k.epoche === id);
  if (idx < 0) {
    setzeAlleThemen();
    idx = KARTEN.findIndex((k) => k.epoche === id);
  }
  state.kartenIndex = Math.max(0, idx);
  zeigeKarte();
}

function zeigeKarte() {
  const karten = aktiveKarten();
  if (!karten.length) return;
  state.kartenIndex = (state.kartenIndex + karten.length) % karten.length;
  const k = karten[state.kartenIndex];
  const t = THEMEN[k.thema];
  el.kartenZaehler.textContent = `Karte ${state.kartenIndex + 1} / ${karten.length} · Heft S. ${t.seiten}`;
  el.kartenThema.textContent = `${t.symbol} ${t.label}`;
  el.kartenThema.style.background = t.farbe;
  el.kartenTitel.textContent = k.titel;
  el.kartenListe.innerHTML = "";
  k.punkte.forEach((p) => {
    const li = document.createElement("li");
    li.textContent = p;
    el.kartenListe.appendChild(li);
  });
  el.kartenHinweis.textContent = k.hinweis ? `⚠️ ${k.hinweis}` : "";
  el.kartenHinweis.classList.toggle("hidden", !k.hinweis);
  el.kartenMerksatz.textContent = k.merksatz ? `💡 ${k.merksatz}` : "";
  el.kartenMerksatz.classList.toggle("hidden", !k.merksatz);
  el.zeitstrahl.querySelectorAll(".zs-epoche").forEach((b) => b.classList.toggle("aktiv", b.dataset.id === k.epoche));
}

// ---------------------------------------------------------------------------
// Aufgaben ziehen
// ---------------------------------------------------------------------------
function passtZuFilter(q) {
  if (state.typFilter !== "alle" && q.typ !== state.typFilter) return false;
  if (state.lzFilter !== null) return lernzieleVon(q).includes(state.lzFilter);
  return state.aktiveThemen.has(q.thema);
}

function naechsteAufgabe() {
  zeigeLzBanner();
  let q = null;
  if (state.sonderStapel.length) q = state.sonderStapel.pop();
  else {
    if (!state.stapel.length) {
      state.stapel = mischen(AUFGABEN.filter(passtZuFilter));
      // nicht gleich dieselbe Aufgabe wie zuletzt
      if (state.stapel.length > 1 && state.stapel[state.stapel.length - 1] === state.aufgabe) state.stapel.unshift(state.stapel.pop());
    }
    q = state.stapel.pop();
  }
  if (!q) {
    el.frageText.textContent = "Für diese Auswahl gibt es keine Aufgaben. Wähle einen anderen Aufgabentyp oder ein anderes Thema.";
    el.inhalt.innerHTML = "";
    el.zaehler.textContent = "";
    el.weiterBtn.classList.add("hidden");
    return;
  }
  zeigeAufgabe(q);
}

function zeigeLzBanner() {
  if (state.lzFilter === null || state.modus !== "uebung") { el.lzBanner.classList.add("hidden"); return; }
  const l = LERNZIELE.find((x) => x.id === state.lzFilter);
  el.lzBanner.classList.remove("hidden");
  el.lzBanner.innerHTML = `🎯 Lernziel ${esc(l.nr)}: ${esc(l.text)} `;
  const btn = erzeugeButton("Alle Themen ✕", "lz-banner-btn", () => { state.lzFilter = null; state.stapel = []; naechsteAufgabe(); });
  el.lzBanner.appendChild(btn);
}

function zeigeAufgabe(q) {
  state.aufgabe = q;
  state.beantwortet = false;
  const t = THEMEN[q.thema];
  const imTest = !!state.test;
  el.zaehler.textContent = imTest
    ? `📝 Prüfungs-Check · Aufgabe ${state.test.index + 1} / ${state.test.aufgaben.length}`
    : `${t.symbol} ${t.label} · ${TYP_LABEL[q.typ]}`;
  el.punktestand.textContent = imTest ? "" : `✅ ${state.sessionRichtig} / ${state.sessionGesamt}`;
  el.frageText.textContent = q.typ === "rf" ? "Stimmt diese Aussage?" : q.frage;
  el.feedback.innerHTML = "";
  el.feedback.className = "feedback";
  el.weiterBtn.classList.add("hidden");
  el.inhalt.innerHTML = "";
  RENDER[q.typ](q, el.inhalt, beantwortet, !imTest);
}

function verbuche(q, korrekt) {
  state.sessionGesamt++;
  if (korrekt) state.sessionRichtig++;
  const f = state.fortschritt;
  const zaehle = (obj, key) => {
    const s = obj[key] || (obj[key] = { richtig: 0, gesamt: 0 });
    s.gesamt++;
    if (korrekt) s.richtig++;
  };
  zaehle(f.themen, q.thema);
  lernzieleVon(q).forEach((id) => zaehle(f.lernziele, id));
  if (korrekt) f.punkte += 10;
  fortschrittSpeichern();
}

// Wird von den Renderern aufgerufen, sobald eine Aufgabe abgeschlossen ist.
// loesungHtml = Erklärung, was richtig gewesen wäre; immer = auch bei richtiger Antwort zeigen.
function beantwortet(korrekt, loesungHtml, immer) {
  if (state.beantwortet) return;
  state.beantwortet = true;
  const q = state.aufgabe;
  verbuche(q, korrekt);

  if (state.test) {
    state.test.ergebnisse.push({ q, korrekt, loesung: loesungHtml || "" });
    el.feedback.className = "feedback neutral";
    el.feedback.textContent = "Antwort gespeichert.";
    const letzte = state.test.index >= state.test.aufgaben.length - 1;
    el.weiterBtn.textContent = letzte ? "Auswertung ansehen →" : "Weiter →";
    el.weiterBtn.classList.remove("hidden");
    return;
  }

  el.punktestand.textContent = `✅ ${state.sessionRichtig} / ${state.sessionGesamt}`;
  const kopf = korrekt ? "✅ Richtig!" : "❌ Leider nicht ganz.";
  let detail = "";
  if (loesungHtml && (!korrekt || immer)) detail += `<div class="fb-detail">${loesungHtml}</div>`;
  if (q.info) detail += `<div class="fb-info">💡 ${esc(q.info)}</div>`;
  el.feedback.className = "feedback " + (korrekt ? "richtig" : "falsch");
  el.feedback.innerHTML = `<div class="fb-kopf">${kopf}</div>${detail}`;
  el.weiterBtn.textContent = "Weiter →";
  el.weiterBtn.classList.remove("hidden");
}

function weiter() {
  if (state.test) {
    state.test.index++;
    if (state.test.index >= state.test.aufgaben.length) zeigeTestErgebnis();
    else zeigeAufgabe(state.test.aufgaben[state.test.index]);
  } else naechsteAufgabe();
}

// ---------------------------------------------------------------------------
// Renderer je Aufgabentyp. Signatur: (q, box, fertig, zeige)
//   zeige=false im Prüfungs-Check: keine Farben/Lösung vor der Auswertung.
// ---------------------------------------------------------------------------
const RENDER = {};

RENDER.mc = function (q, box, fertig, zeige) {
  const grid = document.createElement("div");
  grid.className = "mc-grid";
  mischen([q.antwort, ...q.falsch]).forEach((text) => {
    grid.appendChild(erzeugeButton(text, "mc-option", (ev) => {
      const korrekt = text === q.antwort;
      [...grid.children].forEach((b) => {
        b.disabled = true;
        if (zeige) {
          if (b.textContent === q.antwort) b.classList.add("richtig");
          else if (b === ev.currentTarget) b.classList.add("falsch");
        } else if (b === ev.currentTarget) b.classList.add("gewaehlt");
      });
      fertig(korrekt, `Richtig: <b>${esc(q.antwort)}</b>`);
    }));
  });
  box.appendChild(grid);
};

RENDER.rf = function (q, box, fertig, zeige) {
  const aussage = document.createElement("blockquote");
  aussage.className = "rf-aussage";
  aussage.textContent = q.aussage;
  box.appendChild(aussage);
  const grid = document.createElement("div");
  grid.className = "mc-grid";
  [["✅ Stimmt", true], ["❌ Stimmt nicht", false]].forEach(([text, wert]) => {
    grid.appendChild(erzeugeButton(text, "mc-option", (ev) => {
      const korrekt = wert === q.wahr;
      [...grid.children].forEach((b) => {
        b.disabled = true;
        if (zeige) {
          const istRichtigeWahl = (b.textContent.includes("nicht")) === !q.wahr;
          if (istRichtigeWahl) b.classList.add("richtig");
          else if (b === ev.currentTarget) b.classList.add("falsch");
        } else if (b === ev.currentTarget) b.classList.add("gewaehlt");
      });
      const loesung = q.wahr
        ? "Die Aussage stimmt."
        : `Die Aussage stimmt <b>nicht</b>. Richtig: ${esc(q.korrektur)}`;
      fertig(korrekt, loesung, !q.wahr);
    }));
  });
  box.appendChild(grid);
};

RENDER.luecken = function (q, box, fertig, zeige) {
  const antworten = [];
  const teile = [];
  let letzte = 0;
  q.text.replace(/\{([^}]+)\}/g, (m, wort, idx) => {
    teile.push({ t: q.text.slice(letzte, idx) });
    teile.push({ gap: wort });
    antworten.push(wort);
    letzte = idx + m.length;
    return m;
  });
  teile.push({ t: q.text.slice(letzte) });

  const woerter = [...new Set([...antworten, ...(q.falsch || [])])].sort((a, b) => a.localeCompare(b, "de"));
  const bank = document.createElement("div");
  bank.className = "wortbank";
  bank.innerHTML = `<span class="wortbank-titel">Wörter:</span> ` + woerter.map((w) => `<span class="wort">${esc(w)}</span>`).join("");
  box.appendChild(bank);

  const p = document.createElement("p");
  p.className = "luecken-text";
  const selects = [];
  teile.forEach((teil) => {
    if (teil.gap === undefined) { p.appendChild(document.createTextNode(teil.t)); return; }
    const sel = document.createElement("select");
    sel.className = "luecke";
    sel.innerHTML = '<option value="">…</option>' + woerter.map((w) => `<option value="${esc(w)}">${esc(w)}</option>`).join("");
    selects.push(sel);
    p.appendChild(sel);
  });
  box.appendChild(p);

  const pruefen = erzeugeButton("Prüfen", "big-btn pruef-btn", () => {
    let alleRichtig = true;
    selects.forEach((sel, i) => {
      const ok = sel.value === antworten[i];
      if (!ok) alleRichtig = false;
      sel.disabled = true;
      if (zeige) {
        sel.classList.add(ok ? "richtig" : "falsch");
        if (!ok) {
          const hinweis = document.createElement("span");
          hinweis.className = "luecke-loesung";
          hinweis.textContent = `→ ${antworten[i]}`;
          sel.after(hinweis);
        }
      }
    });
    pruefen.classList.add("hidden");
    const voll = q.text.replace(/\{([^}]+)\}/g, (m, w) => `<b>${esc(w)}</b>`);
    fertig(alleRichtig, `So lautet der ganze Text: ${voll}`);
  });
  box.appendChild(pruefen);
};

RENDER.reihenfolge = function (q, box, fertig, zeige) {
  let pool = mischen(q.items);
  while (q.items.length > 1 && pool.every((x, i) => x === q.items[i])) pool = mischen(q.items);
  const antwort = [];

  const hilfe = document.createElement("p");
  hilfe.className = "hilfe";
  hilfe.textContent = "Tippe die Karten in der richtigen Reihenfolge an. Zum Zurücknehmen tippst du oben auf eine Karte.";
  const liste = document.createElement("ol");
  liste.className = "rh-antwort";
  const poolBox = document.createElement("div");
  poolBox.className = "rh-pool";
  const pruefen = erzeugeButton("Prüfen", "big-btn pruef-btn", null);
  pruefen.disabled = true;
  let fertigGeprueft = false;

  function zeichne() {
    liste.innerHTML = "";
    q.items.forEach((_, i) => {
      const li = document.createElement("li");
      if (antwort[i] !== undefined) {
        li.className = "belegt";
        li.textContent = antwort[i];
        if (!fertigGeprueft) li.addEventListener("click", () => { pool.push(antwort[i]); antwort.splice(i, 1); zeichne(); });
      } else li.className = "leer";
      liste.appendChild(li);
    });
    poolBox.innerHTML = "";
    pool.forEach((text) => {
      poolBox.appendChild(erzeugeButton(text, "rh-karte", () => { pool.splice(pool.indexOf(text), 1); antwort.push(text); zeichne(); }));
    });
    pruefen.disabled = antwort.length !== q.items.length;
    pruefen.classList.toggle("hidden", fertigGeprueft);
  }

  pruefen.addEventListener("click", () => {
    fertigGeprueft = true;
    const korrekt = q.items.every((x, i) => antwort[i] === x);
    zeichne();
    if (zeige) [...liste.children].forEach((li, i) => li.classList.add(antwort[i] === q.items[i] ? "richtig" : "falsch"));
    const loesung = "Richtige Reihenfolge:<ol class=\"loesung-liste\">" + q.items.map((x) => `<li>${esc(x)}</li>`).join("") + "</ol>";
    fertig(korrekt, loesung);
  });

  box.append(hilfe, liste, poolBox, pruefen);
  zeichne();
};

RENDER.zuordnen = function (q, box, fertig, zeige) {
  const wahl = new Array(q.items.length).fill(null);
  const reihenfolge = mischen(q.items.map((_, i) => i));
  const zeilen = [];
  const pruefen = erzeugeButton("Prüfen", "big-btn pruef-btn", null);
  pruefen.disabled = true;

  reihenfolge.forEach((idx) => {
    const zeile = document.createElement("div");
    zeile.className = "zu-zeile";
    const text = document.createElement("span");
    text.className = "zu-text";
    text.textContent = q.items[idx][0];
    const btns = document.createElement("span");
    btns.className = "zu-btns";
    q.kategorien.forEach((kat, k) => {
      btns.appendChild(erzeugeButton(kat, "zu-btn zu-k" + (k % 4), (ev) => {
        wahl[idx] = k;
        [...btns.children].forEach((b) => b.classList.remove("gewaehlt"));
        ev.currentTarget.classList.add("gewaehlt");
        pruefen.disabled = wahl.some((w) => w === null);
      }));
    });
    zeile.append(text, btns);
    zeilen.push({ idx, zeile, btns });
    box.appendChild(zeile);
  });

  pruefen.addEventListener("click", () => {
    let alle = true;
    zeilen.forEach(({ idx, zeile, btns }) => {
      const ok = wahl[idx] === q.items[idx][1];
      if (!ok) alle = false;
      [...btns.children].forEach((b) => (b.disabled = true));
      if (zeige) {
        zeile.classList.add(ok ? "richtig" : "falsch");
        if (!ok) {
          const l = document.createElement("span");
          l.className = "luecke-loesung";
          l.textContent = `→ ${q.kategorien[q.items[idx][1]]}`;
          zeile.appendChild(l);
        }
      }
    });
    pruefen.classList.add("hidden");
    const loesung = "Richtig wäre:<ul class=\"loesung-liste\">" +
      q.items.map(([t, k]) => `<li>${esc(t)} → <b>${esc(q.kategorien[k])}</b></li>`).join("") + "</ul>";
    fertig(alle, loesung);
  });
  box.appendChild(pruefen);
};

RENDER.paare = function (q, box, fertig, zeige) {
  const links = q.paare.map((p) => p[0]);
  const rechts = mischen(q.paare.map((p) => p[1]));
  const zuordnung = new Array(links.length).fill(null); // links i -> rechts j
  let wahlL = null, wahlR = null, geprueft = false;

  const hilfe = document.createElement("p");
  hilfe.className = "hilfe";
  hilfe.textContent = "Tippe links einen Begriff an und rechts den passenden. Gleiche Farben gehören zusammen. Zum Lösen nochmals antippen.";
  const raster = document.createElement("div");
  raster.className = "pa-raster";
  const spalteL = document.createElement("div");
  const spalteR = document.createElement("div");
  spalteL.className = spalteR.className = "pa-spalte";
  raster.append(spalteL, spalteR);
  const pruefen = erzeugeButton("Prüfen", "big-btn pruef-btn", null);
  pruefen.disabled = true;

  function paarIndexVonRechts(j) { return zuordnung.indexOf(j); }

  function zeichne() {
    spalteL.innerHTML = "";
    spalteR.innerHTML = "";
    links.forEach((text, i) => {
      const b = erzeugeButton(text, "pa-item", () => klickLinks(i));
      if (zuordnung[i] !== null) b.classList.add("verbunden", "pf" + (i % 6));
      if (wahlL === i) b.classList.add("gewaehlt");
      b.disabled = geprueft;
      spalteL.appendChild(b);
    });
    rechts.forEach((text, j) => {
      const b = erzeugeButton(text, "pa-item", () => klickRechts(j));
      const i = paarIndexVonRechts(j);
      if (i >= 0) b.classList.add("verbunden", "pf" + (i % 6));
      if (wahlR === j) b.classList.add("gewaehlt");
      b.disabled = geprueft;
      spalteR.appendChild(b);
    });
    pruefen.disabled = zuordnung.some((z) => z === null);
  }

  function verbinde() {
    if (wahlL !== null && wahlR !== null) {
      zuordnung[wahlL] = wahlR;
      wahlL = wahlR = null;
    }
  }
  function klickLinks(i) {
    if (zuordnung[i] !== null) { zuordnung[i] = null; wahlL = null; }
    else { wahlL = wahlL === i ? null : i; verbinde(); }
    zeichne();
  }
  function klickRechts(j) {
    const i = paarIndexVonRechts(j);
    if (i >= 0) { zuordnung[i] = null; wahlR = null; }
    else { wahlR = wahlR === j ? null : j; verbinde(); }
    zeichne();
  }

  pruefen.addEventListener("click", () => {
    geprueft = true;
    let alle = true;
    zeichne();
    [...spalteL.children].forEach((b, i) => {
      const ok = rechts[zuordnung[i]] === q.paare[i][1];
      if (!ok) alle = false;
      if (zeige) {
        b.classList.add(ok ? "richtig" : "falsch");
        spalteR.children[zuordnung[i]].classList.add(ok ? "richtig" : "falsch");
      }
    });
    pruefen.classList.add("hidden");
    const loesung = "Richtig verbunden:<ul class=\"loesung-liste\">" +
      q.paare.map(([l, r]) => `<li><b>${esc(l)}</b> – ${esc(r)}</li>`).join("") + "</ul>";
    fertig(alle, loesung);
  });

  box.append(hilfe, raster, pruefen);
  zeichne();
};

RENDER.frei = function (q, box, fertig, zeige) {
  const form = document.createElement("form");
  form.className = "frei-form";
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Antwort eintippen…";
  input.autocomplete = "off";
  const btn = erzeugeButton("Prüfen", "big-btn", null);
  btn.type = "submit";
  form.append(input, btn);
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (input.disabled) return;
    input.disabled = true;
    btn.classList.add("hidden");
    const korrekt = istFreitextRichtig(input.value, q);
    if (zeige) input.classList.add(korrekt ? "richtig" : "falsch");
    fertig(korrekt, `Richtig: <b>${esc(q.antwort)}</b>`);
  });
  box.appendChild(form);
  input.focus();
};

RENDER.offen = function (q, box, fertig) {
  const feld = document.createElement("textarea");
  feld.className = "offen-feld";
  feld.rows = 5;
  feld.placeholder = "Schreibe deine Antwort hier auf (oder sag sie laut) – dann vergleichst du mit der Musterlösung.";
  const zeigen = erzeugeButton("Musterlösung zeigen", "big-btn", null);
  const lösungBox = document.createElement("div");
  lösungBox.className = "offen-loesung hidden";
  box.append(feld, zeigen, lösungBox);

  zeigen.addEventListener("click", () => {
    zeigen.classList.add("hidden");
    feld.readOnly = true;
    lösungBox.classList.remove("hidden");
    lösungBox.innerHTML = `<h3>Musterlösung</h3><p class="muster">${esc(q.muster)}</p><h3>Hake ab, was du in deiner Antwort hattest:</h3>`;
    const liste = document.createElement("div");
    liste.className = "checkliste";
    const boxen = q.punkte.map((p) => {
      const l = document.createElement("label");
      l.innerHTML = `<input type="checkbox" /> <span>${esc(p)}</span>`;
      liste.appendChild(l);
      return l.querySelector("input");
    });
    const fertigBtn = erzeugeButton("Fertig", "big-btn", () => {
      const anzahl = boxen.filter((b) => b.checked).length;
      const noetig = Math.ceil(q.punkte.length * 0.6);
      const korrekt = anzahl >= noetig;
      boxen.forEach((b) => (b.disabled = true));
      fertigBtn.classList.add("hidden");
      const fehlend = q.punkte.filter((_, i) => !boxen[i].checked);
      const loesung = fehlend.length
        ? "Das hat noch gefehlt:<ul class=\"loesung-liste\">" + fehlend.map((p) => `<li>${esc(p)}</li>`).join("") + "</ul>"
        : "";
      fertig(korrekt, loesung, true);
    });
    lösungBox.append(liste, fertigBtn);
  });
};

// ---------------------------------------------------------------------------
// Prüfungs-Check
// ---------------------------------------------------------------------------
function baueTest(anzahl) {
  const kandidaten = AUFGABEN.filter((q) => q.typ !== "offen");
  const nachThema = {};
  kandidaten.forEach((q) => (nachThema[q.thema] = nachThema[q.thema] || []).push(q));
  const gewaehlt = [];
  // zuerst eine Aufgabe pro Thema (breite Abdeckung), dann auffüllen
  mischen(Object.keys(nachThema)).forEach((thema) => {
    gewaehlt.push(mischen(nachThema[thema])[0]);
  });
  const rest = mischen(kandidaten.filter((q) => !gewaehlt.includes(q)));
  while (gewaehlt.length < anzahl && rest.length) gewaehlt.push(rest.pop());
  return mischen(gewaehlt).slice(0, anzahl);
}

function starteTest() {
  state.test = { aufgaben: baueTest(TEST_ANZAHL), index: 0, ergebnisse: [] };
  state.sessionRichtig = 0;
  state.sessionGesamt = 0;
  el.lzBanner.classList.add("hidden");
  zeigeAufgabe(state.test.aufgaben[0]);
}

function zeigeTestErgebnis() {
  const erg = state.test.ergebnisse;
  const richtig = erg.filter((e) => e.korrekt).length;
  const gesamt = erg.length;
  const prozent = Math.round((richtig / gesamt) * 100);
  const f = state.fortschritt;
  f.test.letzte = { richtig, gesamt };
  if (!f.test.beste || richtig / gesamt >= f.test.beste.richtig / f.test.beste.gesamt) f.test.beste = { richtig, gesamt };
  fortschrittSpeichern();

  const falsche = erg.filter((e) => !e.korrekt);
  const nachLz = {};
  erg.forEach((e) => lernzieleVon(e.q).forEach((id) => {
    const s = nachLz[id] || (nachLz[id] = { richtig: 0, gesamt: 0 });
    s.gesamt++;
    if (e.korrekt) s.richtig++;
  }));

  const urteil = prozent >= 90 ? "🏆 Ausgezeichnet! Du bist bereit für die Prüfung." :
    prozent >= 75 ? "👍 Gut! Schau dir die Fehler noch einmal an." :
    prozent >= 50 ? "📚 Auf dem richtigen Weg – übe die schwachen Lernziele gezielt." :
    "💪 Noch etwas Übung nötig – starte im Lernmodus und übe danach die Lernziele.";

  let html = `<h2>📝 Auswertung</h2>
    <p class="test-punkte"><b>${richtig} von ${gesamt}</b> richtig (${prozent}%)</p>
    <p class="test-urteil">${urteil}</p>
    <h3>Nach Lernziel</h3><div class="test-lz">`;
  LERNZIELE.filter((l) => nachLz[l.id]).forEach((l) => {
    const s = nachLz[l.id];
    const p = Math.round((s.richtig / s.gesamt) * 100);
    html += `<div class="test-lz-zeile"><span>${l.wichtig ? "⭐ " : ""}Lernziel ${esc(l.nr)}</span>
      <div class="fortschritt-balken-hintergrund"><div class="fortschritt-balken" style="width:${p}%;background:${p >= 80 ? "#2a9d5c" : p >= 50 ? "#e9a100" : "#e63946"}"></div></div>
      <span class="fortschritt-prozent">${s.richtig}/${s.gesamt}</span></div>`;
  });
  html += "</div>";
  if (falsche.length) {
    html += `<h3>Das war nicht richtig (${falsche.length})</h3><div class="test-fehler">`;
    falsche.forEach((e) => {
      html += `<div class="test-fehler-karte"><div class="test-fehler-thema">${THEMEN[e.q.thema].symbol} ${esc(THEMEN[e.q.thema].label)}</div>
        <div class="test-fehler-frage">${esc(aufgabenText(e.q))}</div><div class="fb-detail">${e.loesung}</div></div>`;
    });
    html += "</div>";
  } else html += "<p>🎉 Keine Fehler – perfekt!</p>";
  html += `<div class="test-buttons">
    <button class="big-btn" id="test-nochmal">🔁 Neuer Prüfungs-Check</button>
    ${falsche.length ? '<button class="big-btn" id="test-fehler-ueben">🛠️ Fehler nochmals üben</button>' : ""}
    <button class="big-btn" id="test-zu-lz">🎯 Zu den Lernzielen</button></div>`;
  el.testErgebnis.innerHTML = html;
  setzeModus("test-ergebnis");
  $("test-nochmal").addEventListener("click", () => setzeModus("test"));
  $("test-zu-lz").addEventListener("click", () => setzeModus("lernziele"));
  const fehlerBtn = $("test-fehler-ueben");
  if (fehlerBtn) fehlerBtn.addEventListener("click", () => {
    state.sonderStapel = mischen(falsche.map((e) => e.q));
    state.lzFilter = null;
    // Modus-Leiste: "Üben" markieren
    setzeModus("uebung");
  });
}

// ---------------------------------------------------------------------------
// Lernziele & Fortschritt
// ---------------------------------------------------------------------------
function lzStatus(stat) {
  if (!stat || stat.gesamt < 5) return { icon: "⚪", text: "noch wenig geübt", farbe: "#9aa0a6" };
  const p = stat.richtig / stat.gesamt;
  if (p >= 0.8) return { icon: "✅", text: "sitzt", farbe: "#2a9d5c" };
  if (p >= 0.5) return { icon: "🟡", text: "fast", farbe: "#e9a100" };
  return { icon: "🔴", text: "noch üben", farbe: "#e63946" };
}

function renderLernziele() {
  const f = state.fortschritt;
  const box = el.lernziele;
  box.innerHTML = `<h2>🎯 Lernziele & Fortschritt</h2>
    <p class="lz-hinweis">⭐ = auf deinem Lernziel-Blatt gelb markiert. Ein Lernziel gilt als «sitzt», wenn du mindestens 5 Aufgaben gelöst hast und mindestens 80 % richtig sind.</p>
    <div id="lz-liste" class="lz-liste"></div>`;
  const liste = $("lz-liste");
  LERNZIELE.forEach((l) => {
    const stat = f.lernziele[l.id] || { richtig: 0, gesamt: 0 };
    const s = lzStatus(stat);
    const prozent = stat.gesamt ? Math.round((stat.richtig / stat.gesamt) * 100) : 0;
    const anzahl = AUFGABEN.filter((q) => lernzieleVon(q).includes(l.id)).length;
    const karte = document.createElement("div");
    karte.className = "lz-karte";
    karte.innerHTML = `
      <div class="lz-kopf"><span class="lz-icon">${s.icon}</span>
        <span class="lz-nr">${l.wichtig ? "⭐ " : ""}${esc(l.nr)}</span>
        <span class="lz-text">${esc(l.text)}</span></div>
      <div class="lz-meta">Heft S. ${esc(l.seiten)} · ${anzahl} Aufgaben · ${esc(s.text)}</div>
      <div class="lz-zeile"><div class="fortschritt-balken-hintergrund"><div class="fortschritt-balken" style="width:${prozent}%;background:${s.farbe}"></div></div>
        <span class="fortschritt-prozent">${prozent}%<br><small>(${stat.richtig}/${stat.gesamt})</small></span></div>`;
    const btns = document.createElement("div");
    btns.className = "lz-btns";
    btns.appendChild(erzeugeButton("✍️ Üben", "big-btn lz-ueben", () => {
      state.lzFilter = l.id; state.stapel = []; state.sonderStapel = [];
      setzeModus("uebung");
    }));
    karte.appendChild(btns);
    liste.appendChild(karte);
  });

  const t = f.test;
  const testInfo = t.letzte
    ? `Letzter Prüfungs-Check: <b>${t.letzte.richtig}/${t.letzte.gesamt}</b> · Bester: <b>${t.beste.richtig}/${t.beste.gesamt}</b>`
    : "Noch kein Prüfungs-Check gemacht.";
  const fuss = document.createElement("div");
  fuss.innerHTML = `<p class="gesamt-punkte">Gesamtpunkte: ${f.punkte}</p><p class="test-info">${testInfo}</p>`;
  const reset = erzeugeButton("Fortschritt zurücksetzen", "big-btn warnung", () => {
    if (!window.confirm("Fortschritt wirklich zurücksetzen?")) return;
    state.fortschritt = leererFortschritt();
    fortschrittSpeichern();
    renderLernziele();
  });
  fuss.appendChild(reset);
  box.appendChild(fuss);
}

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
el.modeBar.addEventListener("click", (ev) => {
  const btn = ev.target.closest(".mode-btn");
  if (!btn) return;
  if (btn.dataset.mode === "uebung") { state.lzFilter = null; state.sonderStapel = []; }
  setzeModus(btn.dataset.mode);
});
el.weiterBtn.addEventListener("click", weiter);
$("lernmodus-prev").addEventListener("click", () => { state.kartenIndex--; zeigeKarte(); });
$("lernmodus-next").addEventListener("click", () => { state.kartenIndex++; zeigeKarte(); });

baueFilter();
baueZeitstrahl();
setzeModus("lernmodus");
