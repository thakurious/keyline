# Prose

Typography for long-form theory chapters: a 68-character measure with headings, lede, lists, tables and inline symbols.

- Wrap a chapter's content in `Prose`. Use `h1` once (chapter title), `h2` for sections (display face), `h3` for sub-sections (interface face).
- The first paragraph takes `className="kl-prose-lede"`: the chapter's one-line idea in display italic.
- Inline symbols (`Cm`, `ii–V–I`) go in `code` and render in brass mono. When a symbol needs explaining, use `TheoryTerm` instead.
- Wrap every table in `div.kl-table-wrap` so it scrolls inside its own frame on narrow windows.
- Body text is 16/27 for comfortable reading, larger than the 14px interface text.
