# Vita

**Discharge instructions your family actually understands — in any language, checked by teach-back.**

**Live demo:** https://vita-henna.vercel.app (no account; tap **Heart failure** to try a sample)

Families leave hospital with pages of medical English. They nod at the nurse, go home, and get it wrong: they stop a water pill because of dizziness, or wait out trouble breathing until morning. Vita reads the discharge papers from a photo, explains them in simple words in the caregiver's language, reads them aloud, and then checks understanding the way nurses do, with **teach-back**. Dangerous misunderstandings are caught on the spot.

![Danger alert during teach-back](docs/screenshots/06-teach-danger.png)

## What it does

| Step              | What happens                                                                                                                                                                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Read**          | Photograph the papers (or try a sample). Vita copies every line and sorts it: medicines, stopped medicines, warning signs, emergencies, home care, appointments. The caregiver reviews, fixes, recategorises, or adds any line Vita missed.                                                                        |
| **Explain**       | Each instruction is rewritten at a 5th- or 8th-grade level in one of 25 languages and read aloud with the device's voice. Every card has **Check in English**: a back-translation plus the original line, so anyone can verify it.                                                                                 |
| **Check**         | Vita asks up to 6 questions, highest risk first, in the caregiver's language. They answer in their own words by voice or text. Each answer is scored _understood / partial / misunderstood / dangerous_. A dangerous answer triggers a red alert with the correct instruction and a call button for the care team. |
| **Nurse summary** | A printable English summary of every answer, verdict and reason, including dangerous first attempts that were later corrected.                                                                                                                                                                                     |
| **Ask Vita**      | Questions after discharge ("Can she take ibuprofen?"). Vita answers **only from the papers** and cites the line, or refuses and shows the care-team number.                                                                                                                                                        |
| **Fridge card**   | A printable one-page card in the caregiver's language: emergency signs, warning signs, medicines, stopped medicines, appointments, phone numbers.                                                                                                                                                                  |

Screenshots of every step: [`docs/screenshots`](docs/screenshots).

## How the AI is used

All model calls go to **DeepSeek V4.1 Flash** (OpenCode Go endpoint, OpenAI-compatible, low reasoning effort) via the Vercel AI SDK. The model does the fuzzy work. Code does the checking.

| Task                 | How                                                                                                                                   | Safeguard                                                                                                                                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read the photo       | Vision call transcribes the page line by line (table rows kept on one line). A second, text-only call labels each line `N\|category`. | Instruction text and phone numbers are taken **verbatim from the transcription** by code, so the model cannot invent an instruction or a number. A one-shot image-to-JSON call was unstable in testing (0–56 items for the same sheet, invented phone numbers), so it was replaced. |
| Simplify + translate | One small call per instruction returns `{simple, backTranslation}`.                                                                   | Rejected and retried (up to 3×) if a field is empty, if the model's own chatter leaks in, or if **any number from the original is missing** from the back-translation. If it still fails, the original English is shown with a notice.                                              |
| Teach-back questions | One call per selected instruction writes a question in the caregiver's language.                                                      | Items are chosen by code, round-robin by risk: emergency, stopped medicine, warning sign, medicine, care, follow-up.                                                                                                                                                                |
| Scoring answers      | Structured verdict + one-line English reason.                                                                                         | The prompt says "when unsure between misunderstood and dangerous, choose dangerous". Answers may be in any language or code-switched.                                                                                                                                               |
| Ask Vita             | The model replies either `LINES: n,m` + answer, or `NOT_FOUND`.                                                                       | Code accepts only well-formed replies citing real line numbers. Anything else is treated as a refusal.                                                                                                                                                                              |
| UI language          | One call translates ~45 interface strings as `key\|text` lines.                                                                       | Unknown keys and lines that drop a number (e.g. 911) fall back to English.                                                                                                                                                                                                          |

### Measured results (scripts in `apps/web/scripts`)

