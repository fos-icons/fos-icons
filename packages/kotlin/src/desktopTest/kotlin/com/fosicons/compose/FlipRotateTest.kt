package com.fosicons.compose

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Canvas
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.drawscope.CanvasDrawScope
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import kotlin.test.Test
import kotlin.test.assertEquals

class FlipRotateTest {
    init { startGraphics() }

    /** Draws a strip along the left edge of the 24 grid, then reports which edge it ended on. */
    private fun edge(flip: FosIconFlip?, rotate: Float): String {
        val bitmap = ImageBitmap(24, 24)
        CanvasDrawScope().draw(Density(1f), LayoutDirection.Ltr, Canvas(bitmap), Size(24f, 24f)) {
            withIconTransform(flip, rotate) { drawRect(Color.Black, Offset(0f, 8f), Size(4f, 8f)) }
        }
        val pixels = bitmap.toPixelMap()
        val ink = { x: Int, y: Int -> pixels[x, y].alpha > 0.5f }
        return when {
            ink(1, 12) -> "left"
            ink(22, 12) -> "right"
            ink(12, 1) -> "top"
            ink(12, 22) -> "bottom"
            else -> "none"
        }
    }

    @Test
    fun flipMirrorsAroundTheCentre() {
        assertEquals("left", edge(null, 0f))
        assertEquals("left", edge(null, 360f))
        assertEquals("right", edge(FosIconFlip.Horizontal, 0f))
        assertEquals("left", edge(FosIconFlip.Vertical, 0f))
        assertEquals("right", edge(FosIconFlip.Both, 0f))
    }

    @Test
    fun rotateTurnsClockwiseAfterTheFlip() {
        assertEquals("top", edge(null, 90f))
        assertEquals("bottom", edge(null, -90f))
        // The strip flips to the right edge, then turns clockwise to the bottom.
        assertEquals("bottom", edge(FosIconFlip.Horizontal, 90f))
    }
}
