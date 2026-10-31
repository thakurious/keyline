# QuizCard

A check question at the end of a theory chapter, or in the placement test.

- `question`, `options`, `answer` (index), `selected` (for previews), `explanation` (shown after answering, teaching either way), `eyebrow`, `count` ("2 / 5").
- `mode: 'play'` asks the player to answer on the MIDI keyboard (`playPrompt` names what the app is waiting for). Prefer play questions whenever the answer is a note, chord or scale.
- Keyboard shortcuts A to D pick an option. A wrong answer is never punished with lost XP; the chapter passes at 80%.
