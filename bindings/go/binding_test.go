package tree_sitter_x86_64_assembly_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_x86_64_assembly "github.com/exercism/tree-sitter-x86-64-assembly/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_x86_64_assembly.Language())
	if language == nil {
		t.Errorf("Error loading x86-64 Assembly (NASM) grammar")
	}
}
