// epochen/data.js
// ---------------------------------------------------------------------------
// Lerninhalte NMG «Epochen der Schweizer Geschichte» (Themenheft
// «Entdeckungsreise durch die Schweiz», Seiten 36–60).
//
// Dieses File enthält die Stammdaten:
//   EPOCHEN     Zeitstrahl (Name, Zeitraum, Farbe)
//   THEMEN      ein Thema pro Heftseite/Posten (Filter, Fortschritt)
//   LERNZIELE   die Lernziele vom Lernziel-Blatt «Lernziele NMG Schweizer
//               Geschichte» (wichtig = auf dem Blatt gelb markiert)
//   KARTEN      Lernmodus (Stichworte pro Thema)
// Die Aufgaben stehen in aufgaben-a.js / aufgaben-b.js und werden mit den
// Hilfsfunktionen unten (MC, RF, LU, RH, ZU, PA, FR, OF) in AUFGABEN gesammelt.
// ---------------------------------------------------------------------------

const EPOCHEN = [
  { id: "alt", name: "Altsteinzeit", kurz: "Altsteinzeit", symbol: "🦣", farbe: "#6f8a5b", zeit: "Anfang der Menschheit bis 9500 v. Chr.", kern: true },
  { id: "jung", name: "Mittel- und Jungsteinzeit", kurz: "Jungsteinzeit", symbol: "🛖", farbe: "#8e6bbf", zeit: "9500 bis 5500 v. Chr. (Mittelsteinzeit), 5500 bis 2200 v. Chr. (Jungsteinzeit)", kern: true },
  { id: "bronze", name: "Bronze- und Eisenzeit", kurz: "Bronze-/Eisenzeit", symbol: "⚔️", farbe: "#d9774a", zeit: "2200 bis 800 v. Chr. (Bronzezeit), 800 bis 30 v. Chr. (Eisenzeit)", kern: true },
  { id: "roemer", name: "Römerzeit (Antike)", kurz: "Römerzeit", symbol: "🏛️", farbe: "#c98a12", zeit: "2. Jh. v. Chr. bis 6. Jh. n. Chr.", kern: true },
  { id: "fruehma", name: "Frühmittelalter", kurz: "Frühmittelalter", symbol: "⛪", farbe: "#8f9a1f", zeit: "450 bis 1050", kern: true },
  { id: "hochma", name: "Hochmittelalter", kurz: "Hochmittelalter", symbol: "🏰", farbe: "#3a9d6a", zeit: "1050 bis 1250", kern: true },
  { id: "spaetma", name: "Spätmittelalter", kurz: "Spätmittelalter", symbol: "🤝", farbe: "#2a8f96", zeit: "1250 bis 1500", kern: false },
  { id: "neuzeit", name: "Frühe Neuzeit", kurz: "Frühe Neuzeit", symbol: "📖", farbe: "#3d7fc6", zeit: "1500 bis 1789", kern: false },
  { id: "neuere", name: "Neuere Geschichte (Neuzeit)", kurz: "Neuere Geschichte", symbol: "⚙️", farbe: "#5b6bc0", zeit: "1789 bis 1914", kern: false },
  { id: "neueste", name: "Neueste Geschichte (Neuzeit)", kurz: "Neueste Geschichte", symbol: "✈️", farbe: "#8a6a86", zeit: "1914 bis zur Gegenwart", kern: false },
];

