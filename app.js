/* app.js — Interfaz del asistente, motor de clasificación e idioma.
 * Las reglas y preguntas viven en rules.js. */

/* ---------- Textos de la interfaz ---------- */
const UI = {
  en: {
    "nav.title": "Medical Device Classifier",
    "intro.eyebrow": "Decree 4725 of 2005 · INVIMA · Colombia",
    "intro.title": "Medical Device Classifier",
    "intro.lead": "Answer a few questions about your device and get its suggested risk class (I, IIa, IIb or III), the rule that applies and a plain-language rationale.",
    "intro.p1": "Covers the 18 classification rules of Article 7.",
    "intro.p2": "When several rules apply, the highest class prevails (Art. 6).",
    "intro.p3": "Takes about 2 minutes. Nothing you enter leaves your browser.",
    "intro.start": "Start classification",
    "intro.scope": "In vitro diagnostic reagents (IVD) are not covered: they follow Decree 3770 of 2004.",
    "wizard.help": "What does this mean?",
    "wizard.back": "← Back",
    "wizard.next": "Next →",
    "wizard.finish": "See result →",
    "wizard.pick": "Select an option to continue.",
    "wizard.multi": "Select at least one option (or “None of these”).",
    "wizard.step": "Question {n}",
    "result.eyebrow": "Suggested risk class",
    "result.decisive": "Decisive rule",
    "result.rule": "Rule",
    "result.why": "Why",
    "result.others": "Other rules that also apply",
    "result.othersNote": "Under Art. 6(d) of the Decree, when several rules apply, the one giving the highest class prevails.",
    "result.answers": "Your answers",
    "result.restart": "Classify another device",
    "result.edit": "← Change answers",
    "result.copy": "Copy summary",
    "result.copied": "Copied ✓",
    "result.ruleText": "What the rule says",
    "disclaimer.title": "Guidance only.",
    "disclaimer.text": "The result is indicative and does not replace INVIMA's evaluation or the manufacturer's own classification justification. Always check the full text of Decree 4725 of 2005 and current regulations.",
    "ref.title": "The 18 rules at a glance",
    "ref.sub": "Summary of Article 7 of Decree 4725 of 2005. Expand a rule to read it.",
    "ref.source": "Source:",
    "ref.sourceLink": "Decree 4725 of 2005, INVIMA legal database",
    "footer.by": "Built by",
    "footer.code": "Source code",
    "copy.header": "Medical device classification — Decree 4725 of 2005 (guidance only)",
    "doc.title": "Medical Device Classifier · Decree 4725 (INVIMA)",
  },
  es: {
    "nav.title": "Clasificador de dispositivos médicos",
    "intro.eyebrow": "Decreto 4725 de 2005 · INVIMA · Colombia",
    "intro.title": "Clasificador de dispositivos médicos",
    "intro.lead": "Responde unas preguntas sobre tu dispositivo y obtén la clase de riesgo sugerida (I, IIa, IIb o III), la regla que aplica y una justificación en lenguaje claro.",
    "intro.p1": "Cubre las 18 reglas de clasificación del Artículo 7.",
    "intro.p2": "Si aplican varias reglas, prevalece la de clase más alta (Art. 6).",
    "intro.p3": "Toma unos 2 minutos. Nada de lo que ingresas sale de tu navegador.",
    "intro.start": "Iniciar clasificación",
    "intro.scope": "No cubre reactivos de diagnóstico in vitro (IVD): estos se rigen por el Decreto 3770 de 2004.",
    "wizard.help": "¿Qué significa esto?",
    "wizard.back": "← Atrás",
    "wizard.next": "Siguiente →",
    "wizard.finish": "Ver resultado →",
    "wizard.pick": "Elige una opción para continuar.",
    "wizard.multi": "Marca al menos una opción (o “Ninguna de estas”).",
    "wizard.step": "Pregunta {n}",
    "result.eyebrow": "Clase de riesgo sugerida",
    "result.decisive": "Regla determinante",
    "result.rule": "Regla",
    "result.why": "Por qué",
    "result.others": "Otras reglas que también aplican",
    "result.othersNote": "Según el Art. 6 literal d) del Decreto, si aplican varias reglas prevalece la que asigne la clase más alta.",
    "result.answers": "Tus respuestas",
    "result.restart": "Clasificar otro dispositivo",
    "result.edit": "← Cambiar respuestas",
    "result.copy": "Copiar resumen",
    "result.copied": "Copiado ✓",
    "result.ruleText": "Qué dice la regla",
    "disclaimer.title": "Resultado orientativo.",
    "disclaimer.text": "No reemplaza la evaluación del INVIMA ni la justificación de clasificación del fabricante. Consulta siempre el texto completo del Decreto 4725 de 2005 y la normativa vigente.",
    "ref.title": "Las 18 reglas en resumen",
    "ref.sub": "Resumen del Artículo 7 del Decreto 4725 de 2005. Despliega una regla para leerla.",
    "ref.source": "Fuente:",
    "ref.sourceLink": "Decreto 4725 de 2005, Normograma INVIMA",
    "footer.by": "Hecho por",
    "footer.code": "Código fuente",
    "copy.header": "Clasificación de dispositivo médico — Decreto 4725 de 2005 (orientativa)",
    "doc.title": "Clasificador de dispositivos médicos · Decreto 4725 (INVIMA)",
  },
};

