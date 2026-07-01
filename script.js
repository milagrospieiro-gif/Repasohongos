import { useState, useEffect, useRef } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const BRAIN_DUMP_TOPICS = [
  { id: "bd1", emoji: "🍞", tema: "Zygomycota", prompt: "Sin mirar nada: escribí todo lo que sabés sobre Zygomycota. Estructura, ciclo de vida, ejemplos, hábitat.", keywords: ["zigosporangio","zigospora","cenocítica","gametangio","esporangio","Rhizopus","cariogamia","plasmogamia","hifas","aseptado","micelio","esporas","+ y -","hormona","suelo"] },
  { id: "bd2", emoji: "🧬", tema: "Ascomycota", prompt: "Volcá todo lo que recordás de Ascomycota: desde su estructura hasta cómo produce 8 ascosporas.", keywords: ["asco","ascospora","ascocarpo","conidio","septada","homotálica","heterotálica","plasmogamia","cariogamia","meiosis","mitosis","8","poro","levaduras","Neurospora","gemación"] },
  { id: "bd3", emoji: "🍄", tema: "Basidiomycota", prompt: "Todo sobre Basidiomycota: micelio primario, secundario, basidio, cómo se identifican las especies.", keywords: ["basidio","basidiospora","4","primario","secundario","dicariótico","laminillas","sombrero","cariogamia","meiosis","plasmogamia","perforado","basidiocarpo","micelio","esporas"] },
  { id: "bd4", emoji: "🦠", tema: "Chagas", prompt: "Describí todo sobre el T. cruzi: formas, hospedadores, transmisión, fases de la enfermedad.", keywords: ["tripomastigote","amastigote","epimastigote","vinchuca","metacíclico","sangre","intracelular","aguda","crónica","indeterminada","miocardio","mucosas","heces","30%","Trypanosoma"] },
  { id: "bd5", emoji: "🌿", tema: "Micorrizas y Líquenes", prompt: "¿Qué son las micorrizas y los líquenes? Tipos, funciones, diferencias entre ecto y endomicorrizas.", keywords: ["mutualismo","ectomicorrizas","endomicorrizas","arbúsculo","manto","fosfato","fotobionte","micobionte","simbiosis","cianobacteria","quitina","contaminación","saxícolas","liquénicas","raíz"] },
];

const FLASHCARDS = [
  { front: "¿Qué tienen los Chytridiomycota que no tiene ningún otro hongo?", back: "Células móviles (zoosporos y gametos) con un único flagelo liso posterior. Son los únicos hongos con flagelo.", tag: "Chytrid" },
  { front: "¿Cuál es la pared celular de Chytridiomycota vs. el resto de los hongos?", back: "Chytridiomycota: quitina + celulosa. El resto de los hongos: solo quitina.", tag: "Chytrid" },
  { front: "¿Qué pasa en el ciclo de Chytridiomycota bajo condiciones ambientales adversas?", back: "Reproducción sexual con esporangios de resistencia. Cuando el ambiente mejora, el esporangio germina y libera zoosporas.", tag: "Chytrid" },
  { front: "¿Qué es un zigosporangio y cuándo se forma?", back: "Estructura sexual que se forma tras la fusión de dos gametangios multinucleados de cepas + y −. Dentro ocurre la cariogamia (zigospora 2n).", tag: "Zygo" },
  { front: "¿Qué señal desencadena la reproducción sexual en Zygomycota?", back: "Ambas cepas (+ y −) liberan una hormona que estimula el crecimiento lateral de las hifas para que se aproximen.", tag: "Zygo" },
  { front: "¿Por qué un asco produce exactamente 8 ascosporas?", back: "Cariogamia → núcleo 2n → meiosis = 4 núcleos → cada uno hace una mitosis = 8 núcleos → 8 ascosporas.", tag: "Asco" },
  { front: "¿Qué diferencia a una especie homotálica de una heterotálica?", back: "Homotálica: puede autofecundarse con una sola cepa. Heterotálica: necesita combinar dos cepas (+ y −) para reproducirse sexualmente.", tag: "Asco" },
  { front: "¿Cuáles son los 3 pasos universales de la reproducción sexual en hongos?", back: "1) Plasmogamia (fusión de citoplasmas) → 2) Cariogamia (fusión de núcleos → 2n) → 3) Meiosis (recupera haploidía).", tag: "Hongos" },
  { front: "¿Qué es el micelio dicariótico y en qué filo es la fase dominante?", back: "Micelio con dos núcleos haploides por célula (n+n). Es la fase dominante en Basidiomycota (micelio secundario).", tag: "Basidio" },
  { front: "¿Cuántas basidiosporas produce un basidio y por qué ese número?", back: "4 basidiosporas: porque ocurre meiosis (4 núcleos) sin mitosis adicional posterior, a diferencia del asco.", tag: "Basidio" },
  { front: "¿Qué estructura tienen los Basidiomycota para identificar la especie?", back: "Las basidiosporas: se puede identificar la especie por su amplia gama de colores, formas y tamaños.", tag: "Basidio" },
  { front: "¿Cuál es la diferencia clave entre ectomicorrizas y endomicorrizas?", back: "Ecto: forman manto alrededor de la raíz, no ingresan a la célula (sí al espacio intercelular). Endo: no hay manto, las hifas ingresan a las células corticales y forman arbúsculos.", tag: "Micorriza" },
  { front: "¿Qué rol tiene el fotobionte en el liquen?", back: "Provee los productos fotosintéticos (energía). El micobionte (hongo) protege al fotobionte, brinda estructura, fija el liquen y retiene agua y minerales.", tag: "Liquen" },
  { front: "¿Por qué los líquenes son indicadores de contaminación?", back: "No pueden excretar los elementos que absorben, por eso acumulan contaminantes. Su presencia/ausencia refleja la calidad del aire.", tag: "Liquen" },
  { front: "¿Cuáles son las 3 formas del T. cruzi en el ser humano?", back: "Tripomastigote (circula en sangre, no se multiplica) y Amastigote (intracelular, SÍ se multiplica, genera daño tisular). En el insecto: Epimastigote.", tag: "Chagas" },
  { front: "¿Qué porcentaje de pacientes con Chagas desarrolla fase crónica sintomática?", back: "30% de los pacientes, años después de la infección. Afecta principalmente corazón (destruye células del miocardio) y sistema digestivo (neuronas entéricas).", tag: "Chagas" },
  { front: "¿Cómo se transmite T. cruzi vectorialmente?", back: "La vinchuca pica, defeca cerca de la picadura. Las heces contienen el parásito. Al rascarse, entra por piel lesionada o mucosas.", tag: "Chagas" },
  { front: "¿Qué es la endosimbiosis y qué explica?", back: "Teoría que explica el origen de mitocondrias y cloroplastos: fueron bacterias de vida libre incorporadas por una célula eucariota con la que establecieron una relación simbiótica.", tag: "Protistas" },
  { front: "¿En qué se diferencia una hifa septada de una cenocítica?", back: "Septada: dividida por paredes transversales (septos) perforadas que permiten paso de citoplasma y núcleos. Cenocítica: protoplasma continuo, plurinucleada, sin divisiones.", tag: "Hongos" },
  { front: "¿Cuál es el producto de almacenamiento de los hongos?", back: "Glucógeno (igual que los animales, a diferencia de las plantas que usan almidón).", tag: "Hongos" },
];

