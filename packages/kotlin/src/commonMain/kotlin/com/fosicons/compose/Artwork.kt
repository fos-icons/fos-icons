package com.fosicons.compose

import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import kotlinx.serialization.Serializable

@Serializable
internal data class ArtworkSpec(
    val path: List<List<Float>>? = null,
    val rect: List<Float>? = null,
    val circle: List<Float>? = null,
    val fill: String? = null,
    val stroke: String? = null,
    val width: Float? = null,
    val roundCap: Boolean = false,
    val roundJoin: Boolean = false,
    val evenOdd: Boolean = false,
    val transform: List<Float>? = null,
    val viewport: List<Float>? = null,
    val bounds: List<Float>? = null,
    val children: List<ArtworkSpec>? = null,
    val clip: ArtworkSpec? = null,
    val mask: ArtworkSpec? = null,
) {
    fun toArtwork(): Artwork {
        val shape = Path().apply {
            fillType = if (evenOdd) PathFillType.EvenOdd else PathFillType.NonZero
            rect?.let { (x, y, w, h, r) ->
                addRoundRect(RoundRect(Rect(x, y, x + w, y + h), CornerRadius(r)))
            }
            circle?.let { (x, y, r) -> addOval(Rect(x - r, y - r, x + r, y + r)) }
            path?.forEach { command ->
                when (command[0].toInt()) {
                    0 -> moveTo(command[1], command[2])
                    1 -> lineTo(command[1], command[2])
                    2 -> cubicTo(command[1], command[2], command[3], command[4], command[5], command[6])
                    3 -> quadraticTo(command[1], command[2], command[3], command[4])
                    4 -> close()
                    else -> error("Unknown generated path command")
                }
            }
        }
        return Artwork(this, shape, children?.map { it.toArtwork() }, clip?.toArtwork(), mask?.toArtwork())
    }
}

internal enum class Mode { Artwork, Clip, Mask }

internal class Artwork(
    private val spec: ArtworkSpec,
    private val shape: Path,
    private val children: List<Artwork>?,
    private val clip: Artwork?,
    private val mask: Artwork?,
) {
    fun draw(scope: DrawScope, tint: Color, mode: Mode = Mode.Artwork, visible: Rect = Rect(0f, 0f, 24f, 24f)): Unit = with(scope) {
        val transform = spec.transform
        if (transform != null) translate(transform[0], transform[1]) {
            drawViewport(this, tint, mode, visible.translate(-transform[0], -transform[1]))
        } else drawViewport(this, tint, mode, visible)
    }

    private fun drawViewport(scope: DrawScope, tint: Color, mode: Mode, visible: Rect): Unit = with(scope) {
        val viewport = spec.viewport
        if (viewport == null) {
            drawBounds(this, tint, mode, visible)
        } else {
            val (x, y, w, h) = viewport
            val viewWidth = viewport[4]
            val viewHeight = viewport[5]
            val factor = minOf(w / viewWidth, h / viewHeight)
            val dx = x + (w - viewWidth * factor) / 2
            val dy = y + (h - viewHeight * factor) / 2
            val clipped = visible.intersect(Rect(x, y, x + w, y + h)).translate(-dx, -dy)
            val local = Rect(clipped.left / factor, clipped.top / factor, clipped.right / factor, clipped.bottom / factor)
            clipRect(x, y, x + w, y + h) {
                translate(dx, dy) {
                    scale(factor, factor, pivot = Offset.Zero) { drawBounds(this, tint, mode, local) }
                }
            }
        }
    }

    private fun drawBounds(scope: DrawScope, tint: Color, mode: Mode, visible: Rect): Unit = with(scope) {
        val bounds = spec.bounds
        if (bounds == null) drawClipped(this, tint, mode, visible)
        else {
            val (x, y, w, h) = bounds
            clipRect(x, y, x + w, y + h) { drawClipped(this, tint, mode, visible.intersect(Rect(x, y, x + w, y + h))) }
        }
    }

    private fun drawClipped(scope: DrawScope, tint: Color, mode: Mode, visible: Rect): Unit = with(scope) {
        withMask(clip, Mode.Clip, visible) {
            withMask(mask, Mode.Mask, visible) { drawContent(this, tint, mode, visible) }
        }
    }

    private fun DrawScope.withMask(stencil: Artwork?, mode: Mode, bounds: Rect, content: DrawScope.() -> Unit) {
        if (stencil == null) {
            content()
            return
        }
        val canvas = drawContext.canvas
        // Isolate this group and composite the stencil's alpha onto its artwork.
        canvas.saveLayer(bounds, Paint())
        try {
            content()
            canvas.saveLayer(bounds, Paint().apply { blendMode = BlendMode.DstIn })
            try { stencil.draw(this, Color.White, mode, bounds) } finally { canvas.restore() }
        } finally { canvas.restore() }
    }

    private fun drawContent(scope: DrawScope, tint: Color, mode: Mode, visible: Rect): Unit = with(scope) {
        if (children != null) {
            children.forEach { it.draw(this, tint, mode, visible) }
            return
        }
        if (mode == Mode.Clip) {
            drawPath(shape, Color.White)
            return
        }
        fun isWhite(color: String) = color.equals("white", true) || color.equals("#ffffff", true)
        fun ink(color: String) = if (mode == Mode.Mask || isWhite(color)) Color.White else tint
        fun blend(color: String) = if (mode == Mode.Mask && !isWhite(color)) BlendMode.DstOut else BlendMode.SrcOver
        spec.fill?.takeIf { it != "none" }?.let {
            drawPath(shape, ink(it), blendMode = blend(it))
        }
        spec.stroke?.let {
            drawPath(shape, ink(it), style = Stroke(
                width = spec.width ?: 1f,
                cap = if (spec.roundCap) StrokeCap.Round else StrokeCap.Butt,
                join = if (spec.roundJoin) StrokeJoin.Round else StrokeJoin.Miter,
                miter = 4f,
            ), blendMode = blend(it))
        }
    }
}
