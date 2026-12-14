# Devpost submission draft — Vita

Links are filled in. A draft video (2:15, synthetic voice-over) is at `docs/video/vita-demo.mp4`; regenerate it with `docs/video/make-video.py`. Upload it to YouTube (or record your own from the script below), then paste these sections into Devpost.

---

## 1. Project name and overview

**Vita: discharge instructions your family actually understands.**

Photograph hospital discharge papers. Vita explains them in simple words in your language, reads them aloud, and then checks that you really understood, the way nurses do with "teach-back". If an answer would cause harm ("I'll stop the water pill if she gets dizzy"), Vita stops you on the spot, replays the correct instruction, and puts the care-team number one tap away.

## 2. Problem and solution

**Who:** adult caregivers taking a family member home from hospital, especially those with limited English or low health literacy.

**Problem:** discharge instructions are dense medical English, handed over at the most stressful moment. People say "yes, I understand" to avoid slowing things down, then go home and make dangerous mistakes: stopping a diuretic because of dizziness, skipping a blood thinner, waiting out chest pain. Nurses use teach-back to catch this, but there is rarely time, and rarely a shared language.

**Solution:**

1. **Read:** a photo becomes a structured, reviewable list. Every item cites the line it came from.
2. **Explain:** each instruction is simplified and translated (25 languages), read aloud, and paired with an English back-translation for verification.
3. **Check:** voice or text teach-back on the highest-risk items, with a danger alert and a printable English nurse summary.
4. **Ask & keep:** grounded Q&A that refuses anything the papers don't say, plus a fridge card in the caregiver's language.

## 3. AI implementation

- **Model:** DeepSeek V4.1 Flash (vision + text) through an OpenAI-compatible endpoint, called with the Vercel AI SDK from a Next.js route handler. Low reasoning effort.
- **Reading:** a two-step pipeline. A vision transcription first, then line labelling as `N|category`. Code copies instruction text and phone numbers verbatim from the transcription, so the model cannot invent them. (A single image-to-JSON call was unstable in testing: 0–56 items for the same sheet, and it invented phone numbers.)
- **Translation:** one call per instruction returns `{simple, backTranslation}`. Code rejects outputs that drop any number (dose, limit, 911) or leak model chatter, retries up to 3 times, and otherwise shows the original English with a notice.
- **Teach-back:** code picks up to 6 items by risk. The model writes questions in the caregiver's language and scores answers in any language, or code-switched, as understood, partial, misunderstood or dangerous. When unsure, it leans to dangerous.
- **Ask Vita:** the model must reply `LINES: n,m` + answer, or `NOT_FOUND`. Code accepts only replies that cite real lines. Everything else becomes a refusal with the care-team number.
- **Speech:** browser Web Speech API for read-aloud and voice answers.

**Evaluation scripts** (in the repo, run against the real model):

- Extraction: 3/3 sheets correct, 15/15 identical repeat runs.
- Teach-back: 15/15 test answers across 5 languages, **0 dangerous answers missed**.
- Danger gate: "stop the water pill if dizzy" in EN/HI/ES, **15/15 flagged**.
- Ask Vita: 10/10 in-document answered with citations, **10/10 out-of-document refused**.

These are small synthetic test sets, not clinical validation.

## 4. Working demo

- Live app: https://vita-henna.vercel.app
- No account needed. On the start screen, tap **Heart failure** to load a synthetic discharge sheet.
- Suggested path: choose a language → listen → **Check my understanding** → on the water-pill question answer _"I'll stop the water pill if she feels dizzy"_ → see the danger alert → **Ask a question**: "Can she take ibuprofen?" → see the refusal → **Fridge card**.

## 5. Screenshots

Upload from `docs/screenshots/` in this order: 01-upload, 03-listen, 04-check-in-english, 06-teach-danger, 07-nurse-summary, 08-ask-vita, 09-fridge-card, 02-review.

## 6. Source code

https://github.com/Anurag-S1ngh/vita (setup is in the README).

## 7. Demo video (2–4 min) — script

| Time      | Shot                                                                                         | Voice-over                                                                                                                                                                                                   |
| --------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0:00–0:20 | Stack of discharge papers; caregiver nodding                                                 | "Every day, families leave hospital with pages of medical English. They nod, go home, and get it wrong."                                                                                                     |
| 0:20–0:40 | Tap **Heart failure** sample → review screen                                                 | "Vita reads the papers from a photo. Every instruction shows the exact line it came from, and you can fix anything."                                                                                         |
| 0:40–1:05 | Pick Spanish (or Hindi) → listen cards, tap speaker, open **Check in English**               | "It explains each instruction in simple words, in your language, out loud, with an English back-translation anyone can check."                                                                               |
| 1:05–1:50 | Teach-back: water-pill question → dangerous answer → red alert → Try again → correct → green | "Then it checks understanding the way nurses do. This answer would put her back in the ER. Vita catches it, replays the instruction, and the care-team number is one tap away."                              |
| 1:50–2:10 | Nurse summary                                                                                | "The nurse gets a one-page English summary, including the dangerous first answer."                                                                                                                           |
| 2:10–2:35 | Ask Vita: fluids question (answer + line), ibuprofen (refusal)                               | "Later questions are answered only from the papers, with the source line. If the papers don't say, Vita won't guess."                                                                                        |
| 2:35–2:50 | Fridge card                                                                                  | "And a fridge card in your language."                                                                                                                                                                        |
| 2:50–3:20 | Architecture slide + test numbers                                                            | "Under the hood: the model reads and explains; code checks. Numbers can't change, answers must cite lines. In our tests, zero dangerous answers were missed and every out-of-document question was refused." |
| 3:20–3:30 | Logo                                                                                         | "Vita. Understand before you go home."                                                                                                                                                                       |

## Built with

nextjs · react · typescript · tailwindcss · vercel-ai-sdk · deepseek · zod · bun · turborepo · web-speech-api