let lang = "en";
const t = (key) => UI[lang][key] ?? key;
const L = (obj) => (obj ? obj[lang] ?? obj.en : "");
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* ---------- Estado del asistente ---------- */
let answers = {};   // respuestas por id de pregunta
let history = [];   // ids de preguntas visitadas, en orden
let lastResult = null;

const visibleOptions = (q) => q.options.filter((o) => !o.when || o.when(answers));

function nextQuestionAfter(id) {
  const start = id ? QUESTIONS.findIndex((q) => q.id === id) + 1 : 0;
  for (let i = start; i < QUESTIONS.length; i++) {
    const q = QUESTIONS[i];
    if (!q.when || q.when(answers)) return q;
  }
  return null;
}

/* Solo cuentan las respuestas de preguntas realmente visitadas en este recorrido */
function activeAnswers() {
  const a = {};
  history.forEach((id) => {
    const q = QUESTIONS.find((x) => x.id === id);
    let v = answers[id];
    if (q.type === "multi" && Array.isArray(v)) {
      const allowed = visibleOptions(q).map((o) => o.id);
      v = v.filter((x) => allowed.includes(x));
    }
    a[id] = v;
  });
  return a;
}

/* ---------- Motor: Art. 6 literal d) — prevalece la clase más alta ---------- */
function classify(a) {
  const hits = RULES.map((rule) => ({ rule, res: rule.apply(a) })).filter((h) => h.res);
  // Desempate entre reglas de la misma clase: la más específica (número mayor),
  // porque las Reglas 1 y 12 son reglas generales "por defecto".
  hits.sort((x, y) => CLASSES[y.res.cls].rank - CLASSES[x.res.cls].rank || y.rule.n - x.rule.n);
  return { decisive: hits[0], others: hits.slice(1), answers: a };
}

/* ---------- Render de preguntas ---------- */
function showSection(name) {
  ["intro", "wizard", "result"].forEach((s) => ($(s).hidden = s !== name));
  if (name === "intro") $("intro").hidden = false;
}

function renderQuestion() {
  const id = history[history.length - 1];
  const q = QUESTIONS.find((x) => x.id === id);
  const opts = visibleOptions(q);

  $("qSection").textContent = `${t("wizard.step").replace("{n}", history.length)} · ${L(q.section)}`;
  $("qText").textContent = L(q.text);
  $("qHelpWrap").hidden = !q.help;
  $("qHelp").textContent = L(q.help);
  $("qHint").hidden = true;

  const current = answers[q.id];
  const type = q.type === "multi" ? "checkbox" : "radio";
  $("qOptions").innerHTML = `<legend class="sr-only">${esc(L(q.text))}</legend>` + opts
    .map((o) => {
      const checked = q.type === "multi" ? Array.isArray(current) && current.includes(o.id) : current === o.id;
      return `<label class="option${o.id === "none" ? " option-none" : ""}">
        <input type="${type}" name="opt" value="${o.id}" ${checked ? "checked" : ""} />
        <span>${esc(L(o.label))}</span>
      </label>`;
    })
    .join("");

  // "Ninguna" es excluyente en preguntas de selección múltiple
  if (q.type === "multi") {
    $("qOptions").querySelectorAll("input").forEach((inp) =>
      inp.addEventListener("change", () => {
        if (!inp.checked) return;
        $("qOptions").querySelectorAll("input").forEach((o) => {
          if (inp.value === "none" ? o.value !== "none" : o.value === "none") o.checked = false;
        });
      })
    );
  }

  const isLast = !peekNext(q);
  $("nextBtn").textContent = isLast ? t("wizard.finish") : t("wizard.next");
  $("backBtn").textContent = t("wizard.back");
  updateProgress();
}

