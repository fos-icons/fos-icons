import Darwin
import SwiftUI
import Testing
@testable import FosIcons

@available(macOS 13, iOS 16, tvOS 16, watchOS 9, *)
@MainActor
@Test func renderBenchmark() throws {
    let directory = try #require(Artwork.directory(for: .regular))
    let files = try FileManager.default.contentsOfDirectory(at: directory, includingPropertiesForKeys: nil)
        .filter { $0.pathExtension == "json" }
        .sorted { $0.lastPathComponent < $1.lastPathComponent }
    let sample = Array(files.prefix(200))
    let initialMemory = residentBytes()
    let decodeStart = ProcessInfo.processInfo.systemUptime
    for url in sample {
        try autoreleasepool {
            let artwork = try JSONDecoder().decode(Artwork.self, from: Data(contentsOf: url))
            #expect(artwork.children != nil)
        }
    }
    let decodeSeconds = ProcessInfo.processInfo.systemUptime - decodeStart

    let icons = [FosIcons.home, .abacus, .filterLinesX, .userDown, .fuelPump]
    func render(_ index: Int) throws {
        let icon = icons[index % icons.count]
        let style = FosIconStyle.allCases[index % 2]
        let renderer = ImageRenderer(content: FosIcon(icon, style: style, size: 24).foregroundStyle(.primary))
        renderer.scale = 2
        let image = try #require(renderer.cgImage)
        #expect(image.width == 48 && image.height == 48)
    }
    for index in 0..<10 { try autoreleasepool { try render(index) } }
    let warmMemory = residentBytes()
    let renderCount = 500
    let renderStart = ProcessInfo.processInfo.systemUptime
    for index in 0..<renderCount { try autoreleasepool { try render(index) } }
    let renderSeconds = ProcessInfo.processInfo.systemUptime - renderStart
    let finalMemory = residentBytes()
    print("FOS_BENCHMARK decode_count=\(sample.count) decode_ms_per_icon=\(decodeSeconds * 1000 / Double(sample.count)) render_count=\(renderCount) render_ms_per_icon=\(renderSeconds * 1000 / Double(renderCount)) rss_before_bytes=\(initialMemory) rss_warm_bytes=\(warmMemory) rss_after_bytes=\(finalMemory)")
}

private func residentBytes() -> UInt64 {
    var info = mach_task_basic_info()
    var count = mach_msg_type_number_t(MemoryLayout<mach_task_basic_info>.size / MemoryLayout<integer_t>.size)
    let status = withUnsafeMutablePointer(to: &info) { pointer in
        pointer.withMemoryRebound(to: integer_t.self, capacity: Int(count)) {
            task_info(mach_task_self_, task_flavor_t(MACH_TASK_BASIC_INFO), $0, &count)
        }
    }
    return status == KERN_SUCCESS ? info.resident_size : 0
}
