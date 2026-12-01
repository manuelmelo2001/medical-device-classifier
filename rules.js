/*
 * rules.js — Reglas de clasificación del Decreto 4725 de 2005 (Colombia), Art. 5, 6 y 7.
 * Classification rules of Colombian Decree 4725 of 2005, Arts. 5, 6 and 7.
 *
 * Este archivo contiene SOLO datos y lógica normativa, para que se pueda revisar
 * sin leer el código de la interfaz:
 *   - CLASSES:   las cuatro clases de riesgo (Art. 5)
 *   - QUESTIONS: las preguntas del asistente y cuándo se muestran
 *   - RULES:     las 18 reglas del Art. 7; cada una devuelve la clase que asigna
 *                o null si no aplica al dispositivo descrito
 *
 * Criterio del Art. 6 literal d): si aplican varias reglas, prevalece la que
 * asigne la clase más alta. Eso se resuelve en app.js (función classify).
 *
 * Fuente verificada: Normograma INVIMA, Decreto 4725 de 2005 (Diario Oficial 46.134).
 * https://normograma.invima.gov.co/normograma/compilacion/docs/decreto_4725_2005.htm
 */

/* ---------- Art. 5 · Clases de riesgo ---------- */
const CLASSES = {
  I: {
    rank: 1,
    name: { en: "Class I", es: "Clase I" },
    level: { en: "Low risk", es: "Riesgo bajo" },
    desc: {
      en: "Subject to general controls. Not intended to protect or sustain life, nor of substantial importance in preventing impairment of human health, and does not present a potential unreasonable risk of illness or injury.",
      es: "Sujeto a controles generales. No destinado a proteger o mantener la vida, ni de importancia especial en la prevención del deterioro de la salud humana, y no representa un riesgo potencial no razonable de enfermedad o lesión.",
    },
  },
  IIa: {
    rank: 2,
    name: { en: "Class IIa", es: "Clase IIa" },
    level: { en: "Moderate risk", es: "Riesgo moderado" },
    desc: {
      en: "Subject to special controls during the manufacturing phase to demonstrate its safety and effectiveness.",
      es: "Sujeto a controles especiales en la fase de fabricación para demostrar su seguridad y efectividad.",
    },
  },
  IIb: {
    rank: 3,
    name: { en: "Class IIb", es: "Clase IIb" },
    level: { en: "High risk", es: "Riesgo alto" },
    desc: {
      en: "Subject to special controls in design and manufacturing to demonstrate its safety and effectiveness.",
      es: "Sujeto a controles especiales en el diseño y fabricación para demostrar su seguridad y efectividad.",
    },
  },
  III: {
    rank: 4,
    name: { en: "Class III", es: "Clase III" },
    level: { en: "Very high risk", es: "Riesgo muy alto" },
    desc: {
      en: "Subject to special controls. Intended to protect or sustain life, or of substantial importance in preventing impairment of human health, or presents a potential risk of illness or injury.",
      es: "Sujeto a controles especiales. Destinado a proteger o mantener la vida, o de uso de importancia sustancial en la prevención del deterioro de la salud humana, o que presenta un riesgo potencial de enfermedad o lesión.",
    },
  },
};

/* Ayudantes para las condiciones (answers = respuestas del usuario) */
const has = (a, q, v) => Array.isArray(a[q]) && a[q].includes(v);
const is = (a, q, v) => a[q] === v;

/* ---------- Preguntas del asistente ----------
 * type: "single" (una opción) o "multi" (varias; "none" es excluyente)
 * when: la pregunta solo se muestra si devuelve true
 * help: definición del Art. 2 u orientación para responder
 */
