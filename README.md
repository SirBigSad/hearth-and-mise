# Hearth & Mise — Android App (Personal Edition)

A calm, offline-first personal recipe keeper, kitchen companion, and aisle-grouped grocery list built with **Kotlin**, **Jetpack Compose**, **Material 3**, and **Room (SQLite)**.

## Included Features
- **Linen & Espresso Light Mode** (`#FAF7F2` warm paper, `#1F1A17` espresso ink, `#C85A32` terracotta accent)
- **Cast Iron Dark Cook Mode** (`#141210` high-contrast canvas, automatic `FLAG_KEEP_SCREEN_ON` wake-lock, 64dp+ Previous/Next controls, inline scaled ingredient chips per step, and built-in multi-timers with alarm chimes)
- **Recipe Library** with instant search, Favorites, and dietary/course filter chips (pre-seeded with 4 starter recipes)
- **Recipe Detail** with dynamic serving scaler, density-aware **US ↔ Metric** conversion toggle, tactile ingredient check-offs, personal Cook's Notes, and one-tap Grocery List export
- **Add / Edit / URL Import** with Schema.org JSON-LD recipe extraction and smart ingredient/timer parsing
- **Aisle-Grouped Grocery List** with quick-add, check-offs, clear checked, and plain-text/Markdown share

## Build an APK Automatically via GitHub Actions
1. Unzip `HearthAndMise-Android.zip`.
2. Create a new repository on GitHub and push the contents of the `HearthAndMise` folder (make sure `.github/workflows/build-apk.yml` is included).
3. Open your repository's **Actions** tab on GitHub — the **Build Android Debug APK** workflow runs automatically on every push (or click **Run workflow** manually).
4. Once the workflow finishes, click the completed run and download **`hearth-and-mise-debug-apk`** under **Artifacts** to get `app-debug.apk`.
5. Transfer `app-debug.apk` to your Android phone and tap to install (enable *Install unknown apps* if prompted).

## Opening in Android Studio (Optional)
1. Open the `HearthAndMise` folder in **Android Studio Ladybug (2024.2+)** or newer.
2. Let Gradle sync (`gradle/libs.versions.toml`, AGP `8.7.2`, Kotlin `2.0.21`, Compile SDK `35`, Min SDK `26`).
3. Run on an Android device or emulator (API 26+).
