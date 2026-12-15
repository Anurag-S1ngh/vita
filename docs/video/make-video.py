"""Draft demo video from the app screenshots: captions + macOS `say` voice-over.
Usage: python3 make-video.py <screenshots dir> <work dir> <output.mp4>
Needs: Pillow, ffmpeg, macOS `say`. Fonts (OFL) are in ./fonts."""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SHOTS, WORK, OUT = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
WORK.mkdir(parents=True, exist_ok=True)
W, H = 1920, 1080
# The app's palette: cream paper, espresso ink, taupe secondary text.
PAPER = (250, 246, 240)
BAND = (243, 239, 231)
INK = (43, 24, 10)
TAUPE = (138, 124, 112)
DANGER = (180, 35, 24)
VOICE = "Ava (Premium)"
FONTS = Path(__file__).parent / "fonts"


def serif(size):
    return ImageFont.truetype(str(FONTS / "Halant-Regular.ttf"), size)


def sans(size, weight=400):
    fnt = ImageFont.truetype(str(FONTS / "Geist.ttf"), size)
    fnt.set_variation_by_axes([weight])
    return fnt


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
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    d.text((160, 170), title, font=serif(150), fill=INK)
    y = 400
    if subtitle:
        d.text((160, y), subtitle, font=sans(50), fill=TAUPE)
        y += 130
    for line in lines:
        d.ellipse((160, y + 22, 176, y + 38), fill=INK)
        d.text((204, y), line, font=sans(46, 500), fill=INK)
        y += 82
    return img


def shot(name, caption):
    img = Image.new("RGB", (W, H), PAPER)
    s = Image.open(SHOTS / name).convert("RGB")
    s.thumbnail((W - 200, H - 250))
    x, y = (W - s.width) // 2, 40
    # Soft shadow, then the screenshot with rounded corners.
    shadow = Image.new("L", img.size, 0)
    ImageDraw.Draw(shadow).rounded_rectangle((x, y + 14, x + s.width, y + s.height + 14), 28, fill=60)
    img.paste((214, 204, 192), mask=shadow.filter(ImageFilter.GaussianBlur(24)))
    mask = Image.new("L", s.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, s.width, s.height), 24, fill=255)
    img.paste(s, (x, y), mask)
    d = ImageDraw.Draw(img)
    d.rectangle((0, H - 170, W, H), fill=BAND)
    fnt = sans(44, 500)
    for i, line in enumerate(wrap(d, caption, fnt, W - 200)[:2]):
        d.text((100, H - 140 + i * 58), line, font=fnt, fill=INK)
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
     "Now the key step. Vita checks understanding the way nurses do, with teach-back. It asks about the riskiest instructions first: what will you do if she has trouble breathing, especially lying down? The caregiver answers that she will wait until tomorrow and not call anyone."),
    (shot("06-teach-danger.png", "A dangerous answer is caught on the spot — with the correct instruction and a call button."),
     "That is an emergency warning sign, and waiting could be deadly. Vita catches it immediately, replays the correct instruction, call 911, and puts the care team's number one tap away."),
    (shot("06b-teach-understood.png", "Try again: now it's right."),
     "She tries again: call 911 right away. This time she has it right."),
    (shot("07-nurse-summary.png", "A one-page English summary for the nurse — including the dangerous first answer."),
     "The nurse gets a one page summary in English, including the dangerous first answer, so nothing slips through."),
    (shot("08-ask-vita.png", "Ask Vita answers only from the papers, cites the line — or refuses and gives the number."),
     "At home, the family can ask questions. Vita answers only from the discharge papers and cites the line. Asked how much furosemide to take, it answers 40 milligrams every morning and points to line 8. Asked whether she can eat chocolate at Christmas, which the papers don't cover, it refuses to guess and shows the care team's number."),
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
    (card("Vita", ["getvita.vercel.app", "github.com/Anurag-S1ngh/vita"], "Understand before you go home."),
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
