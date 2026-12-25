package com.fosicons.compose

import androidx.compose.ui.ImageComposeScene

/** Compose sets up drawing when the first scene starts. Tests that draw without one need this first. */
internal fun startGraphics() = ImageComposeScene(1, 1).close()
