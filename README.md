# Medical Device Classifier · Clasificador de dispositivos médicos

A static web app that guides you, step by step, to the risk class (I, IIa, IIb, III) of a medical device under **Colombian Decree 4725 of 2005** (INVIMA), showing the rule applied and a plain-language rationale.

Una app web estática que guía paso a paso hasta la clase de riesgo (I, IIa, IIb, III) de un dispositivo médico según el **Decreto 4725 de 2005** (INVIMA), con la regla aplicada y una justificación en lenguaje claro.

**Live:** https://manuelmelo2001.github.io/medical-device-classifier/

## How it works

- `rules.js` — the regulatory content, kept apart from the UI so it is easy to review: risk classes (Art. 5), the wizard questions with the Art. 2 definitions, and the 18 classification rules of Art. 7. Each rule returns the class it assigns, or `null` if it does not apply.
- `app.js` — the wizard, the bilingual interface (EN/ES) and the engine. Following Art. 6(d), when several rules apply, the highest class prevails; all applicable rules are shown.
- `index.html`, `styles.css` — no build step, no server, no tracking. Answers never leave the browser.

## Tests

`tests/cases.js` holds 121 real devices (wheelchair, Foley catheter, coronary stent, infusion pump, X-ray unit…) with the class expected from the MEDDEV 2.4/1 examples. Open `tests/run.html` from a local server or from the live site ([run the tests](https://manuelmelo2001.github.io/medical-device-classifier/tests/run.html)): it walks the real wizard for every device and compares the result.

## Disclaimer

The result is indicative and does not replace INVIMA's evaluation or the manufacturer's classification justification. In vitro diagnostic reagents are out of scope (Decree 3770 of 2004).

Source: [Decreto 4725 de 2005, Normograma INVIMA](https://normograma.invima.gov.co/normograma/compilacion/docs/decreto_4725_2005.htm).

Built by [Manuel Melo](https://manuelmelo2001.github.io/).
