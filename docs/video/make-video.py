"""Draft demo video from the app screenshots: captions + macOS `say` voice-over.
Usage: python3 make-video.py <screenshots dir> <work dir> <output.mp4>
Needs: Pillow, ffmpeg, macOS `say`."""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

SHOTS, WORK, OUT = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
WORK.mkdir(parents=True, exist_ok=True)
W, H = 1920, 1080
BG = (12, 12, 14)
ACCENT = (220, 38, 38)
VOICE = "Ava (Premium)"
FONT = "/System/Library/Fonts/HelveticaNeue.ttc"


def font(size, bold=False):
    return ImageFont.truetype(FONT, size, index=1 if bold else 0)


def wrap(draw, text, fnt, width):
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if draw.textlength(trial, font=fnt) <= width:
            line = trial
        else:
            lines.append(line)
            line = word
    lines.append(line)
    return lines


def card(title, lines, subtitle=None):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((140, 200), title, font=font(110, True), fill="white")
    y = 360
    if subtitle:
        d.text((140, y), subtitle, font=font(48), fill=(170, 170, 175))
        y += 120
    for line in lines:
        d.rectangle((140, y + 14, 152, y + 46), fill=ACCENT)
        d.text((180, y), line, font=font(46), fill="white")
        y += 84
    return img


def shot(name, caption):
    img = Image.new("RGB", (W, H), BG)
    s = Image.open(SHOTS / name).convert("RGB")
    s.thumbnail((W - 160, H - 230))
    img.paste(s, ((W - s.width) // 2, 40))
    d = ImageDraw.Draw(img)
    d.rectangle((0, H - 170, W, H), fill=(24, 24, 28))
    d.rectangle((0, H - 170, 10, H), fill=ACCENT)
    fnt = font(44)
    for i, line in enumerate(wrap(d, caption, fnt, W - 160)[:2]):
        d.text((80, H - 145 + i * 58), line, font=fnt, fill="white")
    return img


scenes = [
    (card("Vita", ["Read the discharge papers", "Explain them in your language", "Check understanding with teach-back"],
          "Discharge instructions your family actually understands"),
     "Every day, families leave hospital with pages of medical English. They nod at the nurse, go home, and get it wrong. Vita fixes that."),
    (shot("01-upload.png", "Take a photo of the discharge papers — or try a synthetic sample."),
     "You start by taking a photo of the discharge papers. For this demo, we'll use a synthetic heart failure patient."),
    (shot("02-review.png", "Every instruction is sorted, editable, and shows the exact line it came from."),
     "Vita reads every line and sorts it: emergencies, warning signs, medicines, home care. Each item shows the line it came from, and you can fix anything before moving on."),
    (shot("03-listen.png", "Simple words, the caregiver's language (25 supported), read aloud."),
     "Then it explains each instruction in simple words, in the caregiver's language, here Spanish, and reads it out loud. Even the buttons are translated."),
    (shot("04-check-in-english.png", "\"Check in English\": a back-translation and the original line, so anyone can verify."),
     "Under every card, Check in English shows a back translation and the original line, so a nurse or family member can verify it. Any translation that drops a dose or a number is rejected automatically."),
    (shot("05-teach-question.png", "Teach-back: answer in your own words, by voice or text."),
     "Now the key step. Vita checks understanding the way nurses do, with teach-back. It asks about the riskiest instructions first. Here the caregiver says she would stop the water pill if her mother feels dizzy."),
    (shot("06-teach-danger.png", "A dangerous answer is caught on the spot — with the correct instruction and a call button."),
     "That answer could put her back in the emergency room. Vita catches it immediately, replays the correct instruction, and puts the care team's number one tap away."),
    (shot("06b-teach-understood.png", "Try again: now it's right."),
     "She tries again, and this time she has it right."),
    (shot("07-nurse-summary.png", "A one-page English summary for the nurse — including the dangerous first answer."),
     "The nurse gets a one page summary in English, including the dangerous first answer, so nothing slips through."),
    (shot("08-ask-vita.png", "Ask Vita answers only from the papers, cites the line — or refuses and gives the number."),
     "At home, the family can ask questions. Vita answers only from the discharge papers and cites the line. Asked about ibuprofen, which the papers don't mention, it refuses to guess and shows the care team's number."),
    (shot("09-fridge-card.png", "A printable fridge card in the caregiver's language."),
     "And they can print a fridge card in their own language, with emergency signs, medicines, and phone numbers."),
    (card("Built to be safe", [
        "The model reads and explains; code checks",
        "Instruction text and phone numbers copied verbatim",
        "Translations that change a number are rejected",
        "0 of 15 dangerous answers missed in testing",
        "10 of 10 out-of-document questions refused",
        "18 of 18 simulated phone photos read correctly",
    ]),
     "Under the hood, the AI reads and explains, and code checks its work. Instructions and phone numbers are copied word for word. Translations can't change a number. In our tests, no dangerous answer was missed, every out of document question was refused, and every simulated phone photo was read correctly, including the exact doses."),
    (card("Vita", ["vita-henna.vercel.app", "github.com/Anurag-S1ngh/vita"], "Understand before you go home."),
     "Vita. Understand before you go home."),
]

segments = []
for i, (img, narration) in enumerate(scenes):
    frame, audio, seg = WORK / f"f{i:02}.png", WORK / f"a{i:02}.aiff", WORK / f"s{i:02}.mp4"
    img.save(frame)
    subprocess.run(["say", "-v", VOICE, "-r", "175", "-o", str(audio), narration], check=True)
    dur = float(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(audio)],
        capture_output=True, text=True, check=True).stdout)
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-loop", "1", "-i", str(frame), "-i", str(audio),
        "-af", "apad=pad_dur=0.8", "-t", f"{dur + 0.8:.2f}",
        "-c:v", "libx264", "-tune", "stillimage", "-pix_fmt", "yuv420p", "-r", "30",
        "-c:a", "aac", "-ar", "48000", "-ac", "2", str(seg)], check=True)
    segments.append(seg)
    print(f"scene {i}: {dur + 0.8:.1f}s")

listing = WORK / "list.txt"
listing.write_text("".join(f"file '{s}'\n" for s in segments))
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(listing),
                "-c", "copy", "-movflags", "+faststart", str(OUT)], check=True)
print(OUT)
