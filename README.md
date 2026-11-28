# tree-sitter-x86-64-assembly

This is a [tree-sitter](https://tree-sitter.github.io/) grammar for x86-64 assembly in NASM syntax, as taught on [Exercism's x86-64 Assembly track](https://exercism.org/tracks/x86-64-assembly). Exercism's representer uses it to parse students' solutions. The grammar's language name is `x86_64_assembly`.

## What it covers

The grammar parses NASM source one line at a time. It covers:

- labels (`name:`, `.local:` and `%%macro_local:`) and instructions with prefixes such as `rep` and `lock`
- registers, sizes (`byte`, `qword` and the rest), memory operands such as `[rel x]` and `[rsi + rcx*4]`, and AVX-512 rounding decorators such as `{rd-sae}`
- data and reserve directives (`db` to `dz`, `resb` to `resz`), `times`, `equ` and `struc`/`endstruc`
- the `section`, `global`, `extern`, `default`, `bits`, `align` and `cpu` directives
- expressions with NASM's operator precedence, `$`, `$$` and `wrt`
- NASM's number formats, the three kinds of string quotes, and comments
- the preprocessor: `%define`, `%assign`, `%undef`, `%include`, `%macro`/`%endmacro`, `%rep`/`%endrep`, and the `%if` family with `%elif` and `%else`

Registers, directives and size keywords are case-insensitive, as in NASM.

## Limits

- The grammar keeps the condition of `%if`, `%ifidn` and the rest as raw text (`preproc_arg`), and does the same for the argument of any preprocessor directive not listed above.
- A `%define` body must be an operand, a list of operands or an instruction. Other bodies will fail to parse.
- Labels without a colon parse as an instruction with no operands, unless a data directive or `equ` follows them.
- The grammar doesn't parse `istruc`/`at`/`iend`, bracketed directives such as `[section .text]`, or GAS and MASM syntax.

## Building and testing

```sh
npx tree-sitter-cli@0.25.10 generate
npx tree-sitter-cli@0.25.10 test
```

The generated `src/parser.c` is committed. CI regenerates it and fails if `src/` changes, so run `generate` and commit the result after every change to `grammar.js`.

The tests in `test/corpus/` use code from the track's example and exemplar solutions and hand-written snippets.
