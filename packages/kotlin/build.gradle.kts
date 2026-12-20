import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    kotlin("multiplatform") version "2.2.21"
    kotlin("plugin.compose") version "2.2.21"
    kotlin("plugin.serialization") version "2.2.21"
    id("org.jetbrains.compose") version "1.9.3"
    id("com.android.library") version "8.11.1" apply false
    `maven-publish`
}

group = "com.fosicons"
version = "0.1.0"

// Desktop-only development does not require downloading the Android SDK.
val desktopOnly = providers.gradleProperty("desktopOnly").orNull == "true"
if (!desktopOnly) apply(plugin = "com.android.library")

kotlin {
    jvm("desktop") {
        compilerOptions.jvmTarget.set(JvmTarget.JVM_17)
    }
    if (!desktopOnly) {
        androidTarget {
            compilerOptions.jvmTarget.set(JvmTarget.JVM_17)
            publishLibraryVariants("release")
        }
        iosArm64()
        iosSimulatorArm64()
        iosX64()
    }
    sourceSets {
        commonMain.dependencies {
            api(compose.runtime)
            api(compose.foundation)
            api(compose.ui)
            implementation(compose.material3)
            implementation(compose.components.resources)
            implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.9.0")
        }
        commonTest.dependencies { implementation(kotlin("test")) }
        val desktopTest by getting {
            dependencies {
                implementation(compose.desktop.currentOs)
                implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.10.2")
            }
        }
    }
}

if (!desktopOnly) {
    extensions.configure<com.android.build.gradle.LibraryExtension> {
        namespace = "com.fosicons.compose"
        compileSdk = 36
        defaultConfig { minSdk = 21 }
        compileOptions {
            sourceCompatibility = JavaVersion.VERSION_17
            targetCompatibility = JavaVersion.VERSION_17
        }
    }
}

compose.resources {
    packageOfResClass = "com.fosicons.compose.resources"
    generateResClass = always
}

publishing {
    publications.withType<MavenPublication>().configureEach {
        pom {
            name.set("Fos Icons for Compose")
            description.set("Native vector icons in Regular and Filled for Jetpack Compose and Compose Multiplatform.")
            url.set("https://fosicons.com")
            licenses {
                license {
                    name.set("MIT")
                    url.set("https://opensource.org/license/mit/")
                }
            }
            scm { url.set("https://github.com/fos-icons/fos-icons") }
        }
    }
    repositories {
        maven {
            name = "localBuild"
            url = uri(layout.buildDirectory.dir("repository"))
        }
    }
}