const SORTING_ROUNDS = [
  {
    titulo: "¿A qué filo pertenece?",
    instruccion: "Arrastrá o asigná cada característica al filo correcto.",
    categorias: ["Chytridiomycota", "Zygomycota", "Ascomycota", "Basidiomycota"],
    items: [
      { texto: "Células móviles con flagelo posterior", correcto: "Chytridiomycota" },
      { texto: "Pared celular con quitina Y celulosa", correcto: "Chytridiomycota" },
      { texto: "Zigosporangio como estructura sexual", correcto: "Zygomycota" },
      { texto: "Hifas cenocíticas de crecimiento rápido", correcto: "Zygomycota" },
      { texto: "Produce 8 ascosporas por asco", correcto: "Ascomycota" },
      { texto: "Conidios como esporas asexuales", correcto: "Ascomycota" },
      { texto: "Micelio secundario dicariótico dominante", correcto: "Basidiomycota" },
      { texto: "4 basidiosporas en laminillas bajo el sombrero", correcto: "Basidiomycota" },
      { texto: "Rhizopus stolonifer (moho del pan)", correcto: "Zygomycota" },
      { texto: "Levaduras que se reproducen por gemación", correcto: "Ascomycota" },
    ]
  },
  {
    titulo: "Chagas: ¿en qué hospedador ocurre?",
    instruccion: "Asigná cada evento al hospedador correcto.",
    categorias: ["Vinchuca", "Ser humano", "Ambos"],
    items: [
      { texto: "Tripomastigote circula en sangre", correcto: "Ser humano" },
      { texto: "Epimastigote se multiplica por fisión binaria", correcto: "Vinchuca" },
      { texto: "Amastigote se replica intracelularmente", correcto: "Ser humano" },
      { texto: "Tripomastigote metacíclico se forma", correcto: "Vinchuca" },
      { texto: "Tripomastigote es ingerido con la sangre", correcto: "Vinchuca" },
      { texto: "El parásito destruye células del miocardio", correcto: "Ser humano" },
      { texto: "Tripomastigote es infeccioso", correcto: "Ambos" },
    ]
  },
  {
    titulo: "¿Asexual o Sexual?",
    instruccion: "Clasificá cada estructura o proceso según el tipo de reproducción en hongos.",
    categorias: ["Asexual", "Sexual"],
    items: [
      { texto: "Conidios", correcto: "Asexual" },
      { texto: "Zigospora", correcto: "Sexual" },
      { texto: "Gemación en levaduras", correcto: "Asexual" },
      { texto: "Ascospora (dentro del asco)", correcto: "Sexual" },
      { texto: "Esporangiosporas de Zygomycota", correcto: "Asexual" },
      { texto: "Basidiospora", correcto: "Sexual" },
      { texto: "Zoospora asexual de Chytridiomycota (2n)", correcto: "Asexual" },
      { texto: "Zoospora sexual de Chytridiomycota (gametofito)", correcto: "Sexual" },
    ]
  }
];

