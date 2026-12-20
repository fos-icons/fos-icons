// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "FosIcons",
    platforms: [.iOS(.v15), .macOS(.v12), .tvOS(.v15), .watchOS(.v8)],
    products: [.library(name: "FosIcons", targets: ["FosIcons"])],
    targets: [
        .target(
            name: "FosIcons",
            path: "packages/swift/Sources/FosIcons",
            resources: [.copy("Artwork")]
        ),
        .testTarget(
            name: "FosIconsTests",
            dependencies: ["FosIcons"],
            path: "packages/swift/Tests/FosIconsTests",
            resources: [.copy("Fixtures")]
        )
    ]
)