// lz = Standard-Lernziele der Aufgaben dieses Themas (Aufgaben können das
// mit { lz: [...] } überschreiben).
const THEMEN = {
  zeitstrahl: { label: "Zeitstrahl & Forschen", symbol: "⏳", farbe: "#6c757d", seiten: "36–37", lz: [0] },
  altsteinzeit: { label: "Altsteinzeit", symbol: "🦣", farbe: "#6f8a5b", seiten: "38–39", lz: [0, 10] },
  jungsteinzeit: { label: "Mittel- & Jungsteinzeit", symbol: "🛖", farbe: "#8e6bbf", seiten: "40–41", lz: [0, 10] },
  bronzeeisen: { label: "Bronze- & Eisenzeit", symbol: "⚔️", farbe: "#d9774a", seiten: "42–43", lz: [0, 10] },
  helvetia: { label: "Helvetier & Helvetia", symbol: "🛡️", farbe: "#c0563a", seiten: "42–43", lz: [11] },
  roemer: { label: "Römerzeit", symbol: "🏛️", farbe: "#c98a12", seiten: "44–45", lz: [0, 10] },
  fruehmittelalter: { label: "Frühmittelalter", symbol: "⛪", farbe: "#8f9a1f", seiten: "46–47", lz: [0, 10] },
  sprachen: { label: "Vier Landessprachen", symbol: "🗣️", farbe: "#b07d00", seiten: "42, 46–47", lz: [12] },
  hochmittelalter: { label: "Hochmittelalter: Burgen", symbol: "🏰", farbe: "#3a9d6a", seiten: "48–49", lz: [0, 10] },
  buendnisse: { label: "Bündnisse & Bundesbrief", symbol: "🤝", farbe: "#2a8f96", seiten: "50–51", lz: [14] },
  tell: { label: "Tell & Rütlischwur", symbol: "🏹", farbe: "#c1121f", seiten: "52–53", lz: [15] },
  schlachten: { label: "Schlachten der Eidgenossen", symbol: "⚔️", farbe: "#4b8f29", seiten: "54–55", lz: [17] },
  reformation: { label: "Frühe Neuzeit & Reformation", symbol: "📖", farbe: "#3d7fc6", seiten: "56–57", lz: [13] },
  moderne: { label: "Moderne Schweiz & Neueste Geschichte", symbol: "⚙️", farbe: "#5b6bc0", seiten: "58–61", lz: [14, 18] },
  hymne: { label: "Nationalhymne", symbol: "🎵", farbe: "#d62828", seiten: "Blatt & Hefteintrag", lz: [16] },
};

const LERNZIELE = [
  { id: 0, nr: "•", wichtig: true, seiten: "36–37", text: "Du kennst die sechs Zeitepochen Altsteinzeit, Mittel- und Jungsteinzeit, Bronze- und Eisenzeit, Römerzeit (Antike), Frühmittelalter und Hochmittelalter und kannst sie charakterisieren." },
  { id: 10, nr: "10", wichtig: false, seiten: "38–45, Blatt «Historisches Museum»", text: "Du kannst archäologische Funde den Epochen zuordnen." },
  { id: 11, nr: "11", wichtig: true, seiten: "42–43", text: "Du weisst, was der Begriff Helvetia bedeutet." },
  { id: 12, nr: "12", wichtig: true, seiten: "42 und 46–47", text: "Du weisst, wie die Sprachenvielfalt der Schweiz zustande gekommen ist." },
  { id: 13, nr: "13", wichtig: true, seiten: "56–57", text: "Du weisst, was der Begriff Reformation meint." },
  { id: 14, nr: "14", wichtig: true, seiten: "50, 51 und 58", text: "Du kennst die heutige Bundesverfassung und vorgängige Bundesbriefe." },
  { id: 15, nr: "15", wichtig: true, seiten: "52–53", text: "Du kennst die Sage von Wilhelm Tell." },
  { id: 16, nr: "16", wichtig: false, seiten: "Blatt und Hefteintrag", text: "Du weisst, wie die Nationalhymne der Schweiz entstanden ist und kennst grob deren Inhalt." },
  { id: 17, nr: "17", wichtig: false, seiten: "54–55", text: "Du kennst berühmte Schlachten der Eidgenossen." },
  { id: 18, nr: "18", wichtig: false, seiten: "58–61", text: "Du kannst Elemente der Modernen Schweiz und der Neuesten Geschichte der Schweiz aufzählen." },
];

