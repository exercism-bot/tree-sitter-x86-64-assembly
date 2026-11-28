import XCTest
import SwiftTreeSitter
import TreeSitterX8664Assembly

final class TreeSitterX8664AssemblyTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_x86_64_assembly())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading x86-64 Assembly (NASM) grammar")
    }
}
