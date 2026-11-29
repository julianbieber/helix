; Highlight query for MML v2 (the review delta of one PR).
; Capture names follow Helix's theme scopes.
; claude-comment?: why pattern order matters in this file

(comment) @comment

; Header: `key: value`.
(header_key) @attribute
(header_value) @string

; Section headers: `## intent`, `## unit <name> (new) — …`.
(section_header) @markup.heading
(section_header kind: (section_name) @keyword)
(unit_name) @markup.heading
(unit_status) @keyword

; Gutters and the lines they lead.
; claude-comment?: why a changed line's halves get minus/plus over the delta tint
(gutter_added) @diff.plus
(gutter_removed) @diff.minus
(gutter_changed) @diff.delta
(added_line) @diff.plus
(removed_line) @diff.minus
(changed_line) @diff.delta
(old_text) @diff.minus
(new_text) @diff.plus
(arrow) @operator

; Unit bodies.
(bullet) @markup.list
(keyword) @keyword.control
(invariants) @keyword

; Annotations.
(anchor) @label
(diff_link path: (path) @string.special.path)
(diff_link line: (line_number) @constant.numeric)
(api_keyword) @keyword
(api_target module: (module_name) @namespace)
(api_target member: (fn_name) @function)
(guards_keyword) @keyword

; `## data`.
["struct" "enum"] @keyword.storage.type
((type_name) @type.builtin
 (#match? @type.builtin "^(String|bool|i8|i16|i32|i64|u8|u16|u32|u64|f32|f64|Uuid|Money|DateTime|Option|Vec|Map|Future|Result|Either|Tuple|Queue|Stream)$"))
(type_name) @type
(field_name) @variable.other.member

; `## api`.
"fn" @keyword.function
(module_name) @namespace
(fn_name) @function
(param_name) @variable.parameter

; `## tests`.
["test" "tests"] @keyword
(test_name) @function
(test_count) @constant.numeric

; Punctuation.
(separator) @punctuation.delimiter
["{" "}" "(" ")" "<" ">"] @punctuation.bracket
["," ":" "::"] @punctuation.delimiter
["->" "@"] @operator
"##" @markup.heading
