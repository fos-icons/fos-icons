import com.android.build.api.dsl.KotlinMultiplatformAndroidLibraryTarget
import com.vanniktech.maven.publish.JavadocJar
import com.vanniktech.maven.publish.KotlinMultiplatform
import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    kotlin("multiplatform") version "2.5.0"
    kotlin("plugin.compose") version "2.5.0"
    kotlin("plugin.serialization") version "2.5.0"
    id("org.jetbrains.compose") version "1.13.0"
    id("com.android.kotlin.multiplatform.library") version "9.4.1" apply false
    id("com.vanniktech.maven.publish") version "0.37.0"
}

group = "com.fosicons"
version = "1.1.0"

// Desktop-only development does not require downloading the Android SDK.
val desktopOnly = providers.gradleProperty("desktopOnly").orNull == "true"
if (!desktopOnly) apply(plugin = "com.android.kotlin.multiplatform.library")

val composeVersion = "1.13.0"

kotlin {
    jvm("desktop") {
        compilerOptions.jvmTarget.set(JvmTarget.JVM_17)
    }
    if (!desktopOnly) {
        extensions.configure<KotlinMultiplatformAndroidLibraryTarget>("android") {
            namespace = "com.fosicons.compose"
            compileSdk { version = release(37) { minorApiLevel = 1 } }
            minSdk = 24
            compilerOptions.jvmTarget.set(JvmTarget.JVM_17)
            // Off by default here; without it the AAR ships without any artwork.
            androidResources { enable = true }
        }
        iosArm64()
        iosSimulatorArm64()
    }
    sourceSets {
        commonMain.dependencies {
            api("org.jetbrains.compose.runtime:runtime:$composeVersion")
            api("org.jetbrains.compose.foundation:foundation:$composeVersion")
            api("org.jetbrains.compose.ui:ui:$composeVersion")
            implementation("org.jetbrains.compose.material3:material3:$composeVersion")
            implementation("org.jetbrains.compose.components:components-resources:$composeVersion")
            implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.13.0")
        }
        commonTest.dependencies { implementation(kotlin("test")) }
        val desktopTest by getting {
            dependencies {
                implementation(compose.desktop.currentOs)
                implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0")
            }
        }
    }
}

compose.resources {
    packageOfResClass = "com.fosicons.compose.resources"
    generateResClass = always
}

// Maven Central (com.fosicons:fos-icons-compose). Publishing runs from the
// maintainer's terminal, never CI: see "Releasing Kotlin Compose" in
// PACKAGING.md. Without signing keys every build still stages unsigned local
// artifacts in build/repository for the audit.
mavenPublishing {
    configure(
        KotlinMultiplatform(
            javadocJar = JavadocJar.Empty(),
            sourcesJar = true,
        ),
    )
    publishToMavenCentral(automaticRelease = false)
    if (providers.gradleProperty("signingInMemoryKey").isPresent) signAllPublications()
    coordinates("com.fosicons", "fos-icons-compose", version.toString())
    pom {
        name.set("Fos Icons for Compose")
        description.set("Native vector icons in Regular and Filled for Jetpack Compose and Compose Multiplatform.")
        inceptionYear.set("2026")
        url.set("https://fosicons.com")
        licenses {
            license {
                name.set("MIT")
                url.set("https://opensource.org/license/mit/")
                distribution.set("repo")
            }
        }
        developers {
            developer {
                id.set("fos-icons")
                name.set("Fos Icons")
                url.set("https://fosicons.com")
            }
        }
        scm {
            url.set("https://github.com/fos-icons/fos-icons")
            connection.set("scm:git:https://github.com/fos-icons/fos-icons.git")
            developerConnection.set("scm:git:ssh://git@github.com/fos-icons/fos-icons.git")
        }
        issueManagement {
            system.set("GitHub")
            url.set("https://github.com/fos-icons/fos-icons/issues")
        }
    }
}

publishing {
    repositories {
        maven {
            name = "localBuild"
            url = uri(layout.buildDirectory.dir("repository"))
        }
    }
}
