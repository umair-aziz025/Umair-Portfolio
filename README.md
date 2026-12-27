<p align="center"><img src="assets/mark.svg" width="68" alt="Umair Aziz’s mechanical owl emblem"></p>
<h1 align="center">Umair Aziz · Security & AI Portfolio</h1>

<p align="center">Application security · Full-stack development · AI research</p>

<p align="center">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-Markup-E34F26?style=for-the-badge&logo=html5&logoColor=white" />
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-Styling-1572B6?style=for-the-badge&logo=css3&logoColor=white" />
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img alt="Canvas" src="https://img.shields.io/badge/Canvas-Animation-E8AC79?style=for-the-badge" />
  <img alt="Responsive" src="https://img.shields.io/badge/Design-Responsive-34d399?style=for-the-badge" />
  <img alt="Build" src="https://img.shields.io/badge/Build-Not_Required-64748b?style=for-the-badge" />
  <img alt="Web Audio API" src="https://img.shields.io/badge/Web_Audio-Beat_Reactive-FF9138?style=for-the-badge" />
  <a href="https://www.umairazizlabs.com/"><img alt="Live on Vercel" src="https://img.shields.io/badge/Vercel-Live-16191D?style=for-the-badge&logo=vercel" /></a>
</p>

<p align="center">
  <a href="https://www.umairazizlabs.com/"><strong>Open portfolio</strong></a> ·
  <a href="Umair-Aziz-CV.pdf">One-page CV</a> ·
  <a href="https://ctf-writeups-webb.vercel.app/">CTF write-ups</a> ·
  <a href="https://www.linkedin.com/in/umairaziz001/">LinkedIn</a> ·
  <a href="https://github.com/umair-aziz025">GitHub</a>
</p>

The mechanical owl opens a tour of my security projects, published computer vision research and competition results. Scroll forward or backward to move between scenes, or jump directly to a section with the command palette.

**Try it in 30 seconds.** Hover over either owl or tap it to change the colour palette. Turn on sound, watch the owl’s eyes respond to the bass, then scroll into RAGShield and open its case study.

## 🎬 Portfolio walkthrough

Home brings together the opening owl, selected projects, research and About Me. Each of the following views has its own link and ends with the interactive Contact owl.

