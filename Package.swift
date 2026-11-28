// swift-tools-version:5.3

import Foundation
import PackageDescription

var sources = ["src/parser.c"]
if FileManager.default.fileExists(atPath: "src/scanner.c") {
    sources.append("src/scanner.c")
}

let package = Package(
    name: "TreeSitterX8664Assembly",
    products: [
        .library(name: "TreeSitterX8664Assembly", targets: ["TreeSitterX8664Assembly"]),
    ],
    dependencies: [
        .package(name: "SwiftTreeSitter", url: "https://github.com/tree-sitter/swift-tree-sitter", from: "0.9.0"),
    ],
    targets: [
        .target(
            name: "TreeSitterX8664Assembly",
            dependencies: [],
            path: ".",
            sources: sources,
            resources: [
                .copy("queries")
            ],
            publicHeadersPath: "bindings/swift",
            cSettings: [.headerSearchPath("src")]
        ),
        .testTarget(
            name: "TreeSitterX8664AssemblyTests",
            dependencies: [
                "SwiftTreeSitter",
                "TreeSitterX8664Assembly",
            ],
            path: "bindings/swift/TreeSitterX8664AssemblyTests"
        )
    ],
    cLanguageStandard: .c11
)