/* ¿Habría otra pregunta después, con las respuestas actuales del formulario? */
function peekNext(q) {
  const saved = answers[q.id];
  answers[q.id] = readForm(q) ?? saved;
  const n = nextQuestionAfter(q.id);
  answers[q.id] = saved;
  return n;
}

function readForm(q) {
  const checked = [...$("qOptions").querySelectorAll("input:checked")].map((i) => i.value);
  if (q.type === "multi") return checked.length ? checked : null;
  return checked[0] ?? null;
}

function updateProgress() {
  // Estimación: preguntas visitadas frente a visitadas + restantes posibles
  let remaining = 0;
  let id = history[history.length - 1];
  let q;
  while ((q = nextQuestionAfter(id))) { remaining++; id = q.id; }
  const pct = Math.round((history.length / (history.length + remaining)) * 100);
  $("progressBar").style.width = `${Math.max(pct, 6)}%`;
}

/* ---------- Render del resultado ---------- */
function renderResult() {
  const res = lastResult;
  const d = res.decisive;
  const cls = CLASSES[d.res.cls];
  const others = res.others
    .map((h) => `<li><span class="pill pill-${h.res.cls}">${esc(L(CLASSES[h.res.cls].name))}</span>
      <div><strong>${t("result.rule")} ${h.rule.n} · ${esc(L(h.rule.title))}</strong><p>${esc(L(h.res.why))}</p></div></li>`)
    .join("");

  const answerRows = history
    .map((id) => {
      const q = QUESTIONS.find((x) => x.id === id);
      const v = res.answers[id];
      const ids = Array.isArray(v) ? v : [v];
      const labels = ids.map((x) => L(q.options.find((o) => o.id === x)?.label)).filter(Boolean);
      return `<li><span>${esc(L(q.text))}</span><strong>${esc(labels.join(" · "))}</strong></li>`;
    })
    .join("");

  $("resultCard").innerHTML = `
    <div class="result-head cls-${d.res.cls}">
      <p class="result-eyebrow">${t("result.eyebrow")}</p>
      <p class="result-class">${esc(L(cls.name))}</p>
      <p class="result-level">${esc(L(cls.level))}</p>
      <p class="result-desc">${esc(L(cls.desc))}</p>
    </div>
    <div class="result-body">
      <h3>${t("result.decisive")}</h3>
      <p class="decisive-rule">${t("result.rule")} ${d.rule.n} · ${esc(L(d.rule.title))}
        <span class="rule-group">${esc(L(d.rule.group))}</span></p>
      <p class="why"><strong>${t("result.why")}:</strong> ${esc(L(d.res.why))}</p>
      <details class="rule-text"><summary>${t("result.ruleText")}</summary><p>${esc(L(d.rule.summary))}</p></details>
      ${others ? `<h3>${t("result.others")}</h3><ul class="others">${others}</ul><p class="note">${t("result.othersNote")}</p>` : ""}
      <details class="answers"><summary>${t("result.answers")}</summary><ul>${answerRows}</ul></details>
    </div>`;
}

