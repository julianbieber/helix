/**
 * @file Tree-sitter grammar for the `.hresearch` files `hresearch render`
 *   writes — syntax highlighting only. Whether a file is valid is
 *   `hresearch check`'s question, never this grammar's.
 *
 *   A file is an answer card, or a sheet (option matrix or mechanism figure)
 *   opening with a `question:` line. A card's slots start with their label at
 *   the line start and continue on indented lines. Its snippet lines and line
 *   breaks are `code` and `code_break` nodes, and a `language` field on the
 *   snippet's `↳` line holds the language it names, when it names one.
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const WORD = /\S+/;
const SHEET_WORD = /[^\s|+\/\\<>^=#←-⇿─-◿]+/;
const DRAWING = /[|+\/\\<>^=#←-⇿─-◿]+/;

module.exports = grammar({
  name: "hresearch",

  extras: ($) => [/[ \t]/],

  rules: {
    source_file: ($) => seq(repeat($._nl), choice($.card, $.sheet)),

    _nl: ($) => token(/\r?\n/),
    _indented_nl: ($) => token(/\r?\n[ \t]+/),

    card: ($) =>
      seq(
        $.card_header,
        repeat($._nl),
        repeat1(choice($.slot, $.breaks_slot, $.snippet_slot, $.see_slot)),
        repeat($._nl),
      ),

    card_header: ($) => seq($.question, $.date, $._nl),
    question: ($) => repeat1(alias(WORD, $.word)),
    date: ($) => token(prec(5, /\d{4}-\d{2}-\d{2}/)),

    slot: ($) =>
      seq(
        $.label,
        repeat($._inline),
        repeat(seq($._indented_nl, repeat($._inline))),
        $._nl,
      ),
    label: ($) => token(prec(5, choice("verdict", "how", "source"))),

    breaks_slot: ($) =>
      seq(
        alias(token(prec(5, "breaks")), $.label),
        $._breaks_line,
        repeat(seq($._indented_nl, $._breaks_line)),
        $._nl,
      ),
    _breaks_line: ($) =>
      choice(
        alias(token(prec(4, /"([^\r\n]|\r?\n\S)*"/)), $.quote),
        seq($.dash, repeat(choice($.url, $.ref, alias(WORD, $.word)))),
      ),

    see_slot: ($) =>
      seq(
        alias(token(prec(5, "see")), $.label),
        $.link_target,
        repeat(seq($._indented_nl, $.link_target)),
        $._nl,
      ),
    link_target: ($) => WORD,

    snippet_slot: ($) =>
      seq(
        alias(token(prec(5, "snippet")), $.label),
        optional($.code),
        repeat(seq($._code_break, optional($.code))),
        $.snippet_link,
        $._nl,
      ),
    _code_break: ($) =>
      choice(alias($._indented_nl, $.code_break), alias($._nl, $.code_break)),
    code: ($) => token(prec(1, /[^↳\s][^\r\n]*/)),
    snippet_link: ($) =>
      seq(
        $.link_arrow,
        optional(seq(field("language", $.language), "·")),
        choice($.url, alias(token(prec(5, "composed")), $.composed)),
        optional($.ref),
      ),
    language: ($) => token(prec(3, /[A-Za-z][A-Za-z0-9_+#-]*/)),
    link_arrow: ($) => token(prec(5, "↳")),

    _inline: ($) =>
      choice(
        $.url,
        $.link,
        $.ref,
        $.quote,
        $.list_marker,
        $.dash,
        alias(WORD, $.word),
      ),
    url: ($) => token(prec(5, /https?:\/\/\S+/)),
    link: ($) => token(prec(5, /\[\[[^\[\]\s]+\]\]/)),
    ref: ($) => token(prec(5, /\[(\d+|unsourced)\]/)),
    quote: ($) => token(prec(4, /"[^"\r\n]*"/)),
    list_marker: ($) => token(prec(5, /\d+\./)),
    dash: ($) => token(prec(5, "—")),

    sheet: ($) =>
      seq(
        $.sheet_question,
        repeat(
          choice(
            $._nl,
            $.sheet_line,
            $.sheet_see,
            alias($._indented_line, $.sheet_line),
          ),
        ),
      ),
    sheet_question: ($) =>
      seq(
        alias(token(prec(5, "question:")), $.label),
        alias(repeat1(alias(WORD, $.word)), $.question),
        $._nl,
      ),
    sheet_line: ($) =>
      seq(
        choice(
          seq($.criterion, repeat($._sheet_inline)),
          $.option_header,
          repeat1($._sheet_inline),
        ),
        repeat(seq($._indented_nl, repeat($._sheet_inline))),
        $._nl,
      ),
    _indented_line: ($) =>
      seq(repeat1(seq($._indented_nl, repeat($._sheet_inline))), $._nl),
    sheet_see: ($) =>
      seq(
        alias(token(prec(7, /see[ \t]{2,}/)), $.label),
        $.link_target,
        repeat(seq($._indented_nl, $.link_target)),
        $._nl,
      ),
    _sheet_inline: ($) =>
      choice(
        $.url,
        $.link,
        $.ref,
        $.dash,
        $.drawing,
        alias(SHEET_WORD, $.word),
      ),
    criterion: ($) => token(prec(6, /[^\s|]+( [^\s|]+)*[ \t]{2,}/)),
    option_header: ($) => token(prec(7, /── [^\r\n]+ ──/)),
    drawing: ($) => token(prec(1, DRAWING)),
  },
});