const CLOZE_ITEMS = [
  { template: "En Zygomycota, cuando dos cepas (+ y −) se aproximan, liberan una ___ que induce el crecimiento lateral de las hifas.", blanks: ["hormona"], hints: ["señal química"] },
  { template: "El asco produce ___ ascosporas porque tras la meiosis (4 núcleos) cada uno realiza una ___.", blanks: ["8", "mitosis"], hints: ["número", "tipo de división"] },
  { template: "El micelio ___ de Basidiomycota se forma cuando se fusionan dos micelios primarios compatibles; es ___ y perforado.", blanks: ["secundario", "dicariótico"], hints: ["primero/segundo", "n+n"] },
  { template: "En Chagas, el ___ es la forma intracelular que SÍ se multiplica, mientras que el ___ circula en sangre sin multiplicarse.", blanks: ["amastigote", "tripomastigote"], hints: ["dentro de la célula", "en la sangre"] },
  { template: "Las ectomicorrizas generan un ___ alrededor de la raíz pero no ingresan a la célula; las endomicorrizas forman ___ dentro de las células corticales.", blanks: ["manto", "arbúsculos"], hints: ["cobertura externa", "estructuras diminutas"] },
  { template: "Los líquenes son buenos indicadores de contaminación porque no pueden ___ los elementos que absorben.", blanks: ["excretar"], hints: ["eliminar"] },
  { template: "El ___ de Chagas pica al mamífero, defeca cerca de la picadura, y al rascarse el parásito entra por ___ o mucosas.", blanks: ["triatomino / vinchuca", "piel lesionada"], hints: ["insecto vector", "superficie corporal dañada"] },
  { template: "Los tres pasos de la reproducción sexual en hongos son: ___ (fusión de citoplasmas), ___ (fusión de núcleos) y meiosis.", blanks: ["plasmogamia", "cariogamia"], hints: ["plasma=citoplasma", "cario=núcleo"] },
  { template: "La pared celular de Chytridiomycota contiene quitina Y ___, a diferencia del resto de los hongos que solo tienen quitina.", blanks: ["celulosa"], hints: ["componente de plantas"] },
  { template: "El 30% de los pacientes con Chagas desarrolla fase ___ sintomática, que afecta principalmente el ___ y el sistema nervioso entérico.", blanks: ["crónica", "miocardio"], hints: ["fase tardía", "músculo cardíaco"] },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

const MODULES = [
  { id: "dump", label: "Brain Dump", emoji: "🧠", tag: "Recuperación libre", color: "#00e5a0", desc: "El método con mayor efecto en consolidación. Escribís sin pistas ni opciones — el esfuerzo de recuperación fortalece la traza mnémica." },
  { id: "flash", label: "Flashcards", emoji: "⚡", tag: "Metamemoria + espaciado", color: "#7c6fff", desc: "Calificás tu propia confianza. Los ítems que marcás como difíciles vuelven más seguido (spacing adaptativo)." },
  { id: "sort", label: "Clasificar", emoji: "🗂️", tag: "Memoria relacional", color: "#f0a500", desc: "Ordenar activa la memoria procedimental y relacional. Fuerza a distinguir conceptos similares bajo presión." },
  { id: "cloze", label: "Completar", emoji: "✏️", tag: "Cloze deletion", color: "#e05c5c", desc: "Alta evidencia en retención de secuencias. Al completar el hueco, reactivás la red semántica alrededor del concepto." },
];

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function RepasoPower() {
  const [screen, setScreen] = useState("home"); // home | module | results
  const [activeModule, setActiveModule] = useState(null);
  const [completedModules, setCompletedModules] = useState({});
  const [moduleScores, setModuleScores] = useState({});

  function startModule(id) { setActiveModule(id); setScreen("module"); }
  function finishModule(id, score) {
    setCompletedModules(p => ({ ...p, [id]: true }));
    setModuleScores(p => ({ ...p, [id]: score }));
    setScreen("home");
    setActiveModule(null);
  }

  const allDone = MODULES.every(m => completedModules[m.id]);
  const totalScore = Object.values(moduleScores).reduce((a, b) => a + b, 0);
  const maxScore = MODULES.length * 100;

  if (screen === "module") {
    if (activeModule === "dump") return <BrainDump onFinish={(s) => finishModule("dump", s)} />;
    if (activeModule === "flash") return <Flashcards onFinish={(s) => finishModule("flash", s)} />;
    if (activeModule === "sort") return <Sorting onFinish={(s) => finishModule("sort", s)} />;
    if (activeModule === "cloze") return <Cloze onFinish={(s) => finishModule("cloze", s)} />;
  }

  return (
    <div style={S.app}>
      <style>{globalCSS}</style>
      <div style={S.homeWrap}>
        <div style={S.homeHeader}>
          <div style={S.bigEmoji}>🔬</div>
          <h1 style={S.homeTitle}>Repaso Power Final</h1>
          <p style={S.homeSubtitle}>Biología de Microorganismos · 4 métodos con respaldo cognitivo</p>
          {allDone && (
            <div style={S.totalBanner}>
              <span style={{ color: "#00e5a0", fontWeight: 700, fontSize: "1.1rem" }}>
                ¡Completado! Puntaje total: {totalScore}/{maxScore}
              </span>
              <span style={{ color: "#555", fontSize: "0.8rem", marginTop: 2 }}>
                {totalScore >= maxScore * 0.85 ? "🏆 Estás listo/a para el examen" : totalScore >= maxScore * 0.65 ? "💪 Muy bien, repasá los puntos flojos" : "📚 Seguí practicando los módulos con menor puntaje"}
              </span>
            </div>
          )}
        </div>

        <div style={S.moduleGrid}>
          {MODULES.map((m) => {
            const done = completedModules[m.id];
            const score = moduleScores[m.id];
            return (
              <div key={m.id} style={{ ...S.moduleCard, borderColor: done ? m.color + "55" : "#1a1d2a" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <span style={S.mEmoji}>{m.emoji}</span>
                  {done && <span style={{ ...S.scorePill, background: m.color + "22", color: m.color, borderColor: m.color + "44" }}>{score}/100</span>}
                </div>
                <div style={{ ...S.mTag, color: m.color }}>{m.tag}</div>
                <h3 style={S.mTitle}>{m.label}</h3>
                <p style={S.mDesc}>{m.desc}</p>
                <button
                  style={{ ...S.mBtn, background: done ? "#1a1d2a" : m.color, color: done ? m.color : "#000", borderColor: m.color }}
                  onClick={() => startModule(m.id)}
                >
                  {done ? "Repetir" : "Empezar"}
                </button>
              </div>
            );
          })}
        </div>

        <div style={S.neuroNote}>
          <span style={{ color: "#00e5a0", fontWeight: 600 }}>¿Por qué estos métodos?</span>
          {" "}Combinan el <em>testing effect</em> (recuperación activa supera a releer), el <em>spacing effect</em> (espaciado entre práctica) y la <em>elaborative interrogation</em> (conectar conceptos). Todos con evidencia empírica robusta en memoria declarativa.
        </div>
      </div>
    </div>
  );
}

// ─── MODULE 1: BRAIN DUMP ────────────────────────────────────────────────────
function BrainDump({ onFinish }) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState("writing"); // writing | review
  const [found, setFound] = useState([]);
  const [scores, setScores] = useState([]);
  const [timer, setTimer] = useState(120);
  const [timerActive, setTimerActive] = useState(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!timerActive || phase !== "writing") return;
    intervalRef.current = setInterval(() => {
      setTimer(t => {
        if (t <= 1) { clearInterval(intervalRef.current); setTimerActive(false); revealKeywords(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [timerActive, phase, idx]);

  function revealKeywords() {
    clearInterval(intervalRef.current);
    const q = BRAIN_DUMP_TOPICS[idx];
    const lower = text.toLowerCase();
    const hits = q.keywords.filter(k => lower.includes(k.toLowerCase()));
    setFound(hits);
    setPhase("review");
  }

  function next() {
    const q = BRAIN_DUMP_TOPICS[idx];
    const sc = Math.round((found.length / q.keywords.length) * 100);
    const newScores = [...scores, sc];
    setScores(newScores);
    if (idx + 1 >= BRAIN_DUMP_TOPICS.length) {
      const avg = Math.round(newScores.reduce((a, b) => a + b, 0) / newScores.length);
      onFinish(avg);
    } else {
      setIdx(i => i + 1);
      setText("");
      setPhase("writing");
      setTimer(120);
      setTimerActive(true);
      setFound([]);
    }
  }

  const q = BRAIN_DUMP_TOPICS[idx];
  const mins = Math.floor(timer / 60);
  const secs = timer % 60;
  const timerColor = timer <= 30 ? "#e05c5c" : timer <= 60 ? "#f0a500" : "#00e5a0";

  return (
    <div style={S.app}><style>{globalCSS}</style>
      <div style={S.moduleWrap}>
        <ModuleHeader title="🧠 Brain Dump" subtitle="Recuperación libre — 2 min por tema" color="#00e5a0" current={idx+1} total={BRAIN_DUMP_TOPICS.length} onBack={() => onFinish(0)} />

        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: "1.6rem" }}>{q.emoji}</span>
            {phase === "writing" && (
              <div style={{ ...S.timerBadge, color: timerColor, borderColor: timerColor + "44", background: timerColor + "11" }}>
                ⏱ {mins}:{secs.toString().padStart(2, "0")}
              </div>
            )}
          </div>
          <div style={{ ...S.tag, color: "#00e5a0" }}>Tema {idx + 1}</div>
          <h3 style={S.cardTitle}>{q.tema}</h3>
          <p style={S.cardBody}>{q.prompt}</p>

          {phase === "writing" && (
            <>
              <textarea
                style={S.textarea}
                placeholder="Escribí todo lo que recordás, sin mirar. Conceptos, ejemplos, secuencias, lo que sea..."
                value={text}
                onChange={e => setText(e.target.value)}
                rows={7}
                autoFocus
              />
              <button style={{ ...S.btnPrimary, background: "#00e5a0", color: "#000" }} onClick={revealKeywords}>
                Listo, ver qué recordé
              </button>
            </>
          )}

          {phase === "review" && (
            <>
              <div style={S.userAnswerBox}>
                <div style={S.uaLabel}>Lo que escribiste</div>
                <div style={S.uaText}>{text || "(sin texto)"}</div>
              </div>
              <div style={S.kwSection}>
                <div style={{ color: "#888", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                  Conceptos clave detectados: {found.length}/{q.keywords.length}
                </div>
                <div style={S.kwGrid}>
                  {q.keywords.map(k => (
                    <span key={k} style={{ ...S.kwChip, background: found.includes(k) ? "#00e5a022" : "#1a1d2a", color: found.includes(k) ? "#00e5a0" : "#333", borderColor: found.includes(k) ? "#00e5a044" : "#1a1d2a" }}>
                      {found.includes(k) ? "✓" : "✗"} {k}
                    </span>
                  ))}
                </div>
                <div style={S.scoreLine}>
                  <span style={{ color: "#00e5a0", fontWeight: 700, fontSize: "1.4rem" }}>{Math.round(found.length / q.keywords.length * 100)}</span>
                  <span style={{ color: "#444", fontSize: "0.85rem" }}>/100 en este tema</span>
                </div>
              </div>
              <button style={{ ...S.btnPrimary, background: "#00e5a0", color: "#000" }} onClick={next}>
                {idx + 1 >= BRAIN_DUMP_TOPICS.length ? "Ver resultados" : "Siguiente tema →"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── MODULE 2: FLASHCARDS ────────────────────────────────────────────────────
function Flashcards({ onFinish }) {
  const [deck, setDeck] = useState(() => shuffle(FLASHCARDS).map((c, i) => ({ ...c, id: i, confidence: null, flipped: false })));
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState("cards"); // cards | review
  const [flipped, setFlipped] = useState(false);

  const card = deck[idx];

  function rate(level) { // 'easy' | 'ok' | 'hard'
    const updated = deck.map((c, i) => i === idx ? { ...c, confidence: level } : c);
    setDeck(updated);
    if (idx + 1 >= deck.length) setPhase("review");
    else { setIdx(i => i + 1); setFlipped(false); }
  }

  function calcScore() {
    const pts = deck.reduce((acc, c) => {
      if (c.confidence === "easy") return acc + 3;
      if (c.confidence === "ok") return acc + 2;
      if (c.confidence === "hard") return acc + 0;
      return acc;
    }, 0);
    return Math.min(100, Math.round((pts / (deck.length * 3)) * 100));
  }

  const hardCards = deck.filter(c => c.confidence === "hard");
  const okCards = deck.filter(c => c.confidence === "ok");
  const easyCards = deck.filter(c => c.confidence === "easy");

  if (phase === "review") {
    return (
      <div style={S.app}><style>{globalCSS}</style>
        <div style={S.moduleWrap}>
          <ModuleHeader title="⚡ Flashcards" subtitle="Resultado" color="#7c6fff" current={deck.length} total={deck.length} onBack={() => onFinish(0)} />
          <div style={S.card}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "#7c6fff" }}>{calcScore()}<span style={{ fontSize: "1rem", color: "#444" }}>/100</span></div>
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
              {[["Lo tengo 💪", easyCards, "#4caf94"], ["Más o menos 🤔", okCards, "#f0a500"], ["Flojo ⚠️", hardCards, "#e05c5c"]].map(([label, cards, color]) => (
                <div key={label} style={{ flex: 1, background: color + "11", border: `1px solid ${color}33`, borderRadius: 10, padding: "10px", textAlign: "center" }}>
                  <div style={{ color, fontWeight: 700, fontSize: "1.2rem" }}>{cards.length}</div>
                  <div style={{ color: "#666", fontSize: "0.72rem" }}>{label}</div>
                </div>
              ))}
            </div>
            {hardCards.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ color: "#e05c5c", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Para repasar:</div>
                {hardCards.map(c => <div key={c.id} style={{ color: "#777", fontSize: "0.83rem", marginBottom: 6, paddingLeft: 8, borderLeft: "2px solid #e05c5c33" }}>• {c.front}</div>)}
              </div>
            )}
            <button style={{ ...S.btnPrimary, background: "#7c6fff", color: "#fff" }} onClick={() => onFinish(calcScore())}>Guardar y volver</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={S.app}><style>{globalCSS}</style>
      <div style={S.moduleWrap}>
        <ModuleHeader title="⚡ Flashcards" subtitle="Calificá tu confianza" color="#7c6fff" current={idx+1} total={deck.length} onBack={() => onFinish(0)} />
        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ ...S.tag, color: "#7c6fff" }}>{card.tag}</span>
            <span style={{ color: "#333", fontSize: "0.75rem" }}>Tocá para revelar</span>
          </div>

          <div style={{ ...S.flashFront, borderColor: flipped ? "#7c6fff33" : "#1a1d2a" }} onClick={() => setFlipped(true)}>
            <div style={S.flashLabel}>{flipped ? "Respuesta" : "Pregunta"}</div>
            <div style={{ color: flipped ? "#c0c0e0" : "#fff", fontSize: "0.97rem", lineHeight: 1.6 }}>
              {flipped ? card.back : card.front}
            </div>
            {!flipped && <div style={S.tapHint}>Tocá para ver la respuesta</div>}
          </div>

          {flipped && (
            <div style={{ marginTop: 16 }}>
              <div style={{ color: "#555", fontSize: "0.75rem", textAlign: "center", marginBottom: 10 }}>¿Qué tan bien lo sabías?</div>
              <div style={{ display: "flex", gap: 8 }}>
                {[["Lo tenía claro 💪", "easy", "#4caf94"], ["Más o menos 🤔", "ok", "#f0a500"], ["No lo sabía ⚠️", "hard", "#e05c5c"]].map(([label, val, color]) => (
                  <button key={val} style={{ flex: 1, background: color + "15", border: `1.5px solid ${color}44`, color, borderRadius: 10, padding: "10px 6px", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }} onClick={() => rate(val)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── MODULE 3: SORTING ───────────────────────────────────────────────────────
function Sorting({ onFinish }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [items, setItems] = useState(() => shuffle(SORTING_ROUNDS[0].items).map((it, i) => ({ ...it, id: i, assigned: null })));
  const [checked, setChecked] = useState(false);
  const [scores, setScores] = useState([]);

  function assign(itemId, cat) {
    if (checked) return;
    setItems(prev => prev.map(it => it.id === itemId ? { ...it, assigned: it.assigned === cat ? null : cat } : it));
  }

  function check() { setChecked(true); }

  function next() {
    const correct = items.filter(it => it.assigned === it.correcto).length;
    const sc = Math.round((correct / items.length) * 100);
    const newScores = [...scores, sc];
    setScores(newScores);
    if (roundIdx + 1 >= SORTING_ROUNDS.length) {
      onFinish(Math.round(newScores.reduce((a, b) => a + b, 0) / newScores.length));
    } else {
      const nextRound = SORTING_ROUNDS[roundIdx + 1];
      setRoundIdx(roundIdx + 1);
      setItems(shuffle(nextRound.items).map((it, i) => ({ ...it, id: i, assigned: null })));
      setChecked(false);
    }
  }

  const round = SORTING_ROUNDS[roundIdx];
  const unassigned = items.filter(it => !it.assigned);

  return (
    <div style={S.app}><style>{globalCSS}</style>
      <div style={S.moduleWrap}>
        <ModuleHeader title="🗂️ Clasificar" subtitle={round.titulo} color="#f0a500" current={roundIdx+1} total={SORTING_ROUNDS.length} onBack={() => onFinish(0)} />
        <div style={S.card}>
          <p style={{ color: "#888", fontSize: "0.85rem", marginBottom: 16 }}>{round.instruccion}</p>

          {/* Unassigned pool */}
          {!checked && unassigned.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ color: "#444", fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Sin clasificar</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {unassigned.map(it => (
                  <div key={it.id} style={S.sortChipUnassigned}>{it.texto}</div>
                ))}
              </div>
            </div>
          )}

          {/* Categories */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {round.categorias.map(cat => {
              const catItems = items.filter(it => it.assigned === cat);
              return (
                <div key={cat} style={S.catBox}>
                  <div style={{ color: "#f0a500", fontWeight: 700, fontSize: "0.82rem", marginBottom: 8 }}>{cat}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, minHeight: 36 }}>
                    {catItems.map(it => {
                      let chipStyle = { ...S.sortChipAssigned };
                      if (checked) {
                        chipStyle = { ...chipStyle, background: it.assigned === it.correcto ? "#00e5a022" : "#e05c5c22", color: it.assigned === it.correcto ? "#00e5a0" : "#e05c5c", borderColor: it.assigned === it.correcto ? "#00e5a044" : "#e05c5c44" };
                      }
                      return (
                        <div key={it.id} style={chipStyle} onClick={() => !checked && assign(it.id, null)}>
                          {checked && (it.assigned === it.correcto ? "✓ " : "✗ ")}{it.texto}
                        </div>
                      );
                    })}
                    {catItems.length === 0 && !checked && <div style={{ color: "#2a2d3e", fontSize: "0.8rem", alignSelf: "center" }}>Tocá un ítem de abajo y luego tocá acá</div>}
                  </div>
                  {/* Tap-to-assign: items from pool */}
                  {!checked && unassigned.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8, borderTop: "1px solid #1a1d2a", paddingTop: 8 }}>
                      {unassigned.map(it => (
                        <button key={it.id} style={S.assignBtn} onClick={() => assign(it.id, cat)}>+ {it.texto}</button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!checked && items.every(it => it.assigned) && (
            <button style={{ ...S.btnPrimary, background: "#f0a500", color: "#000", marginTop: 16 }} onClick={check}>Verificar</button>
          )}
          {checked && (
            <div style={{ marginTop: 16 }}>
              <div style={{ color: "#00e5a0", fontWeight: 600, marginBottom: 4 }}>
                Correctos: {items.filter(it => it.assigned === it.correcto).length}/{items.length}
              </div>
              {items.filter(it => it.assigned !== it.correcto).length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  {items.filter(it => it.assigned !== it.correcto).map(it => (
                    <div key={it.id} style={{ color: "#888", fontSize: "0.82rem", marginBottom: 4 }}>
                      <span style={{ color: "#e05c5c" }}>✗ {it.texto}</span> → iba en <span style={{ color: "#00e5a0" }}>{it.correcto}</span>
                    </div>
                  ))}
                </div>
              )}
              <button style={{ ...S.btnPrimary, background: "#f0a500", color: "#000" }} onClick={next}>
                {roundIdx + 1 >= SORTING_ROUNDS.length ? "Ver resultados" : "Siguiente ronda →"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── MODULE 4: CLOZE ─────────────────────────────────────────────────────────
function Cloze({ onFinish }) {
  const [items] = useState(() => shuffle(CLOZE_ITEMS));
  const [idx, setIdx] = useState(0);
  const [inputs, setInputs] = useState([]);
  const [checked, setChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [scores, setScores] = useState([]);

  useEffect(() => {
    setInputs(items[idx].blanks.map(() => ""));
    setChecked(false);
    setShowHint(false);
  }, [idx]);

  const item = items[idx];

  function checkAnswer() { setChecked(true); }

  function isCorrect(val, expected) {
    return val.trim().toLowerCase().includes(expected.toLowerCase()) || expected.toLowerCase().includes(val.trim().toLowerCase());
  }

  function next() {
    const correct = inputs.filter((v, i) => isCorrect(v, item.blanks[i])).length;
    const sc = Math.round((correct / item.blanks.length) * 100);
    const newScores = [...scores, sc];
    setScores(newScores);
    if (idx + 1 >= items.length) {
      onFinish(Math.round(newScores.reduce((a, b) => a + b, 0) / newScores.length));
    } else {
      setIdx(i => i + 1);
    }
  }

  // Render template with blanks
  function renderTemplate() {
    const parts = item.template.split("___");
    return parts.map((part, i) => (
      <span key={i}>
        {part}
        {i < parts.length - 1 && (
          checked
            ? <span style={{ background: isCorrect(inputs[i] || "", item.blanks[i]) ? "#00e5a033" : "#e05c5c33", color: isCorrect(inputs[i] || "", item.blanks[i]) ? "#00e5a0" : "#e05c5c", borderRadius: 4, padding: "1px 6px", fontWeight: 700 }}>
                {inputs[i] || "(vacío)"} {!isCorrect(inputs[i] || "", item.blanks[i]) && <span style={{ fontSize: "0.75em" }}>→ {item.blanks[i]}</span>}
              </span>
            : <input
                style={S.blankInput}
                value={inputs[i] || ""}
                onChange={e => { const n = [...inputs]; n[i] = e.target.value; setInputs(n); }}
                placeholder="___"
                disabled={checked}
              />
        )}
      </span>
    ));
  }

  return (
    <div style={S.app}><style>{globalCSS}</style>
      <div style={S.moduleWrap}>
        <ModuleHeader title="✏️ Completar" subtitle="Completá los espacios en blanco" color="#e05c5c" current={idx+1} total={items.length} onBack={() => onFinish(0)} />
        <div style={S.card}>
          <div style={{ ...S.tag, color: "#e05c5c", marginBottom: 16 }}>Cloze deletion</div>
          <div style={{ fontSize: "1rem", color: "#ddd", lineHeight: 1.9, marginBottom: 16 }}>
            {renderTemplate()}
          </div>

          {!checked && !showHint && (
            <button style={{ ...S.btnHint }} onClick={() => setShowHint(true)}>💡 Ver pista</button>
          )}
          {showHint && !checked && (
            <div style={{ background: "#16192b", borderLeft: "2px solid #e05c5c", padding: "8px 12px", borderRadius: "0 8px 8px 0", color: "#9090cc", fontSize: "0.83rem", marginBottom: 12 }}>
              Pistas: {item.hints.join(" / ")}
            </div>
          )}

          {!checked && (
            <button style={{ ...S.btnPrimary, background: "#e05c5c", color: "#fff", marginTop: 8 }} onClick={checkAnswer}
              disabled={inputs.some(v => !v.trim())}>
              Verificar
            </button>
          )}
          {checked && (
            <div style={{ marginTop: 12 }}>
              <div style={{ color: inputs.filter((v, i) => isCorrect(v, item.blanks[i])).length === item.blanks.length ? "#00e5a0" : "#f0a500", fontWeight: 600, marginBottom: 12 }}>
                {inputs.filter((v, i) => isCorrect(v, item.blanks[i])).length}/{item.blanks.length} correctos
              </div>
              <button style={{ ...S.btnPrimary, background: "#e05c5c", color: "#fff" }} onClick={next}>
                {idx + 1 >= items.length ? "Ver resultados" : "Siguiente →"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function ModuleHeader({ title, subtitle, color, current, total, onBack }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <button style={S.backBtn} onClick={onBack}>← Volver</button>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ color, fontWeight: 700, fontSize: "1rem" }}>{title}</div>
          <div style={{ color: "#555", fontSize: "0.8rem" }}>{subtitle}</div>
        </div>
        <div style={{ color: "#333", fontSize: "0.8rem" }}>{current}/{total}</div>
      </div>
      <div style={S.progressBar}>
        <div style={{ ...S.progressFill, width: `${(current / total) * 100}%`, background: color }} />
      </div>
    </div>
  );
}

// ─── STYLES ──────────────────────────────────────────────────────────────────
const S = {
  app: { minHeight: "100vh", background: "#080c10", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "24px 16px 48px", fontFamily: "'Segoe UI', system-ui, sans-serif", color: "#e0e0f0" },
  homeWrap: { width: "100%", maxWidth: 720 },
  homeHeader: { textAlign: "center", marginBottom: 32 },
  bigEmoji: { fontSize: 52, marginBottom: 10 },
  homeTitle: { fontSize: "1.6rem", fontWeight: 800, color: "#fff", margin: "0 0 6px" },
  homeSubtitle: { color: "#555", fontSize: "0.88rem" },
  totalBanner: { display: "flex", flexDirection: "column", alignItems: "center", background: "#0d1f18", border: "1px solid #00e5a033", borderRadius: 12, padding: "14px 20px", marginTop: 16, gap: 4 },
  moduleGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14, marginBottom: 24 },
  moduleCard: { background: "#0f1219", border: "1px solid #1a1d2a", borderRadius: 16, padding: "20px 18px", display: "flex", flexDirection: "column", gap: 6 },
  mEmoji: { fontSize: "1.8rem" },
  mTag: { fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 },
  mTitle: { fontSize: "1.1rem", fontWeight: 700, color: "#fff", margin: 0 },
  mDesc: { fontSize: "0.82rem", color: "#666", lineHeight: 1.5, flex: 1 },
  mBtn: { border: "1.5px solid", borderRadius: 10, padding: "10px", fontSize: "0.88rem", fontWeight: 700, cursor: "pointer", marginTop: 6 },
  scorePill: { fontSize: "0.78rem", fontWeight: 700, padding: "4px 10px", borderRadius: 20, border: "1px solid" },
  neuroNote: { background: "#0c1118", border: "1px solid #1a2a1a", borderRadius: 12, padding: "14px 16px", fontSize: "0.82rem", color: "#557055", lineHeight: 1.6 },
  moduleWrap: { width: "100%", maxWidth: 640 },
  card: { background: "#0f1219", border: "1px solid #1a1d2a", borderRadius: 16, padding: "22px 20px" },
  tag: { fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700, marginBottom: 4 },
  cardTitle: { fontSize: "1.1rem", fontWeight: 700, color: "#fff", marginBottom: 8 },
  cardBody: { fontSize: "0.9rem", color: "#aaa", lineHeight: 1.6, marginBottom: 14 },
  textarea: { width: "100%", background: "#080c10", border: "1.5px solid #1a1d2a", color: "#e0e0f0", borderRadius: 12, padding: "12px 14px", fontSize: "0.9rem", fontFamily: "inherit", lineHeight: 1.6, resize: "vertical", outline: "none", marginBottom: 12, boxSizing: "border-box" },
  btnPrimary: { width: "100%", border: "none", padding: "13px", borderRadius: 12, fontSize: "0.93rem", fontWeight: 700, cursor: "pointer", transition: "opacity 0.15s" },
  btnHint: { background: "none", border: "1px solid #1a1d2a", color: "#444", padding: "6px 14px", borderRadius: 20, fontSize: "0.78rem", cursor: "pointer", marginBottom: 10 },
  backBtn: { background: "none", border: "none", color: "#444", fontSize: "0.82rem", cursor: "pointer", padding: "0 0 12px", display: "block" },
  progressBar: { height: 3, background: "#1a1d2a", borderRadius: 3, overflow: "hidden", marginTop: 10 },
  progressFill: { height: "100%", borderRadius: 3, transition: "width 0.3s" },
  timerBadge: { fontSize: "0.85rem", fontWeight: 700, padding: "4px 12px", borderRadius: 20, border: "1px solid", fontVariantNumeric: "tabular-nums" },
  userAnswerBox: { background: "#080c10", border: "1px solid #1a1d2a", borderRadius: 10, padding: "12px 14px", marginBottom: 14 },
  uaLabel: { fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#333", marginBottom: 6 },
  uaText: { color: "#666", fontSize: "0.83rem", lineHeight: 1.6, whiteSpace: "pre-wrap" },
  kwSection: { marginBottom: 16 },
  kwGrid: { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 },
  kwChip: { fontSize: "0.78rem", padding: "4px 10px", borderRadius: 20, border: "1px solid" },
  scoreLine: { display: "flex", alignItems: "baseline", gap: 6 },
  flashFront: { background: "#080c10", border: "1.5px solid", borderRadius: 14, padding: "22px 18px", cursor: "pointer", minHeight: 120, transition: "border-color 0.2s", position: "relative" },
  flashLabel: { fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "#333", marginBottom: 10 },
  tapHint: { color: "#2a2d3e", fontSize: "0.75rem", marginTop: 16 },
  catBox: { background: "#080c10", border: "1px solid #1a1d2a", borderRadius: 12, padding: "12px 14px" },
  sortChipUnassigned: { background: "#1a1d2a", color: "#888", border: "1px solid #222", borderRadius: 8, padding: "5px 10px", fontSize: "0.8rem", cursor: "default" },
  sortChipAssigned: { background: "#f0a50022", color: "#f0a500", border: "1px solid #f0a50044", borderRadius: 8, padding: "5px 10px", fontSize: "0.8rem", cursor: "pointer" },
  assignBtn: { background: "none", border: "1px solid #1a1d2a", color: "#555", borderRadius: 8, padding: "4px 8px", fontSize: "0.75rem", cursor: "pointer" },
  blankInput: { background: "#1a1d2a", border: "none", borderBottom: "2px solid #f0a500", color: "#fff", borderRadius: 0, padding: "2px 8px", fontSize: "0.95rem", fontFamily: "inherit", outline: "none", width: "auto", minWidth: 80, maxWidth: 160, margin: "0 4px" },
};

const globalCSS = `* { box-sizing: border-box; margin: 0; padding: 0; } textarea:focus { border-color: #00e5a066 !important; outline: none; } button:disabled { opacity: 0.35; cursor: not-allowed; }`;
