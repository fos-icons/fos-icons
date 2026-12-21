import Testing
import SwiftUI
import ImageIO
@testable import FosIcons

@Test func catalogNamesAndStyles() {
    #expect(FosIcons.home.name == "home")
    #expect(FosIcons.home.regular.style == .regular)
    #expect(FosIcons.home.filled.style == .filled)
    #expect(FosIcons.router == FosIcons.modem)
    #expect(FosIconStyle.allCases == [.regular, .filled])
}

@Test func artworkLoads() {
    for icon in [FosIcons.home, .filterLinesX, .cursorCheck, .fuelPump] {
        for style in FosIconStyle.allCases {
            #expect(Artwork.load(icon: icon, style: style).children != nil)
        }
    }
}

@available(macOS 13, iOS 16, tvOS 16, watchOS 9, *)
@MainActor
@Test func visualSamples() throws {
    let cases = [FosIcons.home, .filterLinesX, .userDown, .fuelPump, .abacus]
    for icon in cases {
        for style in FosIconStyle.allCases {
            let renderer = ImageRenderer(content: FosIcon(icon, style: style, size: 96).foregroundStyle(.black))
            renderer.scale = 1
            let image = try #require(renderer.cgImage)
            #expect(image.width == 96)
            #expect(image.height == 96)
            let url = try #require(Bundle.module.url(forResource: "\(icon.name)-\(style.rawValue)", withExtension: "png", subdirectory: "Fixtures"))
            let source = try #require(CGImageSourceCreateWithURL(url as CFURL, nil))
            let reference = try #require(CGImageSourceCreateImageAtIndex(source, 0, nil))
            let actualPixels = rgba(image)
            let expectedPixels = rgba(reference)
            let error = zip(actualPixels, expectedPixels).reduce(0.0) { $0 + Double(abs(Int($1.0) - Int($1.1))) } / Double(expectedPixels.count * 255)
            #expect(error < 0.025, "\(icon.name)/\(style.rawValue): average pixel error \(error)")
        }
    }
}

private func rgba(_ image: CGImage) -> [UInt8] {
    let width = image.width, height = image.height
    var pixels = [UInt8](repeating: 0, count: width * height * 4)
    pixels.withUnsafeMutableBytes { bytes in
        let context = CGContext(data: bytes.baseAddress, width: width, height: height,
                                bitsPerComponent: 8, bytesPerRow: width * 4,
                                space: CGColorSpaceCreateDeviceRGB(),
                                bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
    }
    return pixels
}

@available(macOS 13, iOS 16, tvOS 16, watchOS 9, *)
@MainActor
@Test func foregroundAndFrame() throws {
    let renderer = ImageRenderer(content: FosIcons.home.regular.foregroundStyle(.blue).frame(width: 48, height: 48))
    renderer.scale = 1
    let image = try #require(renderer.cgImage)
    #expect(image.width == 48 && image.height == 48)
    let pixels = rgba(image)
    #expect(stride(from: 0, to: pixels.count, by: 4).contains { index in
        pixels[index + 2] > 200 && pixels[index + 3] > 200 && pixels[index] < 80
    })
}

@available(macOS 13, iOS 16, tvOS 16, watchOS 9, *)
@MainActor
@Test func completeVisualAudit() throws {
    guard let directory = ProcessInfo.processInfo.environment["FOS_SWIFT_AUDIT_DIR"] else { return }
    var failures: [String] = []
    for style in FosIconStyle.allCases {
        let folder = URL(fileURLWithPath: directory).appendingPathComponent(style.rawValue)
        let files = try FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)
            .filter { $0.pathExtension == "png" }
        let artworkFolder = try #require(Artwork.directory(for: style))
        let artworkFiles = try FileManager.default.contentsOfDirectory(at: artworkFolder, includingPropertiesForKeys: nil)
            .filter { $0.pathExtension == "json" }
        #expect(Set(files.map { $0.deletingPathExtension().lastPathComponent }) == Set(artworkFiles.map { $0.deletingPathExtension().lastPathComponent }))
        for file in files.sorted(by: { $0.lastPathComponent < $1.lastPathComponent }) {
            let name = file.deletingPathExtension().lastPathComponent
            let renderer = ImageRenderer(content: FosIcon(FosIcons(name: name), style: style, size: 48).foregroundStyle(.black))
            let image = try #require(renderer.cgImage)
            let source = try #require(CGImageSourceCreateWithURL(file as CFURL, nil))
            let reference = try #require(CGImageSourceCreateImageAtIndex(source, 0, nil))
            #expect(image.width == reference.width && image.height == reference.height)
            let actual = rgba(image), expected = rgba(reference)
            guard actual.count == expected.count else { continue }
            let alphaError = stride(from: 3, to: expected.count, by: 4).reduce(0.0) {
                $0 + Double(abs(Int(actual[$1]) - Int(expected[$1])))
            } / Double(reference.width * reference.height * 255)
            if alphaError > 0.025 { failures.append("\(style.rawValue)/\(name): \(alphaError)") }
        }
    }
    #expect(failures.isEmpty, "\(failures.count) icons exceed visual tolerance: \(failures.joined(separator: ", "))")
}

@Test func flipAndRotationActAroundTheGridCentre() {
    #expect(FosIcon(.camera).gridTransform == nil)
    #expect(FosIcon(.camera, rotation: .degrees(360)).gridTransform == nil)
    let mirrored = FosIcon(.camera, flip: .horizontal).gridTransform!
    #expect(CGPoint(x: 2, y: 12).applying(mirrored) == CGPoint(x: 22, y: 12))
    // Flip first, then turn 90° clockwise: the left edge flips to the right, then turns to the bottom.
    let turned = FosIcon(.camera, flip: .horizontal, rotation: .degrees(90)).gridTransform!
    let left = CGPoint(x: 2, y: 12).applying(turned)
    #expect(abs(left.x - 12) < 1e-9 && abs(left.y - 22) < 1e-9)
    let top = CGPoint(x: 12, y: 2).applying(turned)
    #expect(abs(top.x - 22) < 1e-9 && abs(top.y - 12) < 1e-9)
}
