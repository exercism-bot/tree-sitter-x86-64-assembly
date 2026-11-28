/**
 * @file Tree-sitter grammar for x86-64 assembly in NASM syntax
 * @author Exercism
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  wrt: 1,
  or: 2,
  xor: 3,
  and: 4,
  shift: 5,
  add: 6,
  multiply: 7,
  unary: 8,
};

// NASM keywords (registers, directives, sizes) are case-insensitive, so
// `RAX`, `Rax` and `rax` all name the same register.
function ci(word) {
  const pattern = word
    .split('')
    .map((c) => (/[a-z]/.test(c) ? `[${c}${c.toUpperCase()}]` : c))
    .join('');
  return alias(token(new RegExp(pattern)), word);
}

function ciChoice(words) {
  return choice(...words.map(ci));
}

function range(prefix, from, to, suffix = '') {
  const out = [];
  for (let i = from; i <= to; i++) out.push(`${prefix}${i}${suffix}`);
  return out;
}

const REGISTERS = [
  // 64-bit
  'rax', 'rbx', 'rcx', 'rdx', 'rsi', 'rdi', 'rsp', 'rbp', 'rip',
  ...range('r', 8, 15),
  // 32-bit
  'eax', 'ebx', 'ecx', 'edx', 'esi', 'edi', 'esp', 'ebp', 'eip',
  ...range('r', 8, 15, 'd'),
  // 16-bit
  'ax', 'bx', 'cx', 'dx', 'si', 'di', 'sp', 'bp', 'ip',
  ...range('r', 8, 15, 'w'),
  // 8-bit
  'al', 'bl', 'cl', 'dl', 'ah', 'bh', 'ch', 'dh', 'sil', 'dil', 'spl', 'bpl',
  ...range('r', 8, 15, 'b'),
  ...range('r', 8, 15, 'l'),
  // segment
  'cs', 'ds', 'es', 'fs', 'gs', 'ss',
  // vector, mask, x87 and MMX
  ...range('xmm', 0, 31),
  ...range('ymm', 0, 31),
  ...range('zmm', 0, 31),
  ...range('k', 0, 7),
  ...range('mm', 0, 7),
  ...range('st', 0, 7),
  // control and debug
  ...range('cr', 0, 15),
  ...range('dr', 0, 15),
];

const SIZES = [
  'byte', 'word', 'dword', 'qword', 'tword', 'oword', 'yword', 'zword',
  'short', 'near', 'far', 'strict',
];

const DATA_DIRECTIVES = [
  'db', 'dw', 'dd', 'dq', 'dt', 'do', 'dy', 'dz',
  'resb', 'resw', 'resd', 'resq', 'rest', 'reso', 'resy', 'resz',
  'incbin',
];

const PREFIXES = [
  'rep', 'repe', 'repz', 'repne', 'repnz', 'lock',
  'xacquire', 'xrelease', 'bnd', 'o16', 'o32', 'o64', 'a16', 'a32', 'a64',
];

const IDENTIFIER_CHAR = '[A-Za-z0-9_$#@~.?]';

module.exports = grammar({
  name: 'x86_64_assembly',

  extras: ($) => [/[ \t\f\r]+/, /\\\r?\n/, $.comment],

  word: ($) => $.identifier,

  conflicts: ($) => [
    [$.instruction, $._expression],
  ],

  rules: {
    source_file: ($) => seq(
      repeat(choice($._newline, seq($._item, $._newline))),
      optional($._item),
    ),

    _newline: (_) => /\n/,

    _body: ($) => repeat1(choice($._newline, seq($._item, $._newline))),

    _item: ($) => choice(
      $.label,
      seq($.label, $._statement),
      $._statement,
      $.macro_definition,
      $.preproc_conditional,
      $.preproc_rep,
      $.struc_definition,
    ),

    _statement: ($) => choice(
      $.instruction,
      $.data_definition,
      $.equ_definition,
      $.section_directive,
      $.symbol_directive,
      $.default_directive,
      $.bits_directive,
      $.align_directive,
      $.cpu_directive,
      $.preproc_define,
      $.preproc_assign,
      $.preproc_undef,
      $.preproc_include,
      $.preproc_directive,
    ),

    // Labels

    label: ($) => seq(
      field('name', $._label_name),
      token.immediate(':'),
    ),

    _label_name: ($) => choice(
      $.identifier,
      $.local_label,
      $.macro_local_label,
    ),

    // Instructions

    instruction: ($) => seq(
      optional($.times),
      repeat($.prefix),
      field('mnemonic', choice(
        alias($.identifier, $.mnemonic),
        // Inside a macro, a parameter can name the instruction, as in `%1 rdx`.
        $.macro_parameter,
      )),
      optional(seq(
        field('operand', $._operand),
        repeat(seq(',', field('operand', $._operand))),
        // NASM accepts a trailing comma, as in `pop rax,`.
        optional(','),
      )),
    ),

    prefix: (_) => ciChoice(PREFIXES),

    times: ($) => seq(ci('times'), field('count', $._expression)),

    _operand: ($) => choice(
      $._expression,
      $.memory_operand,
      $.sized_operand,
      $.decorator,
    ),

    sized_operand: ($) => seq(
      field('size', $.size),
      field('operand', $._operand),
    ),

    size: (_) => ciChoice(SIZES),

    memory_operand: ($) => seq(
      '[',
      repeat(choice($.size, ci('rel'), ci('abs'))),
      optional(seq(field('segment', $.register), ':')),
      field('address', $._expression),
      ']',
    ),

    decorator: (_) => /\{[A-Za-z0-9-]+\}/,

    // Data and constants

    data_definition: ($) => seq(
      optional(field('name', choice($.identifier, $.local_label))),
      optional($.times),
      field('directive', $.data_directive),
      optional(seq(
        field('value', $._data_value),
        repeat(seq(',', field('value', $._data_value))),
        optional(','),
      )),
    ),

    data_directive: (_) => ciChoice(DATA_DIRECTIVES),

    _data_value: ($) => choice(
      $._expression,
      $.sized_operand,
      alias('?', $.uninitialized),
    ),

    equ_definition: ($) => seq(
      optional(field('name', choice($.identifier, $.local_label))),
      ci('equ'),
      field('value', $._expression),
    ),

    // Directives

    section_directive: ($) => seq(
      choice(ci('section'), ci('segment')),
      field('name', $.section_name),
      repeat($.section_attribute),
    ),

    section_name: (_) => /[A-Za-z0-9_.$@?-]+/,

    section_attribute: (_) => /[A-Za-z_][A-Za-z0-9_]*(=[A-Za-z0-9_]+)?/,

    symbol_directive: ($) => seq(
      choice(ci('global'), ci('extern'), ci('common'), ci('static'), ci('required')),
      $._symbol,
      repeat(seq(',', $._symbol)),
    ),

    _symbol: ($) => seq(
      field('name', $.identifier),
      optional(seq(token.immediate(':'), optional(field('type', $.symbol_type)))),
    ),

    symbol_type: (_) => token.immediate(/[A-Za-z_]+/),

    default_directive: (_) => seq(
      ci('default'),
      choice(ci('rel'), ci('abs'), ci('bnd'), ci('nobnd')),
    ),

    bits_directive: ($) => seq(ci('bits'), $.number),

    align_directive: ($) => seq(
      choice(ci('align'), ci('alignb')),
      field('value', $._expression),
      optional(seq(',', field('fill', $._operand))),
    ),

    cpu_directive: (_) => seq(ci('cpu'), /[A-Za-z0-9]+/),

    struc_definition: ($) => seq(
      ci('struc'),
      field('name', $.identifier),
      $._newline,
      optional(field('body', alias($._body, $.block))),
      ci('endstruc'),
    ),

    // Preprocessor

    preproc_define: ($) => seq(
      field('directive', alias(token(prec(1, /%[ix]?define/)), '%define')),
      field('name', $.identifier),
      optional(field('parameters', $.preproc_parameters)),
      optional(field('value', choice(
        $._operand,
        alias($._operand_list, $.operand_list),
        // A define can expand to a whole instruction, as in
        // `%define tolower(x) add x, 32`.
        prec.dynamic(-1, $.instruction),
      ))),
    ),

    _operand_list: ($) => seq(
      $._operand,
      repeat1(seq(',', $._operand)),
    ),

    preproc_parameters: ($) => seq(
      token.immediate('('),
      optional(seq($.identifier, repeat(seq(',', $.identifier)))),
      ')',
    ),

    preproc_assign: ($) => seq(
      field('directive', alias(token(prec(1, /%[ix]?assign/)), '%assign')),
      field('name', $.identifier),
      field('value', $._expression),
    ),

    preproc_undef: ($) => seq(
      alias(token(prec(1, '%undef')), '%undef'),
      field('name', $.identifier),
    ),

    preproc_include: ($) => seq(
      alias(token(prec(1, '%include')), '%include'),
      field('path', $.string),
    ),

    preproc_directive: ($) => seq(
      field('directive', $.preproc_keyword),
      optional(field('argument', $.preproc_arg)),
    ),

    preproc_keyword: (_) => token(prec(-1, /%[A-Za-z_]+/)),

    preproc_arg: (_) => token(prec(-1, /[^\s;][^\n;]*/)),

    macro_definition: ($) => seq(
      alias(token(prec(1, /%i?macro/)), '%macro'),
      field('name', $.identifier),
      field('parameters', $.macro_parameter_count),
      optional(field('defaults', $.preproc_arg)),
      $._newline,
      optional(field('body', alias($._body, $.block))),
      alias(token(prec(1, /%endm(acro)?/)), '%endmacro'),
    ),

    macro_parameter_count: (_) => /[0-9]+(-([0-9]+|\*))?\+?(\.nolist)?/,

    preproc_conditional: ($) => seq(
      field('directive', alias(token(prec(1, /%if[a-z]*/)), $.preproc_if)),
      optional(field('condition', $.preproc_arg)),
      $._newline,
      optional(field('body', alias($._body, $.block))),
      repeat(field('alternative', $.preproc_elif)),
      optional(field('alternative', $.preproc_else)),
      alias(token(prec(1, '%endif')), '%endif'),
    ),

    preproc_elif: ($) => seq(
      field('directive', alias(token(prec(1, /%elif[a-z]*/)), '%elif')),
      optional(field('condition', $.preproc_arg)),
      $._newline,
      optional(field('body', alias($._body, $.block))),
    ),

    preproc_else: ($) => seq(
      alias(token(prec(1, '%else')), '%else'),
      $._newline,
      optional(field('body', alias($._body, $.block))),
    ),

    preproc_rep: ($) => seq(
      alias(token(prec(1, '%rep')), '%rep'),
      field('count', $._expression),
      $._newline,
      optional(field('body', alias($._body, $.block))),
      alias(token(prec(1, '%endrep')), '%endrep'),
    ),

    // Expressions

    _expression: ($) => choice(
      $.binary_expression,
      $.unary_expression,
      $.parenthesized_expression,
      $.call_expression,
      $.register,
      $.number,
      $.string,
      $.identifier,
      $.local_label,
      $.macro_local_label,
      $.macro_parameter,
      $.current_position,
      $.section_start,
    ),

    binary_expression: ($) => {
      const table = [
        [PREC.wrt, ci('wrt')],
        [PREC.or, '|'],
        [PREC.xor, '^'],
        [PREC.and, '&'],
        [PREC.shift, choice('<<', '>>', '<<<', '>>>')],
        [PREC.add, choice('+', '-')],
        [PREC.multiply, choice('*', '/', '//', '%', '%%')],
      ];
      return choice(...table.map(([p, op]) => prec.left(p, seq(
        field('left', $._expression),
        field('operator', op),
        field('right', $._expression),
      ))));
    },

    unary_expression: ($) => prec(PREC.unary, seq(
      field('operator', choice('-', '+', '~', '!')),
      field('argument', $._expression),
    )),

    parenthesized_expression: ($) => seq('(', $._expression, ')'),

    call_expression: ($) => seq(
      field('function', $.identifier),
      token.immediate('('),
      optional(seq($._expression, repeat(seq(',', $._expression)))),
      ')',
    ),

    register: (_) => ciChoice(REGISTERS),

    current_position: (_) => '$',

    section_start: (_) => '$$',

    // `%2w` is parameter 2 with `w` pasted on, so `%2` = `r13` gives `r13w`.
    macro_parameter: (_) => /%(\+|-)?[0-9]+[A-Za-z0-9_]*|%\{[^}\n]*\}/,

    macro_local_label: (_) => new RegExp(`%%${IDENTIFIER_CHAR}+`),

    local_label: (_) => new RegExp(`\\.${IDENTIFIER_CHAR}+`),

    identifier: (_) => new RegExp(`[A-Za-z_?@]${IDENTIFIER_CHAR}*`),

    number: (_) => token(choice(
      // hexadecimal
      /0[xXhH][0-9a-fA-F_]+/,
      /[0-9][0-9a-fA-F_]*[hHxX]/,
      /\$[0-9][0-9a-fA-F_]*/,
      // binary
      /0[bByY][01_]+/,
      /[01][01_]*[bByY]/,
      // octal
      /0[oOqQ][0-7_]+/,
      /[0-7][0-7_]*[oOqQ]/,
      // decimal
      /0[dDtT][0-9_]+/,
      /[0-9][0-9_]*[dDtT]?/,
      // floating point
      /[0-9][0-9_]*\.[0-9_]*([eE][+-]?[0-9]+)?/,
      /[0-9][0-9_]*[eE][+-]?[0-9]+/,
    )),

    string: (_) => token(choice(
      /'[^'\n]*'/,
      /"[^"\n]*"/,
      /`([^`\\\n]|\\.)*`/,
    )),

    comment: (_) => token(seq(';', /[^\n]*/)),
  },
});
