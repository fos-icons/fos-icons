import androidx.compose.ui.ImageComposeScene
import androidx.compose.ui.graphics.toComposeImageBitmap
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.unit.Density

private const val SIZE = 64
private const val ICONS = 3

/** Renders the icons and fails unless every one of them drew something. */
fun main() {
    val scene = ImageComposeScene(SIZE * ICONS, SIZE, Density(1f)) { App() }
    try {
        var blank = (0 until ICONS).toList()
        // Artwork loads in the background, so draw frames until it appears.
        for (frame in 0 until 200) {
            val pixels = scene.render(frame * 16_000_000L).toComposeImageBitmap().toPixelMap()
            blank = (0 until ICONS).filter { icon ->
                (0 until SIZE).none { y -> (0 until SIZE).any { x -> pixels[icon * SIZE + x, y].alpha > 0.5f } }
            }
            if (blank.isEmpty()) break
            Thread.sleep(50)
        }
        check(blank.isEmpty()) { "Icons that did not render: $blank" }
        println("All $ICONS icons rendered.")
    } finally {
        scene.close()
    }
}
