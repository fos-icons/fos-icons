package com.fosicons.compose

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Canvas
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.drawscope.CanvasDrawScope
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import kotlinx.coroutines.runBlocking
import java.io.File
import javax.imageio.ImageIO
import kotlin.math.abs
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class ArtworkTest {
    init { startGraphics() }

    @Test fun catalog() {
        assertEquals("home", FosIcons.Home.Regular.name)
        assertEquals(FosIconStyle.Filled, FosIcons.Home.Filled.style)
        assertEquals(FosIcons.Modem, FosIcons.Router)
        assertEquals(2, FosIconStyle.entries.size)
    }

    private fun render(artwork: Artwork): ImageBitmap {
        val image = ImageBitmap(48, 48)
        CanvasDrawScope().draw(Density(1f), LayoutDirection.Ltr, Canvas(image), Size(48f, 48f)) {
            scale(2f, 2f, pivot = Offset.Zero) { artwork.draw(this, Color.Black) }
        }
        return image
    }

    @Test fun rendersVectors() = runBlocking {
        val glyphs = listOf(FosIcons.Home.Regular, FosIcons.FilterLinesX.Regular, FosIcons.UserDown.Filled, FosIcons.FuelPump.Filled)
        for (glyph in glyphs) {
            val pixels = render(loadArtwork(glyph)).toPixelMap()
            assertTrue((0 until 48).any { y -> (0 until 48).any { x -> pixels[x, y].alpha > 0.5f } }, glyph.name)
        }
    }

    @Test fun compareCatalogWithCanonicalSvg() = runBlocking {
        val directory = System.getenv("FOS_KOTLIN_AUDIT_DIR") ?: return@runBlocking
        val failures = mutableListOf<String>()
        var count = 0
        for (style in FosIconStyle.entries) {
            val references = File(directory, style.directory).listFiles()!!.filter { it.extension == "png" }
            for (file in references.sortedBy { it.name }) {
                val reference = ImageIO.read(file)
                val glyph = FosGlyph(file.nameWithoutExtension, style)
                val pixels = render(loadArtwork(glyph)).toPixelMap()
                var error = 0f
                for (y in 0 until 48) for (x in 0 until 48) {
                    val alpha = (reference.getRGB(x, y) ushr 24) / 255f
                    error += abs(alpha - pixels[x, y].alpha)
                }
                error /= 48 * 48
                if (error > 0.025f) failures += "${style.directory}/${glyph.name}: $error"
                count++
            }
        }
        println("Compared $count Kotlin vectors against canonical SVGs")
        assertTrue(count > 0)
        assertTrue(failures.isEmpty(), failures.joinToString("\n"))
    }
}
