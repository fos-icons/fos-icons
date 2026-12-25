plugins {
    kotlin("multiplatform") version "2.5.0"
    kotlin("plugin.compose") version "2.5.0"
    id("org.jetbrains.compose") version "1.13.0"
}

// Matches the library's -PdesktopOnly=true, which stages no iOS artifacts.
val desktopOnly = providers.gradleProperty("desktopOnly").orNull == "true"
val composeVersion = "1.13.0"
val fosVersion = Regex("""(?m)^version = "(.+)"""").find(file("../build.gradle.kts").readText())!!.groupValues[1]

kotlin {
    jvm("desktop") { mainRun { mainClass.set("MainKt") } }
    if (!desktopOnly) {
        iosSimulatorArm64 {
            binaries.framework {
                baseName = "Consumer"
                isStatic = true
                binaryOption("bundleId", "com.fosicons.consumer")
            }
        }
    }
    sourceSets {
        commonMain.dependencies {
            implementation("org.jetbrains.compose.runtime:runtime:$composeVersion")
            implementation("org.jetbrains.compose.foundation:foundation:$composeVersion")
            implementation("org.jetbrains.compose.ui:ui:$composeVersion")
            implementation("com.fosicons:fos-icons-compose:$fosVersion")
        }
        val desktopMain by getting { dependencies { implementation(compose.desktop.currentOs) } }
    }
}