[Experience and education](https://www.umairazizlabs.com/#experience) · [Skills and tools](https://www.umairazizlabs.com/#skills) · [Competition highlights](https://www.umairazizlabs.com/#highlights) · [Awards and certifications](https://www.umairazizlabs.com/#awards) · [CTF write-ups](https://www.umairazizlabs.com/#writeups)

The awards carousel advances every five seconds while in view. Swipe or use the arrows to browse manually. Opening a credential pauses the carousel. Reduced motion starts it paused.

## 🦉 Controls and interactions

| Action | What happens |
| --- | --- |
| Hover over either owl | Preview the colours. Click to keep a colour and click again to return to amber. |
| Tap either owl | Cycle through amber, ice blue, violet, rose and mint. |
| Hover over text or tap it | Play a short glitch on the hero name, paragraph, button or footer label. Section headings stay still as their signatures appear once. |
| Select **Home**, the signature logo or **Back to top** | Replay the intro when the hero reaches the top. Scrolling down and back into the resting owl also triggers a replay. |
| Stay on the hero | The owl replays after 15 seconds at rest. Hidden tabs, open menus and dialogs reset the timer. |
| Refresh | Keep the current view. Opening a direct link such as [Skills](https://www.umairazizlabs.com/#skills) still takes you to that section. |
| Press **Ctrl + K** or **⌘ + K** | Search for sections, case studies and actions. |
| Press the backtick key <kbd>&#96;</kbd> or select **Terminal** | Open the local portfolio terminal. Try `help`, `whoami`, `ls`, `owl` or `flag`. |
| Select a skill or achievement | See related project work or open a detailed award view. |
| Press **Esc** | Dismiss the active dialog or mobile menu. |

## 🎧 Soundtrack and reactive effects

**[ToFik DJ — Abrakadabra](https://www.youtube.com/watch?v=hIZaKWYMHlQ)** plays through the sound control. The site starts silent and requests the MP3 only after a visitor enables sound.

- The track fades in, loops and resumes from the paused position. It softens when Contact comes into view.
- Seven visualiser bars show frequency levels. Bass peaks brighten the owl’s eyes and the reactor, send embers outward and gently pulse the artwork.
- Mechanical sounds accompany scene changes. They bypass the music analyser so they cannot trigger a false beat.
- Reduced motion keeps music available while disabling the beat-driven animation.

```mermaid
flowchart LR
  A[Sound enabled] --> B[Looping MP3]
  B --> C[Web Audio analyser]
  C --> D[Music volume]
  D --> E[Master volume]
  F[Mechanical effects] --> E
  E --> G[Audio output]
  C --> H[Frequency bars and bass detection]
  H --> I[Owl, reactor and embers]
```

The soundtrack is credited to ToFik DJ. If you fork this portfolio, replace the audio with a track you have permission to publish. Update the file path, accessible label and track credit in [index.html](index.html) and [site.js](site.js).

## 🛡️ Featured projects

| Project | What it does | Technologies |
| --- | --- | --- |
| [RAGShield](https://github.com/umair-aziz025/RAGShield) | Tests retrieval pipelines for prompt injection and data exposure. | React, TypeScript, Vite |
| [Pentest Audit Trail](https://github.com/umair-aziz025/pentest-audit-trail) | Lets reviewers verify exported evidence against signed records. | Ethereum, IPFS, SQLite |
| [PhishGuard Learn](https://github.com/umair-aziz025/phishguard-learn) | Teaches phishing recognition through interactive lessons. | React, TypeScript, Node.js |
| [Safety Compliance Detection](https://www.umairazizlabs.com/#research) | Tracks workers and matches protective equipment to each individual. | Python, YOLOv8l, Flask, PostgreSQL |
| [Dukaan Saathi](https://github.com/umair-aziz025/dukaan-saathi) | Supports multilingual orders and inventory updates for local shops. | React Native, Firebase, voice recognition |
| [AI Balance Assist](https://github.com/umair-aziz025/berg-balance-ai) | Helps physiotherapists review movement and compare visits. | React Native, MoveNet, Express, Firebase |
| [NazarSaathi](https://github.com/umair-aziz025/NazarSaathi) | Reads text and describes nearby objects in English or Urdu. | Object detection, OCR |

## 🔬 Research and recognition

**[An Auditable Real-Time Safety Compliance Detection System using YOLOv8l and Web Integration](https://academia.edu.pk/index.php/Journals/article/view/2462)**

My first-author paper combines equipment detection, worker tracking and a dashboard for reviewing safety records. The model achieved **0.928 mAP@0.5** and a **peak F1 of 0.94**.

- [About](https://www.umairazizlabs.com/#about) covers my transition from pre-medical studies to IT. [Experience](https://www.umairazizlabs.com/#experience) covers my career and university results.
- [Highlights](https://www.umairazizlabs.com/#highlights) includes the NYLP AI Hackathon, ZeroTrace CTF, and OffSec competitions.
- [Field notes](https://www.umairazizlabs.com/#writeups) links to my CTF archive covering cryptography, forensics, reverse engineering and web security.

## ⚙️ Motion and performance

The opening owl uses scroll-aware frame playback. Each view ends with Contact and displays the original spread-wing owl. A trimmed, reversible excerpt from the closing film plays on viewport entry and after 15 seconds at rest, then returns to the identical first-frame still. Between replays, the original head and pupil pixels respond to cursor movement or gentle idle glances while the wings flex in a continuous, softly paced stroke. The rendered frame feathers into the page background. Reduced motion keeps the artwork still; playback is muted and deferred until the owl is visible.

Selected work shows three projects on desktop, two on tablets and one on phones. It advances one card after five seconds in view. Use the arrows, swipe or pause playback. Reduced motion starts the carousel paused.

CSS rotates the skills map while keeping labels upright and gently moves the helmet and project previews. The middle sections skip the old video clips and sprite sequences.

## 📁 Repository guide

| Path | Responsibility |
| --- | --- |
| [index.html](index.html) | Page sections, project links, media references and dialogs |
| [styles.css](styles.css) | Responsive layouts, theme colours, signature lettering and glitch animations |
| [folio.css](folio.css) | Project gallery, experience timeline, responsive skills map and section layouts |
| [motion.js](motion.js) | Canvas rendering, owl playback, scroll transitions and particles |
| [guardian.js](guardian.js) | Contact owl cinematic playback and viewport/reduced-motion handling |
| [studio.js](studio.js) | Themes, command palette, terminal, GitHub statistics, skills and achievements |
| [site.js](site.js) | Navigation, project filters, audio playback, frequency analysis and mechanical sounds |
| [assets/](assets/) | Artwork and local Manrope, Inter, IBM Plex Mono and Mrs Saint Delafield fonts |
| [reels/](reels/) | WebP sprite sheets |
| [media/](media/) | MP4 clips, WebP posters and the MP3 soundtrack |
| [Umair-Aziz-CV.pdf](Umair-Aziz-CV.pdf) | One-page résumé behind **Download CV** |

## ⚡ Run locally

The site uses HTML, CSS and vanilla JavaScript. It requires no package installation or build step.

```bash
git clone https://github.com/umair-aziz025/Umair-Portfolio.git
cd Umair-Portfolio
python -m http.server 8000 --bind 127.0.0.1
```

Open [127.0.0.1:8000](http://127.0.0.1:8000/). On Windows, use `py` if `python` is unavailable. Serve the repository root over HTTP so the browser can load local audio, fonts and animation assets consistently.

## 🚀 Deployment workflow

```mermaid
flowchart LR
  A[Edit and test locally] --> B[Push to main]
  B --> C[Vercel builds deployment]
  C --> D[Check production URL]
  D --> E[Verify media and controls]
```

The GitHub repository is connected to [Vercel production](https://www.umairazizlabs.com/). Keep the repository root as the publishing directory. When changing a versioned stylesheet or script, update its query string in `index.html` so visitors load the latest version.

## 🧪 Release checklist

- [ ] Test a desktop browser, a phone in portrait and landscape, and a phone requesting the desktop site.
- [ ] Scroll in both directions. Check the opening animation and confirm scrolling to Contact loads no additional reels.
- [ ] Check Home, Back to top, the idle replay and the closing owl.
- [ ] Confirm the MP3 stays unloaded until sound is enabled. Test pause, resume, looping and the visualiser.
- [ ] Try all five themes, touch gestures, keyboard navigation and reduced motion.
- [ ] Verify the project filters, case studies, publication link and CV download on the production URL.

## 🤝 Contact

**Umair Aziz** · Mirpur, Azad Jammu & Kashmir, Pakistan

For application security work, AI research or collaboration, [connect on LinkedIn](https://www.linkedin.com/in/umairaziz001/) or [visit the portfolio](https://www.umairazizlabs.com/#contact).