function summaryText() {
  const d = lastResult.decisive;
  const lines = [
    t("copy.header"),
    "",
    `${t("result.eyebrow")}: ${L(CLASSES[d.res.cls].name)} (${L(CLASSES[d.res.cls].level)})`,
    `${t("result.decisive")}: ${t("result.rule")} ${d.rule.n} — ${L(d.rule.title)}`,
    `${t("result.why")}: ${L(d.res.why)}`,
  ];
  if (lastResult.others.length) {
    lines.push("", `${t("result.others")}:`);
    lastResult.others.forEach((h) => lines.push(`- ${t("result.rule")} ${h.rule.n} (${L(CLASSES[h.res.cls].name)}): ${L(h.res.why)}`));
  }
  lines.push("", `${t("disclaimer.title")} ${t("disclaimer.text")}`, location.href.split("#")[0]);
  return lines.join("\n");
}

/* ---------- Referencia de reglas ---------- */
function renderRules() {
  let group = "";
  $("rulesList").innerHTML = RULES.map((rule) => {
    const g = L(rule.group);
    const head = g !== group ? `<h3 class="rules-group">${esc(g)}</h3>` : "";
    group = g;
    return `${head}<details class="rule-item"><summary><span class="rule-n">${rule.n}</span>${esc(L(rule.title))}</summary><p>${esc(L(rule.summary))}</p></details>`;
  }).join("");
}

/* ---------- Idioma ---------- */
function setLang(next) {
  lang = next;
  document.documentElement.lang = lang;
  document.title = t("doc.title");
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-lang]").forEach((s) => s.classList.toggle("active", s.dataset.lang === lang));
  renderRules();
  if (!$("wizard").hidden) renderQuestion();
  if (!$("result").hidden && lastResult) renderResult();
}

/* ---------- Eventos ---------- */
$("startBtn").addEventListener("click", () => {
  answers = {};
  history = [QUESTIONS[0].id];
  showSection("wizard");
  $("intro").hidden = true;
  renderQuestion();
  $("qText").focus();
});

$("qCard").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = history[history.length - 1];
  const q = QUESTIONS.find((x) => x.id === id);
  const v = readForm(q);
  if (v == null) {
    $("qHint").textContent = q.type === "multi" ? t("wizard.multi") : t("wizard.pick");
    $("qHint").hidden = false;
    return;
  }
  answers[q.id] = v;
  const next = nextQuestionAfter(q.id);
  if (next) {
    history.push(next.id);
    renderQuestion();
    $("qText").focus();
  } else {
    lastResult = classify(activeAnswers());
    showSection("result");
    renderResult();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

$("qOptions").addEventListener("change", () => {
  $("qHint").hidden = true;
  const q = QUESTIONS.find((x) => x.id === history[history.length - 1]);
  $("nextBtn").textContent = peekNext(q) ? t("wizard.next") : t("wizard.finish");
});

$("backBtn").addEventListener("click", () => {
  if (history.length > 1) {
    history.pop();
    renderQuestion();
  } else {
    showSection("intro");
  }
});

$("editBtn").addEventListener("click", () => {
  showSection("wizard");
  $("intro").hidden = true;
  renderQuestion();
});

$("restartBtn").addEventListener("click", () => {
  answers = {};
  history = [QUESTIONS[0].id];
  lastResult = null;
  showSection("wizard");
  $("intro").hidden = true;
  renderQuestion();
});

$("copyBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(summaryText());
    $("copyBtn").textContent = t("result.copied");
    setTimeout(() => ($("copyBtn").textContent = t("result.copy")), 1800);
  } catch (_) {
    /* sin acceso al portapapeles: no hacemos nada */
  }
});

$("langToggle").addEventListener("click", () => {
  const next = lang === "es" ? "en" : "es";
  try { localStorage.setItem("langChoice", next); } catch (_) {}
  setLang(next);
});

/* Tema claro / oscuro (oscuro por defecto; misma clave que el portafolio) */
$("themeToggle").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  if (next === "dark") document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
  document.querySelector('meta[name="theme-color"]').content = next === "light" ? "#F7F7F4" : "#141413";
  try { localStorage.setItem("themeChoice", next); } catch (_) {}
});

/* Mismo almacenamiento que el portafolio (mismo dominio): el idioma elegido allí se conserva */
let saved = "en";
try { saved = localStorage.getItem("langChoice") || "en"; } catch (_) {}
setLang(saved === "es" ? "es" : "en");

/* Exponer el motor para pruebas desde la consola */
window.Classifier = { classify, RULES, QUESTIONS, CLASSES };
