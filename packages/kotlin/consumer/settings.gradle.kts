// A small app on the newest Kotlin and Compose that uses the staged package.
// It is a separate build on purpose: the library itself stays on older versions,
// so apps on older versions can use it too.
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        // Only the staged build may supply Fos Icons, never a published release.
        exclusiveContent {
            forRepository { maven { url = uri("../build/repository") } }
            filter { includeGroup("com.fosicons") }
        }
        google()
        mavenCentral()
    }
}

rootProject.name = "fos-icons-consumer"
