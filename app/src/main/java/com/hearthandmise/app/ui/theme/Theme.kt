package com.hearthandmise.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val LinenAndEspressoScheme = lightColorScheme(
    primary = TerracottaAccent,
    onPrimary = WarmPaperSurface,
    primaryContainer = TerracottaContainer,
    onPrimaryContainer = EspressoInk,
    secondary = SageHerb,
    onSecondary = WarmPaperSurface,
    secondaryContainer = SageContainer,
    onSecondaryContainer = EspressoInk,
    tertiary = AmberTimer,
    onTertiary = WarmPaperSurface,
    background = LinenBackground,
    onBackground = EspressoInk,
    surface = WarmPaperSurface,
    onSurface = EspressoInk,
    surfaceVariant = WarmSandSurfaceVariant,
    onSurfaceVariant = WarmSlateInk,
    outline = HairlineBorder,
    error = CrimsonError
)

private val CastIronScheme = darkColorScheme(
    primary = CastIronTerracotta,
    onPrimary = CastIronBackground,
    primaryContainer = CastIronTerracottaContainer,
    onPrimaryContainer = WarmCreamInk,
    secondary = CastIronSage,
    onSecondary = CastIronBackground,
    secondaryContainer = CastIronSageContainer,
    onSecondaryContainer = WarmCreamInk,
    tertiary = CastIronAmber,
    onTertiary = CastIronBackground,
    background = CastIronBackground,
    onBackground = WarmCreamInk,
    surface = CastIronSurface,
    onSurface = WarmCreamInk,
    surfaceVariant = CastIronSurfaceElevated,
    onSurfaceVariant = CastIronMutedInk,
    outline = CastIronBorder
)

@Composable
fun HearthAndMiseTheme(
    castIronDarkMode: Boolean = false,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (castIronDarkMode) CastIronScheme else LinenAndEspressoScheme,
        typography = HearthTypography,
        content = content
    )
}
