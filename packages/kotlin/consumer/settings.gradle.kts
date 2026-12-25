// A small app that uses the staged package the way a real one would. It is a
// separate build so it sees only the published artifacts, not the library's sources.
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
