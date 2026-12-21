import SwiftUI

/// A named icon in the Fos catalog, with both free styles available.
public struct FosIcons: Hashable, Sendable {
    public let name: String

    internal init(name: String) {
        self.name = name
    }

    public var regular: FosIcon { FosIcon(self, style: .regular) }
    public var filled: FosIcon { FosIcon(self, style: .filled) }
}

public enum FosIconStyle: String, CaseIterable, Sendable {
    case regular, filled
}

/// How ``FosIcon`` mirrors an icon.
public enum FosIconFlip: Hashable, Sendable {
    /// Left–right.
    case horizontal
    /// Top–bottom.
    case vertical
    /// Both axes.
    case both
}

/// A scalable, native SwiftUI icon. Decorative by default.
public struct FosIcon: View {
    public let icon: FosIcons
    public let style: FosIconStyle
    private let size: CGFloat?
    private let label: String?
    private let flip: FosIconFlip?
    private let rotation: Angle

    /// - Parameters:
    ///   - flip: Mirrors the icon around its centre, before `rotation`.
    ///   - rotation: Turns the icon clockwise around its centre.
    public init(
        _ icon: FosIcons,
        style: FosIconStyle = .regular,
        size: CGFloat? = nil,
        flip: FosIconFlip? = nil,
        rotation: Angle = .zero,
        accessibilityLabel: String? = nil
    ) {
        self.icon = icon
        self.style = style
        self.size = size
        self.flip = flip
        self.rotation = rotation
        self.label = accessibilityLabel
    }

    /// The 24-unit transform for `flip` and `rotation` (flip first, then rotate), or nil.
    var gridTransform: CGAffineTransform? {
        let mirrorX = flip == .horizontal || flip == .both
        let mirrorY = flip == .vertical || flip == .both
        let degrees = rotation.degrees.truncatingRemainder(dividingBy: 360)
        guard mirrorX || mirrorY || degrees != 0 else { return nil }
        return CGAffineTransform(translationX: -12, y: -12)
            .concatenating(CGAffineTransform(scaleX: mirrorX ? -1 : 1, y: mirrorY ? -1 : 1))
            .concatenating(CGAffineTransform(rotationAngle: rotation.radians))
            .concatenating(CGAffineTransform(translationX: 12, y: 12))
    }

    public var body: some View {
        let artwork = Artwork.load(icon: icon, style: style)
        let drawing = Canvas { context, dimension in
            let side = min(dimension.width, dimension.height)
            guard side > 0 else { return }
            var context = context
            context.translateBy(x: (dimension.width - side) / 2, y: (dimension.height - side) / 2)
            context.scaleBy(x: side / 24, y: side / 24)
            if let transform = gridTransform { context.concatenate(transform) }
            artwork.draw(in: context)
        }
        .aspectRatio(1, contentMode: .fit)
        .frame(width: size, height: size)
        .frame(idealWidth: size ?? 24, idealHeight: size ?? 24)

        if let label {
            drawing
                .accessibilityElement(children: .ignore)
                .accessibilityLabel(Text(label))
                .accessibilityAddTraits(.isImage)
        } else {
            drawing.accessibilityHidden(true)
        }
    }
}
