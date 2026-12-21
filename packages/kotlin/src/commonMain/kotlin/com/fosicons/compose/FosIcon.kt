package com.fosicons.compose

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.fosicons.compose.resources.Res
import kotlinx.serialization.json.Json
import kotlinx.serialization.decodeFromString
import org.jetbrains.compose.resources.ExperimentalResourceApi

@Immutable
@ConsistentCopyVisibility
data class FosIconName internal constructor(val name: String) {
    val Regular get() = FosGlyph(name, FosIconStyle.Regular)
    val Filled get() = FosGlyph(name, FosIconStyle.Filled)
}

enum class FosIconStyle(internal val directory: String) {
    Regular("regular"), Filled("filled")
}

@Immutable
@ConsistentCopyVisibility
data class FosGlyph internal constructor(val name: String, val style: FosIconStyle)

// Accessed on the composition thread. The bounded cache allows large catalogs
// to scroll without retaining every vector indefinitely.
private val artworkCache = LinkedHashMap<FosGlyph, Artwork>()

@OptIn(ExperimentalResourceApi::class)
internal suspend fun loadArtwork(glyph: FosGlyph): Artwork {
    val bytes = Res.readBytes("files/${glyph.style.directory}/${glyph.name}.json")
    return Json.decodeFromString<ArtworkSpec>(bytes.decodeToString()).toArtwork()
}

/** How [FosIcon] mirrors an icon. */
enum class FosIconFlip {
    /** Left–right. */
    Horizontal,

    /** Top–bottom. */
    Vertical,

    /** Both axes. */
    Both,
}

/**
 * Draws a scalable Fos vector. Pass null for a decorative icon.
 *
 * [flip] mirrors the icon around its centre, then [rotate] turns it clockwise by that many degrees.
 */
@Composable
fun FosIcon(
    glyph: FosGlyph,
    contentDescription: String?,
    modifier: Modifier = Modifier,
    tint: Color = LocalContentColor.current,
    size: Dp = 24.dp,
    flip: FosIconFlip? = null,
    rotate: Float = 0f,
) {
    var artwork by remember(glyph) { mutableStateOf(artworkCache[glyph]) }
    LaunchedEffect(glyph) {
        val cached = artworkCache.remove(glyph)
        val loaded = cached ?: loadArtwork(glyph)
        artworkCache[glyph] = loaded
        if (artworkCache.size > 256) artworkCache.remove(artworkCache.keys.first())
        artwork = loaded
    }
    val semantics = if (contentDescription == null) Modifier else Modifier.semantics {
        this.contentDescription = contentDescription
        role = Role.Image
    }
    Canvas(modifier.then(semantics).size(size)) {
        val side = this.size.minDimension
        translate((this.size.width - side) / 2, (this.size.height - side) / 2) {
            scale(side / 24, side / 24, pivot = Offset.Zero) {
                withIconTransform(flip, rotate) { artwork?.draw(this, tint) }
            }
        }
    }
}

/** Runs [block] in the 24-unit grid, mirrored by [flip] and then turned [rotate] degrees clockwise around its centre. */
internal inline fun DrawScope.withIconTransform(flip: FosIconFlip?, rotate: Float, block: DrawScope.() -> Unit) {
    val mirrorX = flip == FosIconFlip.Horizontal || flip == FosIconFlip.Both
    val mirrorY = flip == FosIconFlip.Vertical || flip == FosIconFlip.Both
    val turn = rotate % 360f
    if (!mirrorX && !mirrorY && turn == 0f) return block()
    val centre = Offset(12f, 12f)
    withTransform({
        if (turn != 0f) rotate(turn, pivot = centre)
        if (mirrorX || mirrorY) scale(if (mirrorX) -1f else 1f, if (mirrorY) -1f else 1f, pivot = centre)
    }) { block() }
}
