# syllabus-to-video

A skill for [Claude Code](https://claude.com/claude-code) that turns a syllabus, notes or slides into one narrated, animated explainer
video. The voice and the pictures are made on your own computer, with no paid service besides Claude.

![A lake freezing from the top, with a fish waiting for the answer](docs/clip.gif)

[Watch the whole one-minute example, with sound](docs/example.mp4). It was made with this workflow, and its
[script](skills/make-video/template/videos/example/02_script.md) and [drawings](skills/make-video/template/studio/src/example) are included.

| Storybook | Night |
|---|---|
| ![Storybook look](skills/make-video/looks/storybook.png) | ![Night look](skills/make-video/looks/night.png) |

## Install

You need Claude Code, [Node.js](https://nodejs.org) 18 or newer, [ffmpeg](https://ffmpeg.org), Python 3.9 or newer, and [uv](https://docs.astral.sh/uv/) (or a Python from 3.10 to 3.13).

```
npx skills add AYuSH-Kr-18/syllabus-to-video --global --agent claude-code
```

Or copy the folder `skills/make-video` into `~/.claude/skills/` yourself.

## Make a video

Open Claude Code in an empty folder and type:

```
/make-video path/to/notes.pdf
```

1. **Questions and facts first.** Claude asks who the video is for, how long, which voice and which look, each with a
   recommended answer. It checks your computer, asks before downloading anything, makes the example video as a speed test, and
   tells you on one page how long your video should take, what the alternatives are and what the limits are.
2. **Topic map.** You approve the order and the story.
3. **Script.** Facts are checked against your materials, then the script is reviewed twice.
4. **Sample chapter.** You see and hear one chapter before the rest is made.
5. **Final video.** An mp4 with chapter markers, and a subtitle file.

Prefer less waiting? Choose two approval stops, or only one. To continue another day, type `/make-video` again.

## What it needs

| | |
|---|---|
| Download | About 640 MB: voice model 354 MB, voice engine, Remotion, and the browser it draws with |
| Disk | About 1.4 GB, inside the project folder. Delete the folder to remove it. The download caches of uv and npm stay in your home folder, as with any project. |
| Pictures | Two looks, storybook and night, and drawings made for your topic |
| Graphics card | Not needed. An NVIDIA card is used to save the video faster when there is one. |
| Time | On an 8-core laptop, 37 minutes of video rendered in about 10. `setup.py` measures yours. |
| Claude | Our 40-minute video took Claude over an hour of work and about 230,000 output tokens, plus reading. On a smaller plan that can mean several sessions; the work resumes where it stopped. |

## Limits

- **Tested on one Linux laptop only.** macOS and Windows are untested; reports are welcome.
- **Tested in English only.** The voice also speaks Spanish, French, Hindi, Italian and Brazilian Portuguese. The font has Latin letters only.
- Claude cannot hear the voice or watch the motion. It checks still pictures, loudness and subtitle times, so watch the
  result yourself.
- Two reviews catch many mistakes, not all. Check what you will rely on in an exam.
- Your materials and script are read by Claude. With the optional Gemini review, the script also goes to Google.
- Use materials you have the right to use, above all if you publish the video.

## Built with

| Part | Licence |
|---|---|
| This repository | [MIT](LICENSE) |
| [Remotion](https://www.remotion.dev), draws the video | [Own licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md): free for individuals, non-profits and for-profit companies of up to 3 people. **Larger companies need a paid licence.** |
| [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M), the voice | Apache 2.0 |
| [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx), runs the voice | MIT; it installs phonemizer and eSpeak NG, which are GPL 3 |
| [Sora](https://github.com/sora-xor/sora-font), the font | SIL Open Font License, included |
| [ffmpeg](https://ffmpeg.org) | LGPL or GPL, installed by you |

Only the font is included here. The rest is downloaded from its makers when you run the setup.
