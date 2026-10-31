# Judgement

Feedback on the last note or chord, shown in the HUD.

- `grade`: `perfect` (brass), `good` (success), `early` / `late` / `soft` / `hard` (warning), `miss` / `wrong` (danger). `detail`: the measurement ("+22 ms", "vel 41 → 64", "F♯ for F"). `word` overrides the default word.
- Every grade has a word, so colour is never the only signal. Accuracy grades come before timing grades: a wrong note is always reported as wrong, whatever the timing.