const QUESTIONS = [
  {
    id: "invasive",
    section: { en: "Invasiveness", es: "Invasividad" },
    type: "single",
    text: {
      en: "Does the device penetrate the body? If so, how?",
      es: "¿El dispositivo penetra en el cuerpo? Si es así, ¿cómo?",
    },
    help: {
      en: "Invasive device: penetrates partly or wholly into the body, through a body orifice or through the body surface. Surgically invasive: enters through the body surface with or in the context of a surgical operation (any invasive device not entering through a natural body orifice counts as surgically invasive). Implantable: intended to be totally introduced into the body, or to replace an epithelial surface or the surface of the eye, by surgical intervention, and to remain in place for at least 30 days.",
      es: "Dispositivo invasivo: penetra parcial o completamente en el interior del cuerpo, por un orificio corporal o a través de la superficie corporal. Invasivo de tipo quirúrgico: penetra a través de la superficie corporal mediante o en el contexto de una intervención quirúrgica (todo invasivo que no entre por un orificio corporal reconocido se trata como quirúrgico). Implantable: diseñado para introducirse totalmente en el cuerpo, o sustituir una superficie epitelial o la superficie ocular, mediante intervención quirúrgica, y permanecer allí al menos 30 días.",
    },
    options: [
      { id: "no", label: { en: "No — non-invasive (e.g. touches only the skin, or does not touch the patient)", es: "No — no invasivo (p. ej. solo toca la piel o no toca al paciente)" } },
      { id: "orifice", label: { en: "Yes, through a natural body orifice (mouth, nose, ear, urethra…)", es: "Sí, por un orificio corporal natural (boca, nariz, oído, uretra…)" } },
      { id: "surgical", label: { en: "Yes, through the body surface (surgically invasive), not implanted", es: "Sí, a través de la superficie corporal (invasivo quirúrgico), sin implantarse" } },
      { id: "implant", label: { en: "Yes, it is implantable (stays in the body 30 days or more)", es: "Sí, es implantable (permanece en el cuerpo 30 días o más)" } },
    ],
  },
  {
    id: "duration",
    section: { en: "Duration of use", es: "Duración del uso" },
    type: "single",
    when: (a) => is(a, "invasive", "orifice") || is(a, "invasive", "surgical"),
    text: {
      en: "How long is it normally in continuous use?",
      es: "¿Cuánto tiempo se usa normalmente de forma continua?",
    },
    help: {
      en: "Definitions from Art. 2 of the Decree: transient = less than 60 minutes; short-term = up to 30 days; long-term (prolonged) = more than 30 days.",
      es: "Definiciones del Art. 2 del Decreto: uso transitorio = menos de 60 minutos; uso a corto plazo = hasta 30 días; uso prolongado = más de 30 días.",
    },
    options: [
      { id: "transient", label: { en: "Transient — less than 60 minutes", es: "Transitorio — menos de 60 minutos" } },
      { id: "short", label: { en: "Short-term — 60 minutes to 30 days", es: "Corto plazo — de 60 minutos a 30 días" } },
      { id: "long", label: { en: "Long-term — more than 30 days", es: "Prolongado — más de 30 días" } },
    ],
  },
  {
    id: "orificeSite",
    section: { en: "Body orifice", es: "Orificio corporal" },
    type: "single",
    when: (a) => is(a, "invasive", "orifice") && (is(a, "duration", "short") || is(a, "duration", "long")),
    text: {
      en: "Is it used only in the oral cavity as far as the pharynx, in the ear canal up to the eardrum, or in the nasal cavity?",
      es: "¿Se usa únicamente en la cavidad oral hasta la faringe, en el conducto auditivo externo hasta el tímpano o en la cavidad nasal?",
    },
    options: [
      { id: "yes", label: { en: "Yes", es: "Sí" } },
      { id: "no", label: { en: "No", es: "No" } },
    ],
  },
  {
    id: "mucosaAbsorb",
    section: { en: "Body orifice", es: "Orificio corporal" },
    type: "single",
    when: (a) => is(a, "invasive", "orifice") && is(a, "duration", "long") && is(a, "orificeSite", "yes"),
    text: {
      en: "Can it be absorbed by the mucous membrane?",
      es: "¿Puede ser absorbido por la membrana mucosa?",
    },
    options: [
      { id: "yes", label: { en: "Yes", es: "Sí" } },
      { id: "no", label: { en: "No", es: "No" } },
    ],
  },
  {
    id: "orificeActive",
    section: { en: "Body orifice", es: "Orificio corporal" },
    type: "single",
    when: (a) => is(a, "invasive", "orifice"),
    text: {
      en: "Is it intended to be connected to an active medical device of Class IIa or higher?",
      es: "¿Está destinado a conectarse a un dispositivo médico activo de Clase IIa o superior?",
    },
    help: {
      en: "For example, a tube or mask connected to a ventilator or to an infusion pump.",
      es: "Por ejemplo, un tubo o una máscara conectados a un ventilador o a una bomba de infusión.",
    },
    options: [
      { id: "yes", label: { en: "Yes", es: "Sí" } },
      { id: "no", label: { en: "No", es: "No" } },
    ],
  },
  {
    id: "reusable",
    section: { en: "Surgically invasive", es: "Invasivo quirúrgico" },
    type: "single",
    when: (a) => is(a, "invasive", "surgical") && is(a, "duration", "transient"),
    text: {
      en: "Is it a reusable surgical instrument?",
      es: "¿Es instrumental quirúrgico reutilizable?",
    },
    help: {
      en: "Art. 2: an instrument intended for surgical use to cut, drill, saw, scratch, scrape, clamp, retract, clip or similar procedures, without connection to any active medical device, and intended to be reused after appropriate procedures (e.g. scalpel handle, forceps, retractor).",
      es: "Art. 2: instrumento destinado a uso quirúrgico para cortar, perforar, cerrar, escarificar, raspar, pinzar, retraer, recortar u otros procedimientos similares, sin conexión a ningún dispositivo médico activo, y que puede volver a utilizarse una vez efectuados los procedimientos pertinentes (p. ej. mango de bisturí, pinzas, separador).",
    },
    options: [
      { id: "yes", label: { en: "Yes", es: "Sí" } },
      { id: "no", label: { en: "No", es: "No" } },
    ],
  },
  {
    id: "surgFlags",
    section: { en: "Surgically invasive", es: "Invasivo quirúrgico" },
    type: "multi",
    when: (a) => is(a, "invasive", "surgical") || is(a, "invasive", "implant"),
    text: {
      en: "Does any of the following apply to the device? Select all that apply.",
      es: "¿Aplica alguna de estas situaciones al dispositivo? Marca todas las que correspondan.",
    },
    help: {
      en: "Central circulatory system: pulmonary arteries, ascending aorta, coronary arteries, common, external and internal carotid arteries, cerebral arteries, brachiocephalic trunk, cardiac veins, pulmonary veins, superior and inferior vena cava. Central nervous system: brain, spinal cord and meninges. “Administer medicines” means the device releases or doses the medicine (e.g. a drug-releasing coating); a catheter that merely channels a medicine does not count.",
      es: "Sistema circulatorio central: arterias pulmonares, aorta ascendente, arterias coronarias, arterias carótidas común, externa e interna, arterias cerebrales, tronco braquiocefálico, venas cordis, venas pulmonares, vena cava superior e inferior. Sistema nervioso central: encéfalo, médula espinal y meninges. “Administrar medicamentos” se refiere a dispositivos que liberan o dosifican el medicamento (p. ej. un recubrimiento que lo libera); un catéter que solo conduce el medicamento no cuenta.",
    },
    options: [
      {
        id: "heartCCS",
        when: (a) => is(a, "duration", "transient") || is(a, "duration", "short"),
        label: {
          en: "It is specifically intended to diagnose, monitor or correct a defect of the heart or the central circulatory system through direct contact",
          es: "Está destinado específicamente a diagnosticar, vigilar o corregir una alteración cardiaca o del sistema circulatorio central por contacto directo",
        },
      },
      {
        id: "cns",
        when: (a) => is(a, "invasive", "surgical") && is(a, "duration", "short"),
        label: { en: "It is specifically intended for direct contact with the central nervous system", es: "Está destinado específicamente a usarse en contacto directo con el sistema nervioso central" },
      },
      {
        id: "heartCNS",
        when: (a) => is(a, "invasive", "implant") || is(a, "duration", "long"),
        label: {
          en: "It is intended for direct contact with the heart, the central circulatory system or the central nervous system",
          es: "Está destinado a usarse en contacto directo con el corazón, el sistema circulatorio central o el sistema nervioso central",
        },
      },
      {
        id: "ionizing",
        when: (a) => is(a, "invasive", "surgical") && (is(a, "duration", "transient") || is(a, "duration", "short")),
        label: { en: "It supplies energy in the form of ionizing radiation", es: "Suministra energía en forma de radiaciones ionizantes" },
      },
      {
        id: "bio",
        label: { en: "It has a biological effect, or is wholly or mainly absorbed by the body", es: "Ejerce un efecto biológico o es absorbido totalmente o en gran parte" },
      },
      {
        id: "drugHazard",
        when: (a) => is(a, "invasive", "surgical") && is(a, "duration", "transient"),
        label: {
          en: "It administers medicines through a delivery system in a potentially hazardous manner, given the mode of application",
          es: "Administra medicamentos mediante un sistema dosificador de forma potencialmente peligrosa, teniendo en cuenta el modo de aplicación",
        },
      },
      {
        id: "chemDrug",
        when: (a) => is(a, "invasive", "implant") || is(a, "duration", "short") || is(a, "duration", "long"),
        label: {
          en: "It is intended to undergo chemical change in the body (except if placed in the teeth), or to administer medicines",
          es: "Está destinado a sufrir modificaciones químicas en el organismo (salvo si se coloca dentro de los dientes) o a administrar medicamentos",
        },
      },
      {
        id: "teeth",
        when: (a) => is(a, "invasive", "implant") || is(a, "duration", "long"),
        label: { en: "It is intended to be placed in the teeth", es: "Está destinado a colocarse dentro de los dientes" },
      },
      { id: "none", label: { en: "None of these", es: "Ninguna de estas" } },
    ],
  },
  {
    id: "nonInvUse",
    section: { en: "Non-invasive use", es: "Uso no invasivo" },
    type: "multi",
    when: (a) => is(a, "invasive", "no"),
    text: {
      en: "What is the non-invasive device intended for? Select all that apply.",
      es: "¿Para qué está destinado el dispositivo no invasivo? Marca todas las que correspondan.",
    },
    help: {
      en: "The first option covers devices whose contents will eventually go into the body (e.g. IV sets, syringes without needle, blood or organ storage). Containers that only collect body fluids for disposal, such as urine bags or ostomy pouches, do not count here: choose “None of these” (Rule 1).",
      es: "La primera opción cubre dispositivos cuyo contenido terminará entrando al cuerpo (p. ej. equipos de venoclisis, jeringas sin aguja, almacenamiento de sangre u órganos). Los recipientes que solo recogen fluidos para desecharlos, como bolsas de orina o de ostomía, no cuentan aquí: elige “Ninguna de estas” (Regla 1).",
    },
    options: [
      {
        id: "channel",
        label: {
          en: "Channelling or storing blood, body fluids or tissues, or liquids or gases for eventual infusion, administration or introduction into the body",
          es: "Conducir o almacenar sangre, fluidos o tejidos corporales, o líquidos o gases destinados a una perfusión, administración o introducción en el cuerpo",
        },
      },
      {
        id: "modify",
        label: {
          en: "Modifying the biological or chemical composition of blood, other body fluids, or liquids intended for infusion into the body",
          es: "Modificar la composición biológica o química de la sangre, de otros fluidos corporales o de líquidos que se vayan a introducir en el cuerpo",
        },
      },
      {
        id: "wound",
        label: { en: "Coming into contact with injured skin", es: "Entrar en contacto con la piel lesionada" },
      },
      { id: "none", label: { en: "None of these", es: "Ninguna de estas" } },
    ],
  },
  {
    id: "channelCond",
    section: { en: "Non-invasive use", es: "Uso no invasivo" },
    type: "multi",
    when: (a) => has(a, "nonInvUse", "channel"),
    text: {
      en: "About channelling or storing: does any of the following apply?",
      es: "Sobre la conducción o el almacenamiento: ¿aplica alguna de estas situaciones?",
    },
    options: [
      { id: "connectActive", label: { en: "It may be connected to an active medical device of Class IIa or higher", es: "Puede conectarse a un dispositivo médico activo de Clase IIa o superior" } },
      {
        id: "bloodTissue",
        label: {
          en: "It is used for channelling or storing blood or other body fluids, or for storing organs, parts of organs or body tissues",
          es: "Se utiliza para conducir o almacenar sangre u otros fluidos corporales, o para almacenar órganos, partes de órganos o tejidos corporales",
        },
      },
      { id: "none", label: { en: "None of these", es: "Ninguna de estas" } },
    ],
  },
  {
    id: "modifyMethod",
    section: { en: "Non-invasive use", es: "Uso no invasivo" },
    type: "single",
    when: (a) => has(a, "nonInvUse", "modify"),
    text: {
      en: "Does the modification consist only of filtration, centrifugation, or exchange of gas or heat?",
      es: "¿La modificación consiste únicamente en filtración, centrifugación o intercambio de gases o de calor?",
    },
    options: [
      { id: "yes", label: { en: "Yes", es: "Sí" } },
      { id: "no", label: { en: "No", es: "No" } },
    ],
  },
  {
    id: "woundType",
    section: { en: "Non-invasive use", es: "Uso no invasivo" },
    type: "single",
    when: (a) => has(a, "nonInvUse", "wound"),
    text: {
      en: "What is it intended for on injured skin?",
      es: "¿Para qué se usa sobre la piel lesionada?",
    },
    options: [
      {
        id: "barrier",
        label: { en: "As a mechanical barrier, for compression or for absorption of exudates", es: "Como barrera mecánica, para la compresión o para la absorción de exudados" },
      },
      {
        id: "dermis",
        label: {
          en: "Mainly for wounds that have breached the dermis and can only heal by secondary intent",
          es: "Principalmente para heridas que han producido una ruptura de la dermis y que solo pueden cicatrizar por segunda intención",
        },
      },
      {
        id: "other",
        label: { en: "Other uses, including managing the micro-environment of a wound", es: "Otros usos, incluido el manejo del microentorno de una herida" },
      },
    ],
  },
  {
    id: "active",
    section: { en: "Energy source", es: "Fuente de energía" },
    type: "single",
    text: {
      en: "Is it an active device?",
      es: "¿Es un dispositivo activo?",
    },
    help: {
      en: "Active medical device: its operation depends on a source of electrical energy, or any source of energy other than that generated by the human body or by gravity, and it acts by converting that energy. Devices that only transmit energy or substances between an active device and the patient without significant change are not active.",
      es: "Dispositivo médico activo: su funcionamiento depende de una fuente de energía eléctrica o de cualquier fuente de energía distinta de la generada directamente por el cuerpo humano o por la gravedad, y actúa mediante la conversión de dicha energía. No son activos los productos que solo transmiten energía o sustancias entre un dispositivo activo y el paciente sin modificaciones significativas.",
    },
    options: [
      { id: "yes", label: { en: "Yes", es: "Sí" } },
      { id: "no", label: { en: "No", es: "No" } },
    ],
  },
  {
    id: "activeFn",
    section: { en: "Active device", es: "Dispositivo activo" },
    type: "multi",
    when: (a) => is(a, "active", "yes"),
    text: {
      en: "What does the active device do? Select all that apply.",
      es: "¿Qué hace el dispositivo activo? Marca todas las que correspondan.",
    },
    options: [
      {
        id: "energy",
        label: {
          en: "Therapy: administers or exchanges energy with the body to support, modify, replace or restore biological functions or structures",
          es: "Terapia: administra o intercambia energía con el cuerpo para mantener, modificar, sustituir o restaurar funciones o estructuras biológicas",
        },
      },
      { id: "diagnostic", label: { en: "Diagnosis or monitoring", es: "Diagnóstico o monitorización" } },
      {
        id: "substances",
        label: { en: "Administers or removes medicines, body fluids or other substances to or from the body", es: "Administra o extrae medicamentos, fluidos corporales u otras sustancias del organismo" },
      },
      {
        id: "controlIIb",
        label: {
          en: "Controls or monitors the performance of a Class IIb active therapeutic device, or directly influences it",
          es: "Controla o vigila el funcionamiento de un dispositivo activo terapéutico de Clase IIb, o influye directamente en él",
        },
      },
      { id: "none", label: { en: "None of these", es: "Ninguna de estas" } },
    ],
  },
  {
    id: "energyHazard",
    section: { en: "Active device", es: "Dispositivo activo" },
    type: "single",
    when: (a) => has(a, "activeFn", "energy"),
    text: {
      en: "Can it administer or exchange energy with the body in a potentially hazardous way, given the nature, density and site of application of the energy?",
      es: "¿Puede administrar o intercambiar energía con el cuerpo de forma potencialmente peligrosa, considerando la naturaleza, la densidad y el punto de aplicación de la energía?",
    },
    help: {
      en: "Examples of potentially hazardous energy: surgical lasers, electrosurgical units, defibrillators, lithotripters. Usually not hazardous: TENS for pain, heating pads, hearing aids.",
      es: "Ejemplos de energía potencialmente peligrosa: láseres quirúrgicos, electrobisturíes, desfibriladores, litotriptores. Por lo general no peligrosa: TENS para el dolor, almohadillas térmicas, audífonos.",
    },
    options: [
      { id: "yes", label: { en: "Yes", es: "Sí" } },
      { id: "no", label: { en: "No", es: "No" } },
    ],
  },
  {
    id: "diagFn",
    section: { en: "Active diagnostic device", es: "Dispositivo activo de diagnóstico" },
    type: "multi",
    when: (a) => has(a, "activeFn", "diagnostic"),
    text: {
      en: "Which of these describe the diagnostic function? Select all that apply.",
      es: "¿Cuáles de estas describen la función diagnóstica? Marca todas las que correspondan.",
    },
    options: [
      {
        id: "energyAbsorbed",
        label: {
          en: "It supplies energy that will be absorbed by the body (not just illuminating the body in the visible spectrum)",
          es: "Suministra energía que será absorbida por el cuerpo (no solo iluminar el cuerpo en el espectro visible)",
        },
      },
      { id: "radiopharm", label: { en: "It images the in-vivo distribution of radiopharmaceuticals", es: "Crea imágenes de la distribución in vivo de radiofármacos" } },
      { id: "vital", label: { en: "It allows direct diagnosis or monitoring of vital physiological processes", es: "Permite el diagnóstico o la monitorización directa de procesos fisiológicos vitales" } },
      {
        id: "ionizing",
        label: {
          en: "It emits ionizing radiation for diagnostic or interventional radiology (or controls or directly influences such a device)",
          es: "Emite radiaciones ionizantes para radiología diagnóstica o terapéutica (o controla o influye directamente en un dispositivo así)",
        },
      },
      { id: "none", label: { en: "None of these", es: "Ninguna de estas" } },
    ],
  },
  {
    id: "vitalDanger",
    section: { en: "Active diagnostic device", es: "Dispositivo activo de diagnóstico" },
    type: "single",
    when: (a) => has(a, "diagFn", "vital"),
    text: {
      en: "Is it specifically intended to monitor vital physiological parameters whose variations could result in immediate danger to the patient?",
      es: "¿Está destinado específicamente a vigilar parámetros fisiológicos vitales cuyas variaciones puedan suponer un peligro inmediato para el paciente?",
    },
    help: {
      en: "For example: cardiac function, respiration or central nervous system activity in intensive care or during surgery.",
      es: "Por ejemplo: función cardiaca, respiración o actividad del sistema nervioso central en cuidados intensivos o durante cirugía.",
    },
    options: [
      { id: "yes", label: { en: "Yes", es: "Sí" } },
      { id: "no", label: { en: "No", es: "No" } },
    ],
  },
  {
    id: "substanceHazard",
    section: { en: "Active device", es: "Dispositivo activo" },
    type: "single",
    when: (a) => has(a, "activeFn", "substances"),
    text: {
      en: "Is the administration or removal potentially hazardous, given the nature of the substances, the part of the body concerned and the mode of application?",
      es: "¿La administración o extracción es potencialmente peligrosa, considerando la naturaleza de las sustancias, la parte del cuerpo y el modo de aplicación?",
    },
    help: {
      en: "Examples of potentially hazardous: infusion pumps, dialysis equipment, anaesthesia machines. Usually not hazardous: suction equipment for secretions, nebulizers.",
      es: "Ejemplos de potencialmente peligroso: bombas de infusión, equipos de diálisis, máquinas de anestesia. Por lo general no peligroso: aspiradores de secreciones, nebulizadores.",
    },
    options: [
      { id: "yes", label: { en: "Yes", es: "Sí" } },
      { id: "no", label: { en: "No", es: "No" } },
    ],
  },
  {
    id: "special",
    section: { en: "Special cases", es: "Casos especiales" },
    type: "multi",
    text: {
      en: "Finally, does any of these special cases apply? Select all that apply.",
      es: "Por último, ¿aplica alguno de estos casos especiales? Marca todos los que correspondan.",
    },
    help: {
      en: "On medicines: if the main action of the product is pharmacological, immunological or metabolic, it is a medicine, not a medical device, and the Decree's classification does not apply.",
      es: "Sobre medicamentos: si la acción principal del producto es farmacológica, inmunológica o metabólica, es un medicamento y no un dispositivo médico, y esta clasificación no aplica.",
    },
    options: [
      {
        id: "medicine",
        label: {
          en: "It incorporates, as an integral part, a substance that used separately would be a medicine, with an action ancillary to that of the device",
          es: "Incorpora como parte integral una sustancia que, usada por separado, sería un medicamento, con una acción accesoria a la del dispositivo",
        },
      },
      {
        id: "contraceptive",
        label: { en: "It is used for contraception or to prevent sexually transmitted diseases", es: "Se utiliza para anticoncepción o para prevenir enfermedades de transmisión sexual" },
      },
      {
        id: "lensCare",
        label: { en: "It is specifically intended for disinfecting, cleaning, rinsing or hydrating contact lenses", es: "Está destinado específicamente a desinfectar, limpiar, enjuagar o hidratar lentes de contacto" },
      },
      {
        id: "disinfectDevice",
        label: { en: "It is specifically intended for disinfecting medical devices", es: "Está destinado específicamente a desinfectar dispositivos médicos" },
      },
      {
        id: "xrayFilm",
        when: (a) => is(a, "active", "no"),
        label: { en: "It is specifically intended for recording X-ray diagnostic images", es: "Está destinado específicamente a registrar imágenes radiográficas de diagnóstico" },
      },
      {
        id: "animal",
        label: { en: "It is made from animal tissues or derivatives rendered non-viable", es: "Está fabricado a partir de tejidos animales o derivados, tratados para ser no viables" },
      },
      { id: "bloodBag", label: { en: "It is a blood bag", es: "Es una bolsa para sangre" } },
      { id: "none", label: { en: "None of these", es: "Ninguno de estos" } },
    ],
  },
  {
    id: "animalSkin",
    section: { en: "Special cases", es: "Casos especiales" },
    type: "single",
    when: (a) => has(a, "special", "animal"),
    text: {
      en: "Is the animal-derived device intended to come into contact only with intact skin?",
      es: "¿El dispositivo de origen animal está destinado a entrar en contacto únicamente con piel intacta?",
    },
    options: [
      { id: "yes", label: { en: "Yes", es: "Sí" } },
      { id: "no", label: { en: "No", es: "No" } },
    ],
  },
];

