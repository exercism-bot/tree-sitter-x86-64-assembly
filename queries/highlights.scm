(comment) @comment

(string) @string
(number) @number
(uninitialized) @constant.builtin

(register) @variable.builtin
(size) @type
(prefix) @keyword
(data_directive) @keyword
(decorator) @attribute

(mnemonic) @function.builtin
(call_expression function: (identifier) @function.call)

(label name: (_) @label)
(local_label) @label
(macro_local_label) @label

(macro_definition name: (identifier) @function.macro)
(preproc_define name: (identifier) @constant.macro)
(preproc_assign name: (identifier) @constant.macro)
(equ_definition name: (_) @constant)
(data_definition name: (_) @variable)
(struc_definition name: (identifier) @type)

(macro_parameter) @variable.parameter
(macro_parameter_count) @number
(preproc_parameters (identifier) @variable.parameter)

(section_name) @namespace
(section_attribute) @attribute
(symbol_directive name: (identifier) @function)
(symbol_type) @type

(current_position) @constant.builtin
(section_start) @constant.builtin

(preproc_if) @keyword.directive
(preproc_keyword) @keyword.directive
(preproc_arg) @string.special

[
  "%define"
  "%assign"
  "%undef"
  "%include"
  "%macro"
  "%endmacro"
  "%elif"
  "%else"
  "%endif"
  "%rep"
  "%endrep"
] @keyword.directive

[
  "section"
  "segment"
  "global"
  "extern"
  "common"
  "static"
  "required"
  "default"
  "rel"
  "abs"
  "bits"
  "align"
  "alignb"
  "cpu"
  "struc"
  "endstruc"
  "equ"
  "times"
  "wrt"
] @keyword

[
  "+" "-" "*" "/" "//" "%" "%%" "<<" ">>" "<<<" ">>>" "&" "|" "^" "~" "!"
] @operator

[ "," ":" ] @punctuation.delimiter
[ "[" "]" "(" ")" ] @punctuation.bracket

(identifier) @variable
