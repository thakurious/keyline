# LessonNode

One lesson in the course map.

- `number` ("3.2", "3.C" for a Cue), `title`, `state`, `kind` (`lesson` default, `cue`, `review`, `reading`: a Crash Course chapter that must be read before the next lessons), `stars`, `minutes`, `detail`, `requires`, `onClick`.
- `state`: `mastered`, `complete`, `current` (one per unit, sky), `available`, `locked` (requires names the lesson that unlocks it), `hardware` (requires is a key count: the lesson needs a bigger keyboard).
- Locked and hardware rows are disabled buttons and always say why.
