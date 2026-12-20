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

/// A scalable, native SwiftUI icon. Decorative by default.
public struct FosIcon: View {
    public let icon: FosIcons
    public let style: FosIconStyle
    private let size: CGFloat?
    private let label: String?

    public init(
        _ icon: FosIcons,
        style: FosIconStyle = .regular,
        size: CGFloat? = nil,
        accessibilityLabel: String? = nil
    ) {
        self.icon = icon
        self.style = style
        self.size = size
        self.label = accessibilityLabel
    }

    public var body: some View {
        let artwork = Artwork.load(icon: icon, style: style)
        let drawing = Canvas { context, dimension in
            let side = min(dimension.width, dimension.height)
            guard side > 0 else { return }
            var context = context
            context.translateBy(x: (dimension.width - side) / 2, y: (dimension.height - side) / 2)
            context.scaleBy(x: side / 24, y: side / 24)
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
