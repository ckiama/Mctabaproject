# QuizMaster — Interactive Quiz Game

An interactive browser-based trivia game built with HTML5, CSS3, and Vanilla JavaScript, featuring 30 questions across **Kenya Trivia**, **Technology**, and **Science & Nature**.

## Features

- **3 Categories (30 Questions)**: Kenya Trivia, Technology, and Science & Nature (10 questions each).
- **Difficulty Levels**: Easy (20s, 1×), Medium (15s, 1.5×), and Hard (10s, 2×).
- **Timed Gameplay**: Visual countdown timer and progress bar, instant green/red feedback, 2-second pause between questions, and keyboard shortcuts (`1`–`4`).
- **Results & Answer Review**: Grade badge (`A`/`B`/`C`/`F`), breakdown of correct, incorrect, and timed-out answers, plus a full question-by-question review screen.
- **Persistent High Scores**: Top 10 leaderboard saved in `localStorage`.
- **Sound Effects & Animations**: Web Audio API sound effects (with mute toggle), slide-in question transitions, and confetti on high scores (80%+).

## Tech Stack

- HTML5
- CSS3 (Responsive Grid & Flexbox)
- Vanilla JavaScript (`localStorage`, Web Audio API, Canvas confetti)

## How to Run Locally

Open `index.html` directly in any modern browser, or serve the folder with a local server:

```bash
npx serve .
```
