# Fact-check — every claim in the script, and where it comes from

| # | Claim in the script | Status | Source |
|---|---|---|---|
| 1 | "A piece of paper every family gets… and most of us can't really read it" | Framed as the project's motivation, not a measured statistic; no number is stated on screen | `vita/README.md` "Problem"; `docs/ideas/vita.md` (health literacy framing). |
| 2 | "Nurses have a name for catching this — teach-back" | Verified | README "What it does" → Check; teach-back implemented in `apps/web/src/lib/teach-back.ts`, `components/vita/teach-step.tsx`. |
| 3 | "You photograph the discharge papers… simple spoken instructions in your own language… checks that you really understood" | Verified end-to-end on the live app | E2E run (Dec 15, 2026) on https://getvita.vercel.app: read → review → Spanish → teach-back, all passing. |
| 4 | "Vita reads a heart-failure sheet and sorts it — medicines, warning signs, appointments" | Verified live: 16 items extracted | E2E run; `components/vita/sections.ts` (six categories). |
| 5 | "Every item shows the line it came from, and you can fix anything" | Verified | `components/vita/review-step.tsx` ("From line N", edit/recategorise/add); README Read row. |
| 5b | "It doesn't always get everything, so you check its reading" | Verified: the review step exists for this, some translations fall back to English, and extraction is documented as imperfect | README translation row (154/156 passed, 2 fell back); review-step design; fallback notice in `listen-step.tsx`. |
| 6 | "Rewritten at a fifth-grade level — here in Spanish — and read aloud" | Verified live | E2E run; reading levels in `src/lib/translate.ts`; device speech in `components/vita/listen-step.tsx`. |
| 7 | "'Check in English' shows a back-translation and the original line" | Verified live | E2E run, `03`/`04` screenshots; `components/vita/listen-step.tsx` disclosure. |
| 8 | "The riskiest question comes first" | Verified | `src/lib/teach-back.ts` `pickTeachBackItems`: emergency → stopped med → warning → med → care → follow-up, up to 6. |
| 9 | "Vita stops her right there — replays the correct instruction, and puts the care team's number one tap away" | Verified live: "Esperaré hasta mañana…" flagged dangerous with call button | E2E run + `06-teach-danger.png`; `components/vita/teach-result.tsx`. |
| 10 | "She tries again, and this time she has it right" | Verified live: retry scored "Es correcto." | Screenshot capture session, second verdict logged. |
| 11 | "Ask Vita answers only from the papers and cites the line — forty milligrams, once a day" | Verified live: answer cites Línea 8 | E2E run; `src/lib/ask.ts` accepts only well-formed cited replies. |
| 12 | "Ask about chocolate… refuses to guess, and gives you a phone number" | Verified live | E2E run, refusal card with (555) 010-4477. |
| 13 | "A printable fridge card" | Verified live; Print opens the print dialog | E2E run; `components/vita/card-step.tsx`. |
| 14 | "The AI does the fuzzy work, and plain code checks it" | Verified | README "How the AI is used" table; `src/lib/extract.ts` (verbatim transcription copy), `translate.ts` (number check), `ask.ts` (cited-only acceptance). |
| 15 | "Instruction text is copied word for word from the photo" | Verified | `src/lib/extract.ts`: item text comes from the transcription, never model-written; README row "Read the photo". |
| 16 | "A translation that loses a number is rejected" | Verified | `src/lib/translate.ts`: every number in the source must appear in the back-translation; 3 tries then English fallback (README; 154/156 measured). |
| 17 | "On our small test sets, every dangerous answer was caught" + "we know that isn't proof" | Verified, and the script states the limitation out loud | `scripts/phase2-check.ts`: water-pill answer flagged 15/15 (EN/HI/ES); README notes sets are small and synthetic, not clinical validation. |
| 18 | "Every off-the-page question was refused" | Verified | `scripts/phase3-check.ts`: 10/10 refused; E2E run confirms the behaviour live. |
| 19 | "Vita isn't medical advice" | Verified: the disclaimer is in the product | `src/lib/ui-text.ts` `notAdvice` shown on instruction screens; footer. |
| 20 | "getvita.vercel.app" | Live and serving the current build | Deployed and aliased on Vercel; e2e run used it. |
| 21 | "We're a student team" | Consistent with the event | Devpost rules: students only; team context in `docs/SUBMISSION.md`. |

Not claimed anywhere in the script: HIPAA compliance, clinical validation,
voice-input accuracy numbers, user studies, pill-bottle reading (planned but
not built), multi-patient history, server-side storage.
