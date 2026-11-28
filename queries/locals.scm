; NASM labels, constants and macros are visible in the whole file, so the
; file is the only scope.
(source_file) @local.scope

(label name: (_) @local.definition)
(equ_definition name: (_) @local.definition)
(data_definition name: (_) @local.definition)
(preproc_define name: (identifier) @local.definition)
(preproc_assign name: (identifier) @local.definition)
(macro_definition name: (identifier) @local.definition)
(struc_definition name: (identifier) @local.definition)
(preproc_parameters (identifier) @local.definition)

(identifier) @local.reference
(local_label) @local.reference
(macro_local_label) @local.reference
