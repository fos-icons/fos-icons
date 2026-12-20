import SwiftUI

/// SVG primitives prepared by the package generator. Paths remain vectors at runtime.
final class Artwork: Decodable {
    let path: [[Double]]?
    let rect: [Double]?
    let circle: [Double]?
    let fill: String?
    let stroke: String?
    let width: Double?
    let roundCap: Bool?
    let roundJoin: Bool?
    let evenOdd: Bool?
    let transform: [Double]?
    let viewport: [Double]?
    let bounds: [Double]?
    let children: [Artwork]?
    let clip: Artwork?
    let mask: Artwork?

    private static let cache: NSCache<NSString, Artwork> = {
        let cache = NSCache<NSString, Artwork>()
        cache.countLimit = 256
        return cache
    }()

    static func directory(for style: FosIconStyle) -> URL? {
        Bundle.module.resourceURL?.appendingPathComponent("Artwork/\(style.rawValue)")
    }

    static func load(icon: FosIcons, style: FosIconStyle) -> Artwork {
        let key = "\(style.rawValue)/\(icon.name)" as NSString
        if let cached = cache.object(forKey: key) { return cached }
        guard let url = Bundle.module.url(
            forResource: icon.name, withExtension: "json",
            subdirectory: "Artwork/\(style.rawValue)"
        ), let data = try? Data(contentsOf: url),
              let artwork = try? JSONDecoder().decode(Artwork.self, from: data) else {
            preconditionFailure("Missing or invalid Fos artwork: \(key)")
        }
        cache.setObject(artwork, forKey: key)
        return artwork
    }

    enum Mode { case artwork, clip, mask }

    func draw(in original: GraphicsContext, mode: Mode = .artwork) {
        var context = original
        if let transform {
            context.translateBy(x: transform[0], y: transform[1])
        }
        if let viewport {
            let x = viewport[0], y = viewport[1], width = viewport[2], height = viewport[3]
            let scale = min(width / viewport[4], height / viewport[5])
            context.clip(to: Path(CGRect(x: x, y: y, width: width, height: height)))
            context.translateBy(x: x + (width - viewport[4] * scale) / 2,
                                y: y + (height - viewport[5] * scale) / 2)
            context.scaleBy(x: scale, y: scale)
        }
        if let bounds {
            context.clip(to: Path(CGRect(x: bounds[0], y: bounds[1], width: bounds[2], height: bounds[3])))
        }
        if let clip {
            context.clipToLayer { layer in clip.draw(in: layer, mode: .clip) }
        }
        if let mask {
            context.clipToLayer { layer in mask.draw(in: layer, mode: .mask) }
        }
        if let children {
            for child in children { child.draw(in: context, mode: mode) }
            return
        }
        let shape = makePath()
        let fillStyle = FillStyle(eoFill: evenOdd ?? false)
        if mode == .clip {
            context.fill(shape, with: .color(.white), style: fillStyle)
            return
        }
        if let fill, fill != "none" {
            var paint = context
            let shading = shading(for: fill, mode: mode, context: &paint)
            paint.fill(shape, with: shading, style: fillStyle)
        }
        if let stroke, let width {
            var paint = context
            let shading = shading(for: stroke, mode: mode, context: &paint)
            paint.stroke(shape, with: shading, style: StrokeStyle(
                lineWidth: width,
                lineCap: roundCap == true ? .round : .butt,
                lineJoin: roundJoin == true ? .round : .miter,
                miterLimit: 4
            ))
        }
    }

    private func shading(for color: String, mode: Mode, context: inout GraphicsContext) -> GraphicsContext.Shading {
        let white = color.lowercased() == "white" || color.lowercased() == "#ffffff"
        if mode == .mask {
            // Luminance masks in the catalog consist of opaque white and black shapes.
            if !white { context.blendMode = .destinationOut }
            return .color(.white)
        }
        return white ? .color(.white) : .foreground
    }

    private func makePath() -> Path {
        if let rect {
            let bounds = CGRect(x: rect[0], y: rect[1], width: rect[2], height: rect[3])
            return Path(roundedRect: bounds, cornerRadius: rect[4])
        }
        if let circle {
            return Path(ellipseIn: CGRect(x: circle[0] - circle[2], y: circle[1] - circle[2], width: circle[2] * 2, height: circle[2] * 2))
        }
        return Path { path in
            for command in self.path ?? [] {
                func point(_ index: Int) -> CGPoint {
                    CGPoint(x: command[index], y: command[index + 1])
                }
                switch Int(command[0]) {
                case 0: path.move(to: point(1))
                case 1: path.addLine(to: point(1))
                case 2: path.addCurve(to: point(5), control1: point(1), control2: point(3))
                case 3: path.addQuadCurve(to: point(3), control: point(1))
                case 4: path.closeSubpath()
                default: preconditionFailure("Unknown generated path command")
                }
            }
        }
    }
}
