# Production notes

## Central story
The safest discharge instructions are the ones the caregiver can actually say
back. Vita doesn't translate a document for people to read — it turns the
papers into a conversation in their language, and closes the loop by listening.

## Core value proposition
Photograph hospital discharge papers → hear them in simple words in your own
language → prove understanding by teach-back, with a dangerous answer caught
on the spot and a phone number one tap away.

## Target audience
Hackathon judges first; behind them, nurses and family caregivers of
hospital-discharged patients with limited English or low health literacy.
All demo content is a made-up heart-failure patient; no real records appear
anywhere.

## Strongest differentiator
Teach-back scoring on the caregiver's own words, in any language, with a
"dangerous" verdict that shows the correct instruction and the care-team
number. Second: the honesty rules — instructions copied verbatim from the
photo, numbers checked in every translation, and questions answered only from
the papers, cited by line, or refused.

## Verified technical details (say only these)
- Model: DeepSeek V4.1 Flash through an OpenAI-compatible endpoint, via the
  Vercel AI SDK. The vision call transcribes the page line by line; a second
  text-only call labels each line. One-shot image-to-JSON was tried and
  replaced because it invented content.
- Code, not the model, does the checking: item text and phone numbers are
  copied verbatim from the transcription; a translation missing any number
  from the original is retried and, after three tries, shown as the original
  English with a notice; Ask Vita replies are only accepted when they cite
  real line numbers, otherwise they count as a refusal.
- Next.js App Router, TypeScript, Tailwind, Vercel. No accounts, no database:
  the session lives in the browser's localStorage, "Delete everything" wipes
  it, and a per-IP rate limit (60 AI calls / 10 min) protects the endpoint.
- Measured on small synthetic test sets (scripts in `apps/web/scripts/`):
  15/15 dangerous water-pill answers flagged in EN/HI/ES; 10/10
  off-the-document questions refused; 18/18 simulated phone photos read with
  exact doses. Say "in our tests — small, synthetic ones" when quoting these.

## Pronunciation
- furosemide: "fyur-OH-seh-mide"
- teach-back: two words, stress on "back"
- DeepSeek: "Deep Seek"
- AHRQ: not spoken in the video; if used, "A-H-R-Q"

## Tone and pacing
Calm, plain, first person ("we built"). No hype words. Speak at ~145 words
per minute; pause half a second after "you get it wrong", two seconds after
the danger card appears, and before "Vita isn't medical advice". The close
should sound like relief, not like a sales line.

## Music and sound design
- One quiet piano or soft-nylon loop, ~60 BPM, ducked −14 dB under narration.
- Remove it entirely under scene 6 so the danger moment lands in near-silence;
  resume it softly on "She tries again".
- Sound effects: one soft click for each button press; a single low "pulse"
  when the danger card appears; paper slide when the drawer closes in
  scene 2. Nothing else.
- Scene 5: the device voice reading the Spanish line is part of the design;
  record it clean and let it finish.
