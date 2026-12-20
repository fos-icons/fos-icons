import SwiftUI
#if FOS_WITH_ICONS
import FosIcons
#endif

@main
struct Demo: App {
    var body: some Scene {
        WindowGroup {
            VStack(spacing: 24) {
                Text("Fos Icons")
#if FOS_WITH_ICONS
                FosIcons.home.regular
                    .foregroundStyle(.blue)
                    .frame(width: 48, height: 48)
                    .accessibilityIdentifier("decorative-icon")
                FosIcon(.heart, style: .filled, size: 48, accessibilityLabel: "Favorite icon")
                    .foregroundStyle(.red)
                    .accessibilityIdentifier("labeled-icon")
                Button {} label: {
                    HStack {
                        FosIcons.heart.filled.frame(width: 24, height: 24)
                        Text("Favorites")
                    }
                }
#else
                Image(systemName: "house").foregroundStyle(.blue)
                Image(systemName: "heart.fill").foregroundStyle(.red)
                Button("Favorites") {}
#endif
            }
        }
    }
}
