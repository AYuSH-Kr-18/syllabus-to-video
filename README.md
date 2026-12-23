<p align="center">
  <img src="docs/banner.png" alt="syllabus-to-video: your notes in, one narrated, animated explainer video out" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-1f8a7d?style=flat-square" alt="MIT licence"></a>
  <img src="https://img.shields.io/badge/Claude_Code-skill-d9644a?style=flat-square" alt="Claude Code skill">
  <img src="https://img.shields.io/badge/voice_and_pictures-made_locally-f0a93b?style=flat-square" alt="Voice and pictures made locally">
  <img src="https://img.shields.io/badge/tested_on-Linux-51607a?style=flat-square" alt="Tested on Linux">
</p>

<p align="center">
  <a href="#-see-it">See it</a> ·
  <a href="#-install">Install</a> ·
  <a href="#-make-your-first-video">First video</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="#-time-size-and-cost">Time and cost</a> ·
  <a href="#-limits">Limits</a> ·
  <a href="#-questions">Questions</a>
</p>

Give [Claude Code](https://claude.com/claude-code) a syllabus, lecture notes or slides. It plans **one connected story**, writes and checks the
script, speaks it, draws every scene, and gives you a finished video with chapters and subtitles. You approve each
stage before the next one starts.

## 🎬 See it

<p align="center">
  <a href="docs/example.mp4"><img src="docs/clip.gif" alt="A lake, a fish and a question: does ice form at the top or the bottom?" width="720"></a><br>
  <a href="docs/example.mp4"><b>▶ Watch the one-minute example with sound</b></a>
</p>

| | |
|:---:|:---:|
| ![Water molecules crowded in liquid and in open rings in ice](docs/scene-1.png)<br>**Ideas drawn, not just listed** | ![A map with the finished chapter ticked and the next one lit](docs/scene-2.png)<br>**A map between chapters** |
| ![A scale where a block of water outweighs a block of ice](docs/scene-3.png)<br>**Key facts on screen, with the reason** | ![A frozen lake with fish swimming below the ice](docs/scene-4.png)<br>**Everyday examples tied to the theory** |

The example's [script](skills/make-video/template/videos/example/02_script.md) and [drawings](skills/make-video/template/studio/src/example) are in this repository.

### Two looks

| Storybook | Night |
|:---:|:---:|
| ![The storybook look: warm colours on cream paper](skills/make-video/looks/storybook.png) | ![The night look: the same drawings on dark blue](skills/make-video/looks/night.png) |

## 📦 Install

**1. Have these ready**

| Needed | Why |
|---|---|
| [Claude Code](https://claude.com/claude-code) | Plans, writes and draws |
| [Node.js](https://nodejs.org) 18 or newer | Runs Remotion, which turns the drawings into video |
| [ffmpeg](https://ffmpeg.org) | Joins the chapters and evens out the sound |
| Python 3.9 or newer, and [uv](https://docs.astral.sh/uv/) | Run the voice. Without uv, you need a Python from 3.10 to 3.13 |

**2. Add the skill**

```bash
npx skills add AYuSH-Kr-18/syllabus-to-video --global --agent claude-code
```

<details>
<summary>Or install it by hand</summary>

```bash
git clone https://github.com/AYuSH-Kr-18/syllabus-to-video
mkdir -p ~/.claude/skills
cp -r syllabus-to-video/skills/make-video ~/.claude/skills/
```

</details>

The voice and Remotion are downloaded on the first run, after Claude has shown you the sizes and you have agreed.

## 🚀 Make your first video

Open Claude Code in an empty folder and type:

```
/make-video path/to/notes.pdf
```

To continue another day, type `/make-video` in the same folder. It picks up at the first unfinished step.

## 🧭 How it works

<p align="center">
  <img src="docs/steps.png" alt="Five steps: questions, topic map, script, sample chapter, final video" width="100%">
</p>

1. **Questions, and straight answers.** Who is it for? Exam or curiosity? Which voice and look? Every question comes with a
   recommended answer. Claude then checks your computer, makes the example as a speed test, and tells you on one page
   how long your video should take, what the alternatives are and what it can't do.
2. **Topic map.** Every topic gets a place in one story that runs from the first chapter to the last. *You approve it.*
3. **Script.** Facts are checked against your materials, then the whole script is reviewed twice. *You approve it.*
4. **Sample chapter.** You watch one finished chapter before the rest are made. *You approve it.*
5. **Final video.** An mp4 with chapter markers, and an `.srt` subtitle file. *You approve it.*

Prefer less waiting? Choose two approval stops, or only one.

<details>
<summary><b>What happens under the hood</b></summary>

```mermaid
flowchart LR
    A[Your notes] --> B[Topic map]
    B --> C[Script]
    C --> D[Kokoro speaks it]
    C --> E[Claude draws scenes in code]
    D -- start time of every sentence --> E
    E --> F[Remotion renders]
    F --> G[ffmpeg joins]
    G --> H[Video and subtitles]
```

The voice records when each sentence starts, and every drawing is timed to a sentence, so pictures and words stay
together. Facts on screen are copied from the script, so the two can't drift apart.

</details>

<details>
<summary><b>What you can choose</b></summary>

| Choice | Default | Others |
|---|---|---|
| Voice | Warm woman | Clear woman, calm man, deep man, British woman or man, compared from samples of your own topic |
| Look | Storybook | Night, or a new style drawn for your subject |
| Length | As long as the topics need | A fixed length, or several parts |
| Approval stops | 4 | 2 or 1 |
| First script review | Gemini if installed, otherwise Claude | Claude only |
| Size | 1080p, 30 frames a second | 720p |
| Computer | Cooler and quieter | Full speed |
| Sound effects, subtitles | On | Off |

</details>

<details>
<summary><b>How it teaches</b></summary>

One running story, everyday examples before theory, terms explained before they are used, key facts kept on screen
long enough to copy, short pauses to guess the answer, and the diagrams from your notes redrawn so you
recognise them in the exam. All the rules are in [TEACHING.md](skills/make-video/TEACHING.md).

</details>

## ⏱ Time, size and cost

| | |
|---|---|
| **Money** | Nothing besides your Claude plan |
| **Rendering** | 37 minutes of video took about 10 minutes on a laptop with an i5-12450HX. The speed test estimates yours. |
| **Claude's work** | Our 40-minute video took over an hour of work and about 230,000 output tokens, plus reading. A smaller plan may need several sessions. |
| **Download** | About 640 MB, once per project folder |
| **Disk** | About 1.4 GB. Delete the project folder to remove it; the download caches of uv and npm stay in your home folder. |
| **Graphics card** | Not needed. An NVIDIA card, if you have one, speeds up saving the video. |

## 🚧 Limits

- **Tested on one Linux laptop.** macOS and Windows are untested. If you try them, please [open an issue](https://github.com/AYuSH-Kr-18/syllabus-to-video/issues) and say how it went.
- **Tested in English.** The voice also speaks Spanish, French, Hindi, Italian and Brazilian Portuguese, but the font has
  Latin letters only.
- **Claude can't hear or watch the result.** It checks still pictures, loudness and subtitle times. Watch it yourself
  before you share it.
- **Mistakes can survive two reviews.** Check anything you will rely on in an exam.

## 💬 Questions

<details>
<summary><b>Do my notes leave my computer?</b></summary>

Claude reads your materials and script, as in any Claude Code session. If you choose the Gemini review, the script also goes to
Google. The voice, drawings and video are made on your computer.

</details>

<details>
<summary><b>Can I publish the videos?</b></summary>

That depends on your materials: use ones you have the right to use. Companies with more than three people also need a
Remotion licence (see below).

</details>

<details>
<summary><b>The voice says a word wrong. What now?</b></summary>

Tell Claude how it should sound. The respelling is saved in the video's `pronounce.json`, and only the chapters with that word
need to be made again.

</details>

<details>
<summary><b>Can I change a finished video?</b></summary>

Yes. Tell Claude what to change; only the changed chapters are rendered again.

</details>

## 🙏 Built with

| Part | Licence |
|---|---|
| This repository | [MIT](LICENSE) |
| [Remotion](https://www.remotion.dev), draws the video | [Its own licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md): free for individuals, non-profits and companies of up to 3 people. **Larger companies need a paid licence.** |
| [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), the voice | Apache 2.0 |
| [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx), runs the voice | MIT; it installs phonemizer and eSpeak NG, which are GPL 3 |
| [Sora](https://github.com/sora-xor/sora-font), the font | [SIL Open Font License](skills/make-video/template/studio/public/Sora-OFL.txt) |
| [ffmpeg](https://ffmpeg.org) | LGPL or GPL |

Only the font is included here. Everything else comes from its makers when you set up.