// Lernmodus: Stichworte pro Karte. epoche = Zeitstrahl-Markierung.
const KARTEN = [
  {
    thema: "zeitstrahl", epoche: null, titel: "Der Zeitstrahl: Epochen im Überblick",
    punkte: [
      "Altsteinzeit: Anfang der Menschheit bis 9500 v. Chr.",
      "Mittel- und Jungsteinzeit: 9500 bis 5500 v. Chr. (Mittelsteinzeit), 5500 bis 2200 v. Chr. (Jungsteinzeit)",
      "Bronze- und Eisenzeit: 2200 bis 800 v. Chr. (Bronze), 800 bis 30 v. Chr. (Eisen)",
      "Römerzeit (Antike): 2. Jh. v. Chr. bis 6. Jh. n. Chr.",
      "Frühmittelalter: 450 bis 1050 · Hochmittelalter: 1050 bis 1250",
      "Danach: Spätmittelalter (1250–1500), Frühe Neuzeit (1500–1789), Neuere Geschichte (1789–1914), Neueste Geschichte (1914 bis heute).",
      "Vor Christus (v. Chr.) zählt man rückwärts: 2200 v. Chr. liegt weiter zurück als 800 v. Chr.",
      "Jahrhunderte: 1291 gehört zum 13. Jahrhundert (1201–1300), 1848 zum 19. Jahrhundert.",
    ],
    merksatz: "Reihenfolge merken: Alt – Jung – Bronze/Eisen – Römer – Früh-MA – Hoch-MA. Eine Hilfe: Die Menschen werden vom Jäger zum Bauern, zum Metallarbeiter, zum Eroberer, zum Mönch, zum Ritter.",
  },
  {
    thema: "zeitstrahl", epoche: null, titel: "Wie erforscht man die Vergangenheit?",
    punkte: [
      "Archäologinnen und Archäologen graben Fundstücke aus dem Boden aus (Faustkeile, Pfeilspitzen, Tongefässe, Schmuck, Schwerter) und reinigen sie sorgfältig.",
      "Sie untersuchen: Wie alt ist der Fund? Woher stammt er? Wofür wurde er gebraucht?",
      "Aus der Steinzeit, der Bronze- und Eisenzeit gibt es keine Schriftstücke aus der Schweiz – man kennt sie nur durch Funde.",
      "Ab der Römerzeit gibt es auch Schriftstücke. Historikerinnen und Historiker erforschen die Geschichte mit Hilfe von Schriften.",
      "Viele Funde sind im Museum ausgestellt, zum Beispiel im Landesmuseum in Zürich.",
    ],
    merksatz: "Archäologen graben Gegenstände aus – Historiker lesen Schriften.",
  },
  {
    thema: "altsteinzeit", epoche: "alt", titel: "Altsteinzeit – Jäger und Sammler",
    punkte: [
      "Zeit: Anfang der Menschheit bis 9500 v. Chr. Es gab mehrere Eiszeiten, grosse Gletscher bedeckten viel Land.",
      "Die Menschen waren Jäger, Sammler und Fischer. Sie zogen immer dahin, wo es gerade Nahrung gab (Nomaden).",
      "Sie lebten an geschützten Plätzen: in Höhleneingängen, unter Felsüberhängen oder im Freien. Sie konnten schon Feuer machen (Schutz vor wilden Tieren, Wärme, Licht, Fleisch braten).",
      "Werkzeug: der Faustkeil aus Feuerstein – wie ein «Schweizer Taschenmesser»: schaben, schneiden, hacken.",
      "Berühmter Fund: der Faustkeil von Pratteln (Kanton Basel-Landschaft): mindestens 300'000 Jahre alt, über 18 cm lang, mehr als 1 kg schwer. Vermutlich von Homo erectus. Zu sehen im Museum.BL in Liestal.",
      "Es gibt nur wenige Funde: Holz und Leder verschwinden, nur bearbeitete Steine und Knochen bleiben erhalten; Gletscher zerstörten viele Fundstellen.",
    ],
    merksatz: "Altsteinzeit = Jäger und Sammler ziehen umher. Typischer Fund: Faustkeil von Pratteln.",
  },
  {
    thema: "jungsteinzeit", epoche: "jung", titel: "Mittel- und Jungsteinzeit – sesshaft werden",
    punkte: [
      "Mittelsteinzeit (9500–5500 v. Chr.): Die letzte Eiszeit endet. Die Steppe wird von Wald überwachsen, die Gletscher hinterlassen grosse Seen (z. B. den Bodensee).",
      "Mammuts, Wildpferde und Rentiere wandern ab; Hirsche und Wildschweine leben jetzt im Wald. Die Menschen jagen mit Pfeil und Bogen (kleine, scharfe Steinsplitter als Pfeilspitzen) und ziehen noch umher.",
      "Jungsteinzeit (ab 5500 v. Chr.): Die Menschen werden sesshaft. Sie betreiben Ackerbau und Viehzucht und stellen einen Teil ihrer Nahrung selber her. Jagen, Fischen und Sammeln bleiben aber wichtig.",
      "Sie bauen Häuser und ganze Siedlungen, vor allem an Seeufern und in Mooren: Pfahlbauten (Häuser auf Pfählen). So stehen die Häuser auch bei Hochwasser im Trockenen.",
      "Beispiel: Arbon am Bodensee (Kanton Thurgau): Siedlung um 3400 v. Chr.",
      "Funde im feuchten Boden bleiben gut erhalten: Hausreste, Tongefässe, Schmuck, Steinwerkzeuge, Spielzeug, Stoff, Kaugummi aus Birkenpech, Kupfer (Metall).",
    ],
    merksatz: "Jungsteinzeit = sesshaft: Ackerbau + Viehzucht, Pfahlbauten an Seen.",
  },
  {
    thema: "bronzeeisen", epoche: "bronze", titel: "Bronze- und Eisenzeit – Metall verändert alles",
    punkte: [
      "Bronzezeit: 2200 bis 800 v. Chr. Eisenzeit: 800 bis 30 v. Chr.",
      "Metalle werden gegossen und geschmiedet: Schmuck, Werkzeuge, Waffen, Gegenstände des Alltags. Bronze besteht aus Kupfer und Zinn. Eisen ist härter als Bronze.",
      "Neue Berufe entstehen: Bronzehandwerk (Bronzegiesser) und Handel mit Metallen – neben Viehzucht und Ackerbau.",
      "Aus Eisen werden immer häufiger Waffen wie Schwerter, Dolche und Speere gemacht.",
      "Die Helvetier (ein keltischer Stamm) nutzten die Technik. Sie lebten im Schweizer Mittelland.",
      "Berühmter Fund: La Tène am Neuenburgersee (Kanton Neuenburg). Ein Fischer fand mehrere eiserne Schwerter und weitere Gegenstände aus dem Wasser; Ausgrabungen brachten rund 2500 Fundstücke.",
    ],
    merksatz: "Bronze- und Eisenzeit = Metall wird gegossen und geschmiedet. Typischer Fund: Eisenschwerter von La Tène.",
  },
  {
    thema: "helvetia", epoche: "bronze", titel: "Helvetier und Helvetia",
    punkte: [
      "Die Helvetier waren ein keltischer Stamm. Sie besiedelten in der zweiten Hälfte der Eisenzeit weite Teile des Schweizer Mittellandes.",
      "Zwischen Rhein und Rhone gab es zwölf «Oppida» (erste Städte).",
      "Man weiss wenig über sie, weil sie keine Texte hinterlassen haben. Das Meiste erfährt man aus Schriften der Römer.",
      "Helvetia ist der lateinische Name der Schweiz (nach dem Volk der Helvetier).",
      "Die Schweiz hat vier Landessprachen und darum vier Namen: Schweiz (dt.), Suisse (fr.), Svizzera (it.), Svizra (rätorom.). Darum nimmt man mancherorts den lateinischen Namen «Helvetia», der zu keiner Sprache besonders gehört.",
      "Die Helvetia ist eine symbolische Figur (Frau mit Speer und Schild) für den Zusammenhalt der Schweiz. Man sieht sie auf dem Ein- und Zweifränkler und dem Fünfzigrappenstück.",
      "«CH» (zum Beispiel bei Internetadressen wie .ch) steht für «Confoederatio Helvetica» – das ist Lateinisch und heisst «Schweizerische Eidgenossenschaft».",
    ],
    merksatz: "Helvetia = lateinischer Name der Schweiz, Symbolfigur. CH = Confoederatio Helvetica.",
  },
  {
    thema: "roemer", epoche: "roemer", titel: "Römerzeit – Vindonissa",
    punkte: [
      "Zeit: 2. Jh. v. Chr. bis 6. Jh. n. Chr. Die Römer eroberten von Rom aus grosse Teile Europas und den ganzen Mittelmeerraum und besetzten etappenweise auch die heutige Schweiz.",
      "Sie sprachen und schrieben Latein. Ab dieser Zeit gibt es Schriftstücke. Römer brachten Strassen, Wasserleitungen, Bäder, Fussbodenheizung, Amphitheater.",
      "Sie gründeten Kolonien (Siedlungen) und Kastelle (Festungen) entlang des Rheins, um die neue Nordgrenze zu sichern.",
      "Legionslager Vindonissa (heute Windisch, Kanton Aargau), gebaut 14 n. Chr. Platz für 5000–6000 Soldaten und Offiziere.",
      "Strategisch optimal: Zusammenfluss von Aare, Reuss und Limmat, gut geschützt, Strassen nach Norden (Germanien) und Süden (Alpenpässe).",
      "Amphitheater: ovales Stadion, rund 100 Meter Durchmesser, rund 10'000 Zuschauer – Gladiatorenkämpfe.",
      "Funde: Würfel, Münze mit Kaiserbild, Haarnadel, Schwertgriff, Maurerkelle, Ledersohlen, Holzsandalen, Öllampe, Schreibtäfelchen, Austernschalen, Pfirsichsteine – alles wurde über die Alpenpässe gebracht oder vor Ort benutzt.",
    ],
    merksatz: "Römerzeit = Latein, Strassen, Legionslager Vindonissa (Windisch AG).",
  },
  {
    thema: "fruehmittelalter", epoche: "fruehma", titel: "Frühmittelalter – Klöster und Völkerwanderung",
    punkte: [
      "Zeit: 450 bis 1050. Viele Klöster, Kirchen und Kapellen werden gebaut. Die Römer hatten das Christentum zur einzigen Religion im Reich gemacht.",
      "Kloster St. Gallen: Der irische Mönch Gallus liess sich um 612 in der wilden Gegend südlich des Bodensees nieder, baute eine Holzkapelle und Hütten. Später entstand ein Kloster, um das Kloster eine Stadt: «Sankt Gallen» = «Heiliger Gallus».",
      "Ein Kloster ist eine Anlage, in der Mönche oder Nonnen leben, um sich auf ihren Glauben zu konzentrieren.",
      "Die Stiftsbibliothek in St. Gallen ist die älteste Bibliothek der Schweiz. Dort liegt das älteste Buch in deutscher Sprache (rund 1300 Jahre alt).",
      "Völkerwanderungen: Neue Stämme kommen in die Schweiz (Alemannen, Burgunder) – das ist der Grund, warum heute vier Sprachen gesprochen werden.",
      "Die Schweiz gehörte zu verschiedenen Königreichen. Auch Klöster besassen grosse Ländereien; die Bevölkerung war meist bäuerlich.",
    ],
    merksatz: "Frühmittelalter = Klöster (Gallus), Völkerwanderung, Beginn der Sprachen.",
  },
  {
    thema: "sprachen", epoche: "fruehma", titel: "Wie kam es zu den vier Landessprachen?",
    punkte: [
      "Die Römer brachten Latein in die Schweiz.",
      "Nach dem Niedergang des Römischen Reiches wanderten Stämme ein (Völkerwanderung).",
      "Die Alemannen (germanischer Stamm) kamen von Norden ins östliche Mittelland und brachten ihre germanische Sprache mit → daraus entstand Deutsch.",
      "Die Burgunder (ebenfalls Germanen) siedelten in der heutigen Westschweiz, übernahmen aber die zum Dialekt gewordene lateinische Sprache der Römer → daraus entstand Französisch.",
      "Südlich der Alpen blieben lateinische Dialekte bestehen → daraus entstanden Italienisch und Rätoromanisch.",
      "Latein ist also die «Mutter» von drei Landessprachen. Deutsch kommt von den Alemannen.",
    ],
    merksatz: "Alemannen → Deutsch · Burgunder (Latein-Dialekt) → Französisch · Latein südlich der Alpen → Italienisch und Rätoromanisch.",
  },
  {
    thema: "hochmittelalter", epoche: "hochma", titel: "Hochmittelalter – die Zeit der Burgen",
    punkte: [
      "Zeit: 1050 bis 1250. Adelige (Herzöge, Grafen, Ritter, Vögte) bauen Burgen an strategisch wichtigen Lagen: auf Felsen und Hügeln, an Seen und Flüssen. Dort sind sie besser geschützt und schwer einzunehmen.",
      "Von der Burg aus herrschen die Adeligen über ihre Untertanen. Die Bevölkerung findet bei Angriffen Schutz.",
      "Bergfried: höchster Turm, gute Fernsicht, zeigt die Macht des Burgherrn.",
      "Ringmauer: mehrere Meter dick. Oben: Schiessscharten (schmale Öffnungen) und Pechnasen (Öffnungen, durch die man Steine, heisses Wasser, Öl und Pech auf Angreifer schüttete).",
      "Tor: oft in einem Turm; bei Gefahr wurde es geschlossen und ein Fallgatter (Gitter) heruntergelassen.",
      "Im Inneren: der Palas (Wohnhaus des Burgherrn), eine Kapelle, ein Gefängnis und ein Brunnen.",
      "Beispiel: Schloss Chillon auf einer Felseninsel am Ostufer des Genfersees (Kanton Waadt, Gemeinde Veytaux), rund 1000 Jahre alt.",
    ],
    merksatz: "Burg = Bergfried (Turm), Ringmauer, Palas (Wohnhaus), Fallgatter, Pechnasen.",
  },
  {
    thema: "buendnisse", epoche: "spaetma", titel: "Spätmittelalter – Bundesbrief und Bündnisse",
    punkte: [
      "Zeit: 1250 bis 1500. Beginn der «alten Eidgenossenschaft» (Vorläuferin der heutigen Schweiz).",
      "Bundesbrief 1291: Uri, Schwyz und Unterwalden (Obwalden und Nidwalden) – die «Waldstätte» – erneuern ihr Bündnis und versprechen sich, sich bei Angriffen gegenseitig zu unterstützen. Sie liegen am Fuss des wichtigen Gotthardpasses und fürchteten, unter dem neuen König nicht mehr die gleichen Freiheiten zu haben.",
      "Der Bundesbrief ist datiert auf «anfangs August 1291» – darum feiert man den 1. August als Geburtstag der Schweiz.",
      "Historiker sagen heute: Der Bundesbrief ist ein wichtiges Dokument, hat aber nicht direkt mit der Gründung der heutigen Schweiz zu tun. Die Schweiz wurde nicht an einem Tag «geboren», sondern entwickelte sich über lange Zeit. Er ist im Bundesbriefmuseum in Schwyz.",
      "Später schlossen sich weitere Orte an, bis es 13 Orte (Kantone) waren: Zürich, Bern, Luzern, Uri, Schwyz, Unterwalden, Zug, Glarus, Basel, Freiburg, Solothurn, Schaffhausen, Appenzell.",
      "Beitrittsjahre: 1291 Uri, Schwyz, Unterwalden · 1332 Luzern · 1351 Zürich · 1352 Zug, Glarus · 1353 Bern · 1481 Freiburg, Solothurn · 1501 Basel, Schaffhausen · 1513 Appenzell.",
      "Siegel: Jeder Ort hatte ein eigenes Symbol, das in Wachs gedrückt wurde und die Urkunde «unterschrieb». In der Urkunde von 1513 (Aufnahme von Appenzell) hängen 13 Siegel, zuerst Zürich, Bern, Luzern.",
    ],
    merksatz: "1291 Bundesbrief (Uri, Schwyz, Unterwalden) → 1. August. Bis 1513 wachsen sie auf 13 Orte.",
  },
  {
    thema: "tell", epoche: "spaetma", titel: "Die Sage von Wilhelm Tell",
    punkte: [
      "Rütlischwur: Der Sage nach trafen sich Vertreter von Uri, Schwyz und Unterwalden heimlich auf dem Rütli (einer Wiese über dem Vierwaldstättersee, Kanton Uri). Mit einem Eid (Schwur) schlossen sie einen Bund gegen die (habsburgischen) Vögte.",
      "Der Landvogt Gessler stellt in Altdorf unter einer Linde einen Hut auf eine Stange. Jeder muss ihn grüssen.",
      "Wilhelm Tell geht am Hut vorbei, ohne zu grüssen. Zur Strafe muss er mit seiner Armbrust einen Apfel vom Kopf seines Sohnes schiessen. Er trifft.",
      "Einen zweiten Pfeil hatte Tell eingesteckt: Hätte er sein Kind getroffen, hätte er damit Gessler erschossen.",
      "Gessler lässt Tell gefangen nehmen und auf einem Schiff über den See bringen. Bei einem Sturm wird Tell losgebunden, damit er steuert – er springt auf eine Felsplatte (Tellsplatte) und flieht.",
      "In der Hohlen Gasse bei Küssnacht erschiesst Tell Gessler. Danach erheben sich die Eidgenossen, zerstören die Burgen der Vögte und erkämpfen ihre Freiheit.",
      "Aufgeschrieben im «Weissen Buch von Sarnen» (Hans Schriber, 1470).",
      "Historiker: Die Erzählungen beruhen nicht auf wirklichen Ereignissen – es ist eine Sage. Trotzdem war die Gründungssage wichtig und spendete Mut in schwierigen Zeiten.",
    ],
    merksatz: "Hut – Apfelschuss – zweiter Pfeil – Tellsplatte – Hohle Gasse – Freiheit. Und: Sage, nicht belegt.",
  },
  {
    thema: "schlachten", epoche: "spaetma", titel: "Berühmte Schlachten der Eidgenossen",
    punkte: [
      "Morgarten (1315, am Ägerisee, Kanton Zug): Gegen die Habsburger (Herzöge von Österreich). Die Eidgenossen warteten am Südende des Sees, rollten Baumstämme und Steine auf das Ritterheer; im engen Gelände konnten die Pferde nicht ausweichen. Sieg der Eidgenossen. Danach traten Luzern, Zürich, Glarus, Zug und Bern dem Bund bei.",
      "Sempach (1386, Kanton Luzern): Wieder gegen die Habsburger, wieder Sieg. Sage: Arnold Winkelried aus Nidwalden ergriff viele gegnerische Speere und rammte sie sich in den Körper – so entstand eine Lücke.",
      "Burgunderkriege: Die Herzöge von Burgund im Westen beunruhigten die Eidgenossen. Schlacht bei Murten (1476): Sieg der Eidgenossen. Danach wurden Freiburg, Solothurn, Basel, Schaffhausen und Appenzell aufgenommen.",
      "Marignano (1515, südlich von Mailand): Die Eidgenossen wollten Gebiete südlich der Alpen erobern und erlitten eine vernichtende Niederlage; sie zogen sich aus der Region südlich des heutigen Tessins zurück.",
      "Waffen: Speere, Bogen, später Kanonen und Handfeuerwaffen.",
      "Eidgenössische Krieger waren berühmt. Fremde Heerführer stellten sie als Söldner ein und zahlten Sold (Lohn).",
    ],
    merksatz: "Morgarten 1315 · Sempach 1386 · Murten 1476 · Marignano 1515 (verloren!).",
  },
  {
    thema: "reformation", epoche: "neuzeit", titel: "Frühe Neuzeit – Buchdruck und Reformation",
    punkte: [
      "Um 1500 beginnt die Neuzeit: Entdeckung Amerikas, Erfindung des Buchdrucks, Reformation.",
      "Der Buchdruck macht es möglich, Bücher, Schriften und Flugblätter in grosser Zahl zu verbreiten.",
      "Reformation = Erneuerung der Kirche. Ulrich Zwingli, Priester in Zürich, und andere waren in verschiedenen Punkten nicht mehr mit der katholischen Kirche einig. Dank dem Buchdruck verbreiteten sie ihre Ideen schnell.",
      "Zürich wurde der erste reformierte Ort der Schweiz. Andere (vor allem städtische) Orte folgten; andere blieben katholisch. Bis ins 19. Jahrhundert gab es Streit und Kriege zwischen den Glaubensrichtungen – das Bündnis hielt aber.",
      "Genf: Der Reformator Jean Calvin schrieb Schriften, hielt Predigten und gründete eine Akademie (aus ihr wurde später die Universität Genf).",
      "Verfolgte Reformierte flüchteten nach Genf (Pfarrer, Drucker, Uhrmacher, Weber, Bankiers). Sie brachten Wissen mit: Textilindustrie und Uhrmacherkunst in der Westschweiz.",
      "Calvins Denken beeinflusste auch die Entstehung der Menschenrechte und der Demokratie (Volk wählt Vertreter).",
      "Bern dehnte sich nach Westen aus und eroberte das französischsprachige Waadtland.",
    ],
    merksatz: "Buchdruck → Reformation (Zwingli in Zürich, Calvin in Genf). Reformation = Erneuerung der Kirche.",
  },
  {
    thema: "moderne", epoche: "neuere", titel: "Neuere Geschichte – der Weg zur modernen Schweiz",
    punkte: [
      "1789: Französische Revolution. Beginn der «Neueren Geschichte».",
      "1798: Französische Truppen marschieren ein. Napoleon ersetzt die alte Eidgenossenschaft durch die «Helvetische Republik».",
      "1803: Napoleon zwingt der Schweiz eine neue Ordnung auf. Neue Kantone: St. Gallen, Graubünden, Aargau, Thurgau, Tessin, Waadt. Wenige Jahre später (1815) Wallis, Neuenburg, Genf. Die Schweiz hat nun fast die heutigen Grenzen.",
      "Vor 1848 waren die Kantone fast eigenständige Länder (eigene Zollstationen, eigenes Geld). Nach dem Sonderbundskrieg: 1848 neue Bundesverfassung.",
      "1848: Bundesstaat «Schweizerische Eidgenossenschaft»: Zollstationen zwischen den Kantonen aufgehoben, Schweizer Franken, 7 Bundesräte regieren. Seither keine militärischen Auseinandersetzungen mehr auf Schweizer Boden.",
      "Zusatz (nicht im Heft): Die Verfassung von 1848 wurde 1874 und 1999 total überarbeitet; die heutige Bundesverfassung gilt seit 2000.",
      "Industrialisierung: Fabriken, Eisenbahnlinien (Olten = Eisenbahnknotenpunkt), Schulen und Universitäten. Der Kanton Solothurn wurde durch die Uhrenindustrie (z. B. Grenchen) einer der am stärksten industrialisierten Kantone.",
    ],
    merksatz: "1789 Revolution – 1798 Helvetische Republik – 1803 neue Kantone – 1848 Bundesverfassung.",
  },
  {
    thema: "moderne", epoche: "neueste", titel: "Neueste Geschichte – das 20. und 21. Jahrhundert",
    punkte: [
      "Erster Weltkrieg 1914–1918, Zweiter Weltkrieg 1939–1945. Die Schweiz blieb neutral (sie beteiligt sich nicht an Kriegen zwischen anderen Staaten), bereitete aber ihre Verteidigung vor (Bunker in den Felsen).",
      "1. April 1944: Amerikanische Flugzeuge bombardierten irrtümlich Schaffhausen. 40 Menschen starben. Danach malte man Schweizerkreuze auf die Dächer.",
      "Neue Verkehrsmittel: Autos, Autobahnen, Flugzeuge, Flughäfen. Energie: Wasserkraftwerke und Atomkraftwerke. Später: Computer, Mobiltelefone, Internet.",
      "1971: Frauenstimmrecht (auf Bundesebene) nach langem Kampf. 13 Jahre später (1984) wird die erste Frau in den Bundesrat gewählt.",
      "1978: Der Kanton Jura wird gegründet – er ist der jüngste und der 26. Kanton.",
      "Die Bevölkerung verdoppelte sich nach dem Krieg von etwas mehr als 4 Millionen auf rund 8,7 Millionen Menschen.",
    ],
    merksatz: "Weltkriege (neutral) – 1971 Frauenstimmrecht – 1978 Jura (26. Kanton) – Internet.",
  },
  {
    thema: "hymne", epoche: "neuere", titel: "Die Nationalhymne – der Schweizerpsalm",
    punkte: [
      "Der «Schweizerpsalm» ist die Nationalhymne der Schweiz. Er beginnt mit «Trittst im Morgenrot daher».",
      "Ein Psalm ist ein Lied/Gebet zu Gott. Der Text beschreibt die Natur (Morgenrot, Alpenglühen) und richtet sich an Gott.",
      "Der Text stammt von Leonhard Widmer, die Melodie von Alberik Zwyssig (1841).",
      "Seit 1981 ist der Schweizerpsalm offiziell die Nationalhymne (davor war er ab 1961 provisorisch).",
    ],
    hinweis: "Diese Karte beruht auf Allgemeinwissen, denn das Blatt und der Hefteintrag zur Nationalhymne sind nicht im Themenheft. Vergleiche sie unbedingt mit deinem eigenen Hefteintrag!",
    merksatz: "Schweizerpsalm: «Trittst im Morgenrot daher», Widmer & Zwyssig, offiziell seit 1981.",
  },
];

