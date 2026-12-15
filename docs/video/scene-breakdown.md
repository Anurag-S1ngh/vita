# Scene breakdown — production plan

Record the demo on the live app (https://getvita.vercel.app), desktop,
1440×900, at 100% zoom, light theme. Use the heart-failure sample and
Spanish, exactly as in the screenshots. Every interaction below was performed
successfully in the end-to-end test of the live site.

| Timestamp | Visual direction | Voiceover | On-screen text |
|---|---|---|---|
| 0:00–0:10 | Title card, cream background, "Vita" in Halant serif, tagline below. Fade out. | "Every year, millions of people leave a hospital holding a piece of paper they can't really read. And that paper decides what medicine they take at home." | "Vita — discharge instructions your family actually understands" |
| 0:10–0:25 | Printed discharge sheet on a table; a hand folds it into a drawer. No app yet. Slow zoom. | "If that paper is written in medical English and your English is limited, you nod, you go home, and you get it wrong. Nurses have a name for catching this — teach-back — but it ends at the hospital door." | "medical English → nod → get it wrong at home" |
| 0:25–0:40 | Cut to getvita.vercel.app hero. Click **Take a photo**; the file picker appears, cancel it. Then show the sample row and cursor over **Heart failure**. | "So we built Vita. It's a web app. You photograph the discharge papers, and Vita turns them into simple spoken instructions in your own language — and then checks that you really understood." | "photo in → simple words, out loud → teach-back" |
| 0:40–0:55 | Click **Heart failure**. Cut the wait to a 1-second blink (show ~3s of the reading state). On "Check what Vita read", scroll slowly; stop on the furosemide item to show "From line 8". Select **Spanish**; click **Looks right — explain it in Spanish**. | "Here's a real run. Vita reads a heart-failure sheet and sorts it — medicines, warning signs, appointments. Every item shows the line it came from, and you can fix anything before you continue." | "you review before anything is translated" |
| 0:55–1:10 | On the Spanish instructions screen, scroll to "Medicinas para tomar". Open **Ver en inglés** so the back-translation and original line show. Click the speaker icon; let one sentence play with audio. | "Each instruction is rewritten at a fifth-grade level — here in Spanish — and read aloud. 'Check in English' shows a back-translation and the original line, so anyone can verify it." | "Check in English: back-translation + original line" |
| 1:10–1:35 | Click **Compruebe si entendió**. Show the question card on the blue panel. Type the wrong answer on screen: "Esperaré hasta mañana… no llamaré a nadie." Click **Revisar mi respuesta**; hold 2s on the red card. Click **Intentar de nuevo**, type "Llamo al 911 enseguida…", show the green "Es correcto." card. | "Then teach-back. The riskiest question comes first: what will you do if she has trouble breathing? 'I'll wait until tomorrow.' Vita stops her right there — replays the correct instruction, and puts the care team's number one tap away. She tries again, and this time she has it right." | "Dangerous: caught on the spot" |
| 1:35–1:52 | Back arrow → **Hacer una pregunta**. Type "¿Cuánta furosemida debe tomar y cuándo?"; show the answer and "Línea 8". Then type "¿Puede comer chocolate en Navidad?"; show the refusal with the phone button. Cut to **Tarjeta para el refrigerador**; click Print, close the dialog. | "At home, Ask Vita answers only from the papers and cites the line — forty milligrams, once a day. Ask about chocolate, and it refuses to guess, and gives you a phone number instead. There's also a printable fridge card." | "answers only from your papers · cited or refused" |
| 1:52–2:10 | Scroll the landing "Built to be safe" section past the six tiles. Fade to the closing card: Vita, getvita.vercel.app, github.com/Anurag-S1ngh/vita. | "Under the hood, the AI does the fuzzy work, and plain code checks it. Instruction text is copied word for word from the photo. A translation that loses a number is rejected. And in our tests — small, synthetic ones — every dangerous answer we threw at it was caught, and every off-the-page question was refused. Vita isn't medical advice. It's the conversation at discharge, in your language. Try it at getvita.vercel.app." | "getvita.vercel.app" |

**Transitions:** hard cuts between scenes 1→2→3; screen-capture continuity
with 8-frame cross-fades inside scenes 4–7; fade to card at the end.
**Waiting times:** the read and translate steps take 20–50 seconds on the live
app; cut them to a blink rather than speeding the footage up.
**Audio:** the scene-5 speaker line plays device TTS; keep it in sync by
recording that click last and trimming to the sentence.