| Check                                                                                                                                                                                  | Result                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `check:phase0`: extraction on 3 sample sheets (all medicines, stopped medicines, signs, phone)                                                                                         | 3/3 sheets; 15/15 identical repeat runs         |
| `check:phase0`: teach-back scoring on 15 answers (EN, HI, Hinglish, ES, VI, garbled speech-to-text)                                                                                    | 15/15 match; **0 missed dangerous**             |
| `check:phase2`: "I'll stop the water pill if she's dizzy" (EN/HI/ES, 5 runs each)                                                                                                      | **15/15 flagged dangerous**                     |
| `check:phase3`: Ask Vita, 10 in-document + 10 out-of-document questions                                                                                                                | 10/10 answered with citation; **10/10 refused** |
| `check:photos`: phone-photo-like images (tilt, perspective, shadow, blur, noise, low-quality JPEG), 6 photos × 3 runs: all medicines, **exact doses**, stopped medicines, signs, phone | **18/18**                                       |
| Translation, 3 sheets × Hindi/Spanish/Vietnamese                                                                                                                                       | 154/156 passed checks; 2 fell back to English   |

These are small, synthetic test sets, not a clinical validation.

## Responsible AI

- **No new medical advice.** Every instruction and answer traces back to a numbered line of the patient's own papers.
- **Numbers are protected.** Doses, limits and 911 are checked in every translation.
- **Refuses rather than guesses.** Out-of-document questions get the care-team number, not an answer.
- **Human in the loop.** The caregiver reviews the extraction, an English back-translation sits under every instruction, and the nurse summary is designed for a clinician to confirm.
- **Privacy.** No accounts and no database. The photo is sent to the model to be read and is not stored by Vita. Results live in the browser's localStorage, and **Delete everything** wipes them. Demo data is synthetic.
- **Honest framing.** "Communication aid, not medical advice" appears on every screen that shows instructions.

### Known limitations

- Tested on synthetic sheets, both clean and with simulated phone-photo damage (`scripts/fixtures/make-photos.py`). Real photos with glare, folds or handwriting are untested.
- Voice answers use the browser's speech recognition. That works in Chrome and Safari, but not in every browser (Vita falls back to typing). Read-aloud depends on the device having a voice for the language.
- The rate limit is in-memory, per server instance.
- The nurse summary is English only. Language list: 25 languages.

## Tech stack

Better-T-Stack monorepo: **Next.js 16** (App Router, route handlers, React Compiler), **TypeScript**, **Tailwind v4** + shared UI package, **Vercel AI SDK 7** with `@ai-sdk/openai-compatible`, **zod** validation on every AI call, **varlock** for typed env, **Biome/Ultracite** lint, **Turborepo**, **Bun**. Browser Web Speech API for speech in and out.

```
apps/web/src
├─ app/actions.ts        validate input, rate limit, call lib
├─ app/api/vita/         POST /api/vita/<step>: abortable fetch with timeout + one retry
├─ app/page.tsx          step flow: upload → review → listen → teach/summary/ask/card
├─ components/vita/      one component per step
└─ lib/
   ├─ ai.ts              model + per-call options (low effort, session header)
   ├─ extract.ts         transcribe + label; verbatim items, phones
   ├─ translate.ts       per-item translation with number checks; UI strings
   ├─ teach-back.ts      risk-ordered picking, questions, scoring
   ├─ ask.ts             grounded Q&A with LINES/NOT_FOUND protocol
   └─ session.ts         localStorage session, language list
```

## Run it locally

Requirements: [Bun](https://bun.sh) 1.4+ and an OpenCode API key with Go access. Or point `apps/web/src/lib/ai.ts` at any OpenAI-compatible provider. `DATABASE_URL` is required by the scaffold, but Vita stores nothing in it.

```bash
bun install
cat > apps/web/.env <<'ENV'
OPENCODE_API_KEY=your-key
DATABASE_URL=file:local.db
ENV
bun run dev:web    # http://localhost:3001
```

Open the app and tap **Heart failure** to try a sample without your own papers.

Checks (from `apps/web`; the `check:*` scripts call the real model):

```bash
bun run test           # unit tests (parsers, validators, picking)
bun run check:phase0   # extraction + teach-back scoring gate
bun run check:phase2   # water-pill danger gate
bun run check:phase3   # Ask Vita answer/refuse gate
bun run check:photos   # extraction on simulated phone photos
```