// ---------------------------------------------------------------------------
// Hilfsfunktionen zum Schreiben der Aufgaben (sehr kompakt, damit viele
// Aufgaben gut lesbar bleiben).
//   o = optionale Zusatzfelder: { info, lz: [..], freitext: false }
// ---------------------------------------------------------------------------
const AUFGABEN = [];

// Multiple Choice: eine richtige Antwort + 3 falsche
function MC(thema, frage, antwort, falsch, o) {
  return Object.assign({ typ: "mc", thema, frage, antwort, falsch }, o);
}
// Richtig/Falsch: aussage, wahr, korrektur (nur falls falsch)
function RF(thema, aussage, wahr, korrektur, o) {
  return Object.assign({ typ: "rf", thema, frage: "Stimmt diese Aussage?", aussage, wahr, korrektur }, o);
}
// Lückentext: text mit {Lücken}; falsch = zusätzliche falsche Wörter
function LU(thema, titel, text, falsch, o) {
  return Object.assign({ typ: "luecken", thema, frage: titel, text, falsch }, o);
}
// Reihenfolge: items in der RICHTIGEN Reihenfolge
function RH(thema, frage, items, o) {
  return Object.assign({ typ: "reihenfolge", thema, frage, items }, o);
}
// Zuordnen in Kategorien: kategorien [..], items [[text, kategorieIndex], ..]
function ZU(thema, frage, kategorien, items, o) {
  return Object.assign({ typ: "zuordnen", thema, frage, kategorien, items }, o);
}
// Paare verbinden: paare [[links, rechts], ..]
function PA(thema, frage, paare, o) {
  return Object.assign({ typ: "paare", thema, frage, paare }, o);
}
// Freitext: antwort + akzeptierte Schreibweisen
function FR(thema, frage, antwort, akzeptiert, o) {
  return Object.assign({ typ: "frei", thema, frage, antwort, akzeptiert: akzeptiert || [] }, o);
}
// Offene Aufgabe zum Selbstkontrollieren: punkte = Checkliste, muster = Beispielantwort
function OF(thema, frage, punkte, muster, o) {
  return Object.assign({ typ: "offen", thema, frage, punkte, muster }, o);
}

// Lernziele einer Aufgabe (eigene Angabe oder Standard des Themas)
function lernzieleVon(q) {
  return q.lz || THEMEN[q.thema].lz;
}

const TYP_LABEL = {
  mc: "Multiple Choice",
  rf: "Richtig oder falsch?",
  luecken: "Lückentext",
  reihenfolge: "Reihenfolge",
  zuordnen: "Zuordnen",
  paare: "Paare verbinden",
  frei: "Freitext",
  offen: "Denk-Aufgabe",
};
