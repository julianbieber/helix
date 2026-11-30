# tree-sitter-hresearch

| Field        | Value                                                     |
| ------------ | --------------------------------------------------------- |
| Type         | tree-sitter grammar (generated C parser, checked in)       |
| Owner        | @julianbieber                                              |
| Dependencies | a C compiler — Helix builds it, no tree-sitter CLI needed  |
| Status       | v1 — parses every existing research file with no ERROR nodes |

Syntax highlighting for the `.hresearch` files `hresearch render` writes (see
`skills/research/README.md` in hobby-tooling). Whether a file is valid is `hresearch check`'s
job; this grammar only recognises each line's shape well enough to colour it.

Two file shapes, told apart by the first token:

- **card** — the answer card: a `<question>  <date>` line, then one slot per
  label (`verdict`, `how`, `snippet`, `breaks`, `see`, `source`) at the line
  start, each continued on indented lines. Labels, the question, the date, `[n]`
  refs, URLs and quotes are coloured, and each `snippet` line is a `code` node that
  `runtime/queries/hresearch/injections.scm` hands to the snippet's language.
- **sheet** — the option matrix and the mechanism figure, which open with
  `question:`. A row starting at the line start opens with its criterion: the
  words before a run of two or more spaces, whatever the question named them. A
  `── <option> ──` line opens an option's block. Indented lines — a row's
  continuation, a figure's drawing and caption — never start a criterion.
  Criteria, option headers, refs, URLs and drawing characters are coloured.

Both shapes take links: a `see` slot or row lists one `link_target` per line, and
an inline `[[<target>]]` is a `link`. Both are coloured as URLs.

## The snippet injection

The snippet's `↳` line names its language before a `·` (`↳ toml · composed [1]`),
held in the `language` field of `snippet_link`; with none named it is Rust.

The injection is **combined**: every `code` node and the `code_break` after it
form one document, so a multi-line expression parses as one and a `//` comment
ends at its own line.

A `breaks` quote is one token from its opening `"` to the last `"` of its
line, running on over lines that start without indentation: a quote may hold
`"` and line breaks of the source it copies.

Snippet indentation is not part of the `code` token. Rust highlighting does not
depend on it.

## Invariants

- The grammar name, the exported symbol in `src/parser.c`, and `name:` in
  `grammar.js` must all say `hresearch`. Helix `dlsym`s `tree_sitter_<name>`,
  and a mismatch silently yields no parser.
- **`src/parser.c` stays committed**, so a machine needs only a C compiler.

`just install-config` declares the grammar with this checkout's absolute path;
the language is in `languages.toml` and both query files live only in
`runtime/queries/hresearch/`. `just install-config` then `just grammars` is all
a machine needs.

## Tests

`tree-sitter test` runs `test/corpus/cards.txt`. Regenerating `src/` needs no
Node: `tree-sitter generate --js-runtime native`.