/* ---------- Art. 7 · Reglas de clasificación ----------
 * apply(a) devuelve null si la regla no aplica, o { cls, why } con la clase
 * asignada y la justificación en lenguaje claro.
 */
const r = (cls, en, es) => ({ cls, why: { en, es } });

const RULES = [
  /* ---- A. Dispositivos no invasivos ---- */
  {
    n: 1,
    group: { en: "Non-invasive devices", es: "Dispositivos no invasivos" },
    title: { en: "Non-invasive devices", es: "Dispositivos no invasivos" },
    summary: {
      en: "All non-invasive devices are Class I, unless one of the following rules applies.",
      es: "Todos los dispositivos médicos no invasivos se incluyen en la Clase I, salvo que les sea aplicable alguna de las reglas siguientes.",
    },
    apply: (a) =>
      is(a, "invasive", "no")
        ? r("I", "The device is non-invasive, so by default it is Class I.", "El dispositivo es no invasivo, por lo que por defecto es Clase I.")
        : null,
  },
  {
    n: 2,
    group: { en: "Non-invasive devices", es: "Dispositivos no invasivos" },
    title: { en: "Channelling or storing", es: "Conducción o almacenamiento" },
    summary: {
      en: "Non-invasive devices for channelling or storing blood, body fluids or tissues, or liquids or gases for eventual infusion, are Class IIa if they may be connected to an active device of Class IIa or higher, or if used for channelling or storing blood or other body fluids or storing organs or tissues. Otherwise, Class I.",
      es: "Los dispositivos no invasivos destinados a conducir o almacenar sangre, fluidos o tejidos corporales, o líquidos o gases para una eventual perfusión, son Clase IIa si pueden conectarse a un dispositivo activo de Clase IIa o superior, o si se usan para conducir o almacenar sangre u otros fluidos corporales o almacenar órganos o tejidos. En los demás casos, Clase I.",
    },
    apply: (a) => {
      if (!is(a, "invasive", "no") || !has(a, "nonInvUse", "channel")) return null;
      if (has(a, "channelCond", "connectActive"))
        return r("IIa", "It channels or stores fluids for the body and may be connected to an active device of Class IIa or higher.", "Conduce o almacena fluidos destinados al cuerpo y puede conectarse a un dispositivo activo de Clase IIa o superior.");
      if (has(a, "channelCond", "bloodTissue"))
        return r("IIa", "It channels or stores blood or other body fluids, or stores organs or tissues.", "Conduce o almacena sangre u otros fluidos corporales, o almacena órganos o tejidos.");
      return r("I", "It channels or stores fluids or gases, but is not connected to a Class IIa+ active device and does not handle blood, body fluids or tissues.", "Conduce o almacena líquidos o gases, pero no se conecta a un activo de Clase IIa o superior ni maneja sangre, fluidos o tejidos corporales.");
    },
  },
  {
    n: 3,
    group: { en: "Non-invasive devices", es: "Dispositivos no invasivos" },
    title: { en: "Modifying blood or body fluids", es: "Modificación de sangre o fluidos" },
    summary: {
      en: "Non-invasive devices that modify the biological or chemical composition of blood, other body fluids or liquids intended for infusion are Class IIb, unless the treatment consists of filtration, centrifugation or exchange of gas or heat, in which case they are Class IIa.",
      es: "Los dispositivos no invasivos destinados a modificar la composición biológica o química de la sangre, otros fluidos corporales o líquidos para perfusión son Clase IIb, salvo que el tratamiento consista en filtración, centrifugación o intercambio de gases o de calor, en cuyo caso son Clase IIa.",
    },
    apply: (a) => {
      if (!is(a, "invasive", "no") || !has(a, "nonInvUse", "modify")) return null;
      return is(a, "modifyMethod", "yes")
        ? r("IIa", "It modifies blood or body fluids only by filtration, centrifugation or exchange of gas or heat.", "Modifica la sangre o los fluidos solo mediante filtración, centrifugación o intercambio de gases o de calor.")
        : r("IIb", "It modifies the biological or chemical composition of blood or body fluids by means other than simple physical treatment.", "Modifica la composición biológica o química de la sangre o los fluidos por medios distintos a un tratamiento físico simple.");
    },
  },
  {
    n: 4,
    group: { en: "Non-invasive devices", es: "Dispositivos no invasivos" },
    title: { en: "Contact with injured skin", es: "Contacto con piel lesionada" },
    summary: {
      en: "Non-invasive devices in contact with injured skin are Class I if used as a mechanical barrier, for compression or absorption of exudates; Class IIb if mainly for wounds that breached the dermis and heal only by secondary intent; Class IIa in all other cases, including those managing the wound micro-environment.",
      es: "Los dispositivos no invasivos en contacto con piel lesionada son Clase I si actúan como barrera mecánica, para compresión o absorción de exudados; Clase IIb si se usan principalmente en heridas con ruptura de la dermis que solo cicatrizan por segunda intención; Clase IIa en los demás casos, incluidos los que manejan el microentorno de la herida.",
    },
    apply: (a) => {
      if (!is(a, "invasive", "no") || !has(a, "nonInvUse", "wound")) return null;
      if (is(a, "woundType", "barrier"))
        return r("I", "On injured skin it only acts as a mechanical barrier, for compression or to absorb exudates.", "Sobre piel lesionada solo actúa como barrera mecánica, para compresión o para absorber exudados.");
      if (is(a, "woundType", "dermis"))
        return r("IIb", "It is mainly used on wounds that breached the dermis and can only heal by secondary intent.", "Se usa principalmente en heridas con ruptura de la dermis que solo pueden cicatrizar por segunda intención.");
      return r("IIa", "It is in contact with injured skin for purposes beyond a simple barrier, such as managing the wound micro-environment.", "Está en contacto con piel lesionada con fines que van más allá de una barrera simple, como manejar el microentorno de la herida.");
    },
  },

  /* ---- B. Dispositivos invasivos ---- */
  {
    n: 5,
    group: { en: "Invasive devices", es: "Dispositivos invasivos" },
    title: { en: "Invasive via body orifice", es: "Invasivos por orificio corporal" },
    summary: {
      en: "Devices invasive through body orifices (not surgically invasive) and not connected to an active device: transient use, Class I; short-term, Class IIa (Class I if used in the oral cavity to the pharynx, ear canal to the eardrum or nasal cavity); long-term, Class IIb (Class IIa in those same locations if not absorbable by the mucosa). If connected to an active device of Class IIa or higher, Class IIa.",
      es: "Dispositivos invasivos por orificios corporales (no quirúrgicos) y no conectados a un activo: uso transitorio, Clase I; corto plazo, Clase IIa (Clase I si se usan en cavidad oral hasta la faringe, conducto auditivo hasta el tímpano o cavidad nasal); uso prolongado, Clase IIb (Clase IIa en esas mismas zonas si no son absorbibles por la mucosa). Si se conectan a un activo de Clase IIa o superior, Clase IIa.",
    },
    apply: (a) => {
      if (!is(a, "invasive", "orifice")) return null;
      if (is(a, "orificeActive", "yes"))
        return r("IIa", "It enters through a body orifice and is intended to be connected to an active device of Class IIa or higher.", "Entra por un orificio corporal y está destinado a conectarse a un dispositivo activo de Clase IIa o superior.");
      if (is(a, "duration", "transient"))
        return r("I", "It enters through a body orifice for transient use (less than 60 minutes).", "Entra por un orificio corporal para uso transitorio (menos de 60 minutos).");
      if (is(a, "duration", "short"))
        return is(a, "orificeSite", "yes")
          ? r("I", "Short-term use through a body orifice, but only in the oral cavity, ear canal or nasal cavity.", "Uso a corto plazo por un orificio corporal, pero solo en cavidad oral, conducto auditivo o cavidad nasal.")
          : r("IIa", "It enters through a body orifice for short-term use (up to 30 days).", "Entra por un orificio corporal para uso a corto plazo (hasta 30 días).");
      return is(a, "orificeSite", "yes") && is(a, "mucosaAbsorb", "no")
        ? r("IIa", "Long-term use through a body orifice, but only in the oral cavity, ear canal or nasal cavity and not absorbable by the mucosa.", "Uso prolongado por un orificio corporal, pero solo en cavidad oral, conducto auditivo o cavidad nasal y no absorbible por la mucosa.")
        : r("IIb", "It enters through a body orifice for long-term use (more than 30 days).", "Entra por un orificio corporal para uso prolongado (más de 30 días).");
    },
  },
  {
    n: 6,
    group: { en: "Invasive devices", es: "Dispositivos invasivos" },
    title: { en: "Surgically invasive, transient use", es: "Invasivos quirúrgicos de uso transitorio" },
    summary: {
      en: "Surgically invasive devices for transient use are Class IIa, unless they are reusable surgical instruments (Class I); supply ionizing radiation, have a biological effect or are mainly absorbed, or administer medicines in a potentially hazardous manner (Class IIb); or are specifically intended to diagnose, monitor or correct a defect of the heart or central circulatory system by direct contact (Class III).",
      es: "Los dispositivos invasivos quirúrgicos de uso transitorio son Clase IIa, salvo que sean instrumental quirúrgico reutilizable (Clase I); suministren radiaciones ionizantes, ejerzan un efecto biológico o se absorban en gran parte, o administren medicamentos de forma potencialmente peligrosa (Clase IIb); o se destinen específicamente a diagnosticar, vigilar o corregir alteraciones cardiacas o del sistema circulatorio central por contacto directo (Clase III).",
    },
    apply: (a) => {
      if (!is(a, "invasive", "surgical") || !is(a, "duration", "transient")) return null;
      if (has(a, "surgFlags", "heartCCS"))
        return r("III", "Transient surgical use specifically to diagnose, monitor or correct a defect of the heart or central circulatory system by direct contact.", "Uso quirúrgico transitorio destinado específicamente a diagnosticar, vigilar o corregir alteraciones del corazón o del sistema circulatorio central por contacto directo.");
      if (has(a, "surgFlags", "ionizing"))
        return r("IIb", "Transient surgical use, supplying energy as ionizing radiation.", "Uso quirúrgico transitorio, suministrando energía en forma de radiaciones ionizantes.");
      if (has(a, "surgFlags", "bio"))
        return r("IIb", "Transient surgical use, with a biological effect or wholly or mainly absorbed.", "Uso quirúrgico transitorio, con efecto biológico o absorbido total o mayormente.");
      if (has(a, "surgFlags", "drugHazard"))
        return r("IIb", "Transient surgical use, administering medicines in a potentially hazardous manner.", "Uso quirúrgico transitorio, administrando medicamentos de forma potencialmente peligrosa.");
      if (is(a, "reusable", "yes"))
        return r("I", "It is a reusable surgical instrument for transient use.", "Es instrumental quirúrgico reutilizable de uso transitorio.");
      return r("IIa", "It is surgically invasive for transient use (less than 60 minutes).", "Es invasivo de tipo quirúrgico para uso transitorio (menos de 60 minutos).");
    },
  },
  {
    n: 7,
    group: { en: "Invasive devices", es: "Dispositivos invasivos" },
    title: { en: "Surgically invasive, short-term use", es: "Invasivos quirúrgicos de uso a corto plazo" },
    summary: {
      en: "Surgically invasive devices for short-term use are Class IIa, unless they supply ionizing radiation, or undergo chemical change in the body (except in the teeth) or administer medicines (Class IIb); or are specifically intended to diagnose, monitor or correct a defect of the heart or central circulatory system by direct contact, for direct contact with the central nervous system, or have a biological effect or are wholly or mainly absorbed (Class III).",
      es: "Los dispositivos invasivos quirúrgicos de uso a corto plazo son Clase IIa, salvo que suministren radiaciones ionizantes, o sufran modificaciones químicas en el organismo (salvo en los dientes) o administren medicamentos (Clase IIb); o se destinen específicamente a diagnosticar, vigilar o corregir alteraciones cardiacas o del sistema circulatorio central por contacto directo, a usarse en contacto directo con el sistema nervioso central, o ejerzan un efecto biológico o se absorban total o mayormente (Clase III).",
    },
    apply: (a) => {
      if (!is(a, "invasive", "surgical") || !is(a, "duration", "short")) return null;
      if (has(a, "surgFlags", "heartCCS"))
        return r("III", "Short-term surgical use specifically to diagnose, monitor or correct a defect of the heart or central circulatory system by direct contact.", "Uso quirúrgico a corto plazo destinado específicamente a diagnosticar, vigilar o corregir alteraciones del corazón o del sistema circulatorio central por contacto directo.");
      if (has(a, "surgFlags", "cns"))
        return r("III", "Short-term surgical use in direct contact with the central nervous system.", "Uso quirúrgico a corto plazo en contacto directo con el sistema nervioso central.");
      if (has(a, "surgFlags", "bio"))
        return r("III", "Short-term surgical use, with a biological effect or wholly or mainly absorbed.", "Uso quirúrgico a corto plazo, con efecto biológico o absorbido total o mayormente.");
      if (has(a, "surgFlags", "ionizing"))
        return r("IIb", "Short-term surgical use, supplying energy as ionizing radiation.", "Uso quirúrgico a corto plazo, suministrando energía en forma de radiaciones ionizantes.");
      if (has(a, "surgFlags", "chemDrug"))
        return r("IIb", "Short-term surgical use, undergoing chemical change in the body or administering medicines.", "Uso quirúrgico a corto plazo, con modificación química en el organismo o administración de medicamentos.");
      return r("IIa", "It is surgically invasive for short-term use (up to 30 days).", "Es invasivo de tipo quirúrgico para uso a corto plazo (hasta 30 días).");
    },
  },
  {
    n: 8,
    group: { en: "Invasive devices", es: "Dispositivos invasivos" },
    title: { en: "Implantable and long-term surgically invasive", es: "Implantables e invasivos quirúrgicos de uso prolongado" },
    summary: {
      en: "Implantable devices and long-term surgically invasive devices are Class IIb, unless they are placed in the teeth (Class IIa); or are used in direct contact with the heart, central circulatory system or central nervous system, have a biological effect or are wholly or mainly absorbed, or undergo chemical change in the body (except in the teeth) or administer medicines (Class III).",
      es: "Los dispositivos implantables y los invasivos quirúrgicos de uso prolongado son Clase IIb, salvo que se coloquen dentro de los dientes (Clase IIa); o se usen en contacto directo con el corazón, el sistema circulatorio central o el sistema nervioso central, ejerzan un efecto biológico o se absorban total o mayormente, o sufran modificaciones químicas en el organismo (salvo en los dientes) o administren medicamentos (Clase III).",
    },
    apply: (a) => {
      const applies = is(a, "invasive", "implant") || (is(a, "invasive", "surgical") && is(a, "duration", "long"));
      if (!applies) return null;
      if (has(a, "surgFlags", "heartCNS"))
        return r("III", "Implantable or long-term surgical device in direct contact with the heart, central circulatory system or central nervous system.", "Implantable o invasivo quirúrgico prolongado en contacto directo con el corazón, el sistema circulatorio central o el sistema nervioso central.");
      if (has(a, "surgFlags", "bio"))
        return r("III", "Implantable or long-term surgical device with a biological effect, or wholly or mainly absorbed.", "Implantable o invasivo quirúrgico prolongado con efecto biológico, o absorbido total o mayormente.");
      if (has(a, "surgFlags", "chemDrug"))
        return r("III", "Implantable or long-term surgical device that undergoes chemical change in the body or administers medicines.", "Implantable o invasivo quirúrgico prolongado que sufre modificación química en el organismo o administra medicamentos.");
      if (has(a, "surgFlags", "teeth"))
        return r("IIa", "Implantable or long-term surgical device placed in the teeth.", "Implantable o invasivo quirúrgico prolongado colocado dentro de los dientes.");
      return r("IIb", "It is implantable, or surgically invasive for long-term use (more than 30 days).", "Es implantable, o invasivo de tipo quirúrgico de uso prolongado (más de 30 días).");
    },
  },

  /* ---- C. Reglas adicionales para dispositivos activos ---- */
  {
    n: 9,
    group: { en: "Active devices", es: "Dispositivos activos" },
    title: { en: "Active therapeutic devices", es: "Activos terapéuticos" },
    summary: {
      en: "Active therapeutic devices that administer or exchange energy are Class IIa, unless they can do so in a potentially hazardous way, considering the nature, density and site of application of the energy (Class IIb). Active devices that control, monitor or directly influence Class IIb active therapeutic devices are Class IIb.",
      es: "Los dispositivos activos terapéuticos destinados a administrar o intercambiar energía son Clase IIa, salvo que puedan hacerlo de forma potencialmente peligrosa, según la naturaleza, la densidad y el punto de aplicación de la energía (Clase IIb). Los activos destinados a controlar, vigilar o influir directamente en activos terapéuticos de Clase IIb son Clase IIb.",
    },
    apply: (a) => {
      if (!is(a, "active", "yes")) return null;
      if (has(a, "activeFn", "controlIIb"))
        return r("IIb", "It controls, monitors or directly influences a Class IIb active therapeutic device.", "Controla, vigila o influye directamente en un dispositivo activo terapéutico de Clase IIb.");
      if (!has(a, "activeFn", "energy")) return null;
      return is(a, "energyHazard", "yes")
        ? r("IIb", "It is an active therapeutic device that can deliver or exchange energy in a potentially hazardous way.", "Es un activo terapéutico que puede administrar o intercambiar energía de forma potencialmente peligrosa.")
        : r("IIa", "It is an active therapeutic device that delivers or exchanges energy in a non-hazardous way.", "Es un activo terapéutico que administra o intercambia energía de forma no peligrosa.");
    },
  },
  {
    n: 10,
    group: { en: "Active devices", es: "Dispositivos activos" },
    title: { en: "Active diagnostic devices", es: "Activos de diagnóstico" },
    summary: {
      en: "Active diagnostic devices are Class IIa if they supply energy absorbed by the body (except visible-light illumination), image the in-vivo distribution of radiopharmaceuticals, or allow direct diagnosis or monitoring of vital physiological processes; they are Class IIb if they monitor vital parameters whose variations could result in immediate danger to the patient, or emit ionizing radiation for diagnostic or interventional radiology (including devices that control or directly influence them).",
      es: "Los dispositivos activos de diagnóstico son Clase IIa si suministran energía absorbida por el cuerpo (excepto la iluminación en el espectro visible), crean imágenes de la distribución in vivo de radiofármacos o permiten el diagnóstico o la monitorización directa de procesos fisiológicos vitales; son Clase IIb si vigilan parámetros vitales cuyas variaciones puedan suponer un peligro inmediato para el paciente, o emiten radiaciones ionizantes para radiología diagnóstica o terapéutica (incluidos los que los controlan o influyen directamente en ellos).",
    },
    apply: (a) => {
      if (!is(a, "active", "yes") || !has(a, "activeFn", "diagnostic")) return null;
      if (has(a, "diagFn", "ionizing"))
        return r("IIb", "It emits ionizing radiation for diagnostic or interventional radiology, or controls such a device.", "Emite radiaciones ionizantes para radiología diagnóstica o terapéutica, o controla un dispositivo así.");
      if (has(a, "diagFn", "vital") && is(a, "vitalDanger", "yes"))
        return r("IIb", "It monitors vital physiological parameters whose variations could result in immediate danger to the patient.", "Vigila parámetros fisiológicos vitales cuyas variaciones pueden suponer un peligro inmediato para el paciente.");
      if (has(a, "diagFn", "vital"))
        return r("IIa", "It allows direct diagnosis or monitoring of vital physiological processes.", "Permite el diagnóstico o la monitorización directa de procesos fisiológicos vitales.");
      if (has(a, "diagFn", "radiopharm"))
        return r("IIa", "It images the in-vivo distribution of radiopharmaceuticals.", "Crea imágenes de la distribución in vivo de radiofármacos.");
      if (has(a, "diagFn", "energyAbsorbed"))
        return r("IIa", "It supplies energy that is absorbed by the body for diagnosis.", "Suministra energía que es absorbida por el cuerpo con fines diagnósticos.");
      return null; // Ninguna función listada: pasa a la Regla 12
    },
  },
  {
    n: 11,
    group: { en: "Active devices", es: "Dispositivos activos" },
    title: { en: "Active devices administering or removing substances", es: "Activos que administran o extraen sustancias" },
    summary: {
      en: "Active devices intended to administer or remove medicines, body fluids or other substances to or from the body are Class IIa, unless this is done in a potentially hazardous manner, considering the nature of the substances, the part of the body and the mode of application (Class IIb).",
      es: "Los dispositivos activos destinados a administrar o extraer medicamentos, fluidos corporales u otras sustancias del organismo son Clase IIa, salvo que lo hagan de forma potencialmente peligrosa, según la naturaleza de las sustancias, la parte del cuerpo y el modo de aplicación (Clase IIb).",
    },
    apply: (a) => {
      if (!is(a, "active", "yes") || !has(a, "activeFn", "substances")) return null;
      return is(a, "substanceHazard", "yes")
        ? r("IIb", "It administers or removes substances in a potentially hazardous manner.", "Administra o extrae sustancias de forma potencialmente peligrosa.")
        : r("IIa", "It administers or removes medicines, body fluids or other substances in a non-hazardous manner.", "Administra o extrae medicamentos, fluidos u otras sustancias de forma no peligrosa.");
    },
  },
  {
    n: 12,
    group: { en: "Active devices", es: "Dispositivos activos" },
    title: { en: "Other active devices", es: "Demás dispositivos activos" },
    summary: {
      en: "All other active devices are Class I.",
      es: "Todos los demás dispositivos activos son Clase I.",
    },
    apply: (a) => {
      if (!is(a, "active", "yes")) return null;
      const covered = [9, 10, 11].some((n) => RULES.find((x) => x.n === n).apply(a));
      return covered ? null : r("I", "It is an active device not covered by Rules 9, 10 or 11.", "Es un dispositivo activo no cubierto por las Reglas 9, 10 u 11.");
    },
  },

  /* ---- D. Reglas especiales ---- */
  {
    n: 13,
    group: { en: "Special rules", es: "Reglas especiales" },
    title: { en: "Devices incorporating a medicine", es: "Dispositivos que incorporan un medicamento" },
    summary: {
      en: "Devices incorporating, as an integral part, a substance that used separately could be considered a medicine, with an action ancillary to that of the device, are Class III.",
      es: "Los dispositivos que incorporen como parte integral una sustancia que, usada por separado, pueda considerarse un medicamento, con una acción accesoria a la del dispositivo, son Clase III.",
    },
    apply: (a) =>
      has(a, "special", "medicine")
        ? r("III", "It incorporates a medicinal substance with an action ancillary to that of the device.", "Incorpora una sustancia medicinal con acción accesoria a la del dispositivo.")
        : null,
  },
  {
    n: 14,
    group: { en: "Special rules", es: "Reglas especiales" },
    title: { en: "Contraception and STD prevention", es: "Anticoncepción y prevención de ETS" },
    summary: {
      en: "Devices used for contraception or to prevent sexually transmitted diseases are Class IIb, unless they are implantable or long-term invasive, in which case they are Class III.",
      es: "Los dispositivos utilizados para anticoncepción o prevención de enfermedades de transmisión sexual son Clase IIb, salvo que sean implantables o invasivos de uso prolongado, en cuyo caso son Clase III.",
    },
    apply: (a) => {
      if (!has(a, "special", "contraceptive")) return null;
      const longInvasive = is(a, "invasive", "implant") || ((is(a, "invasive", "orifice") || is(a, "invasive", "surgical")) && is(a, "duration", "long"));
      return longInvasive
        ? r("III", "It is used for contraception or STD prevention and is implantable or long-term invasive.", "Se usa para anticoncepción o prevención de ETS y es implantable o invasivo de uso prolongado.")
        : r("IIb", "It is used for contraception or to prevent sexually transmitted diseases.", "Se usa para anticoncepción o para prevenir enfermedades de transmisión sexual.");
    },
  },
  {
    n: 15,
    group: { en: "Special rules", es: "Reglas especiales" },
    title: { en: "Disinfection and contact lens care", es: "Desinfección y cuidado de lentes de contacto" },
    summary: {
      en: "Devices specifically for disinfecting, cleaning, rinsing or hydrating contact lenses are Class IIb. Devices specifically for disinfecting medical devices are Class IIa. This rule does not apply to products for cleaning medical devices other than contact lenses by physical means.",
      es: "Los dispositivos destinados específicamente a desinfectar, limpiar, enjuagar o hidratar lentes de contacto son Clase IIb. Los destinados específicamente a desinfectar dispositivos médicos son Clase IIa. Esta regla no aplica a productos para limpiar por medios físicos dispositivos distintos de los lentes de contacto.",
    },
    apply: (a) => {
      if (has(a, "special", "lensCare"))
        return r("IIb", "It is specifically intended for disinfecting, cleaning, rinsing or hydrating contact lenses.", "Está destinado específicamente a desinfectar, limpiar, enjuagar o hidratar lentes de contacto.");
      if (has(a, "special", "disinfectDevice"))
        return r("IIa", "It is specifically intended for disinfecting medical devices.", "Está destinado específicamente a desinfectar dispositivos médicos.");
      return null;
    },
  },
  {
    n: 16,
    group: { en: "Special rules", es: "Reglas especiales" },
    title: { en: "Recording X-ray images", es: "Registro de imágenes radiográficas" },
    summary: {
      en: "Non-active devices specifically intended for recording X-ray diagnostic images are Class IIa.",
      es: "Los dispositivos no activos destinados específicamente a registrar imágenes radiográficas de diagnóstico son Clase IIa.",
    },
    apply: (a) =>
      is(a, "active", "no") && has(a, "special", "xrayFilm")
        ? r("IIa", "It is a non-active device for recording X-ray diagnostic images.", "Es un dispositivo no activo para registrar imágenes radiográficas de diagnóstico.")
        : null,
  },
  {
    n: 17,
    group: { en: "Special rules", es: "Reglas especiales" },
    title: { en: "Animal tissues or derivatives", es: "Tejidos animales o derivados" },
    summary: {
      en: "Devices made from animal tissues or derivatives rendered non-viable are Class III, unless intended to come into contact only with intact skin.",
      es: "Los dispositivos fabricados a partir de tejidos animales o derivados tratados para ser no viables son Clase III, salvo que estén destinados a entrar en contacto únicamente con piel intacta.",
    },
    apply: (a) => {
      if (!has(a, "special", "animal") || is(a, "animalSkin", "yes")) return null;
      return r("III", "It is made from non-viable animal tissues or derivatives and contacts more than intact skin.", "Está fabricado con tejidos animales o derivados no viables y entra en contacto con algo más que piel intacta.");
    },
  },
  {
    n: 18,
    group: { en: "Special rules", es: "Reglas especiales" },
    title: { en: "Blood bags", es: "Bolsas para sangre" },
    summary: {
      en: "Notwithstanding the other rules, blood bags are Class IIb.",
      es: "Sin perjuicio de las demás reglas, las bolsas para sangre son Clase IIb.",
    },
    apply: (a) =>
      has(a, "special", "bloodBag")
        ? r("IIb", "It is a blood bag, which the Decree places in Class IIb.", "Es una bolsa para sangre, que el Decreto ubica en Clase IIb.")
        : null,
  },
];
