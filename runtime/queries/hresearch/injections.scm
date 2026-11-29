(snippet_slot
  [(code) (code_break)] @injection.content
  (snippet_link
    language: (language) @injection.language)
  (#set! injection.combined))

(snippet_slot
  [(code) (code_break)] @injection.content
  (snippet_link
    !language)
  (#set! injection.language "rust")
  (#set! injection.combined))
