package com.hearthandmise.app.ui.screens

import android.app.Activity
import android.view.WindowManager
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.AddAlarm
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.List
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Timer
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.hearthandmise.app.data.model.UnitSystem
import com.hearthandmise.app.ui.theme.CookStepBodyStyle
import com.hearthandmise.app.ui.theme.HearthAndMiseTheme
import com.hearthandmise.app.ui.theme.TabularQuantityStyle
import com.hearthandmise.app.ui.theme.TimerReadoutStyle
import com.hearthandmise.app.ui.viewmodel.ActiveTimer
import com.hearthandmise.app.ui.viewmodel.CookModeViewModel
import com.hearthandmise.app.util.CulinaryMath

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun CookModeScreen(
    recipeId: Long,
    initialServings: Int,
    initialUnitSystem: UnitSystem,
    viewModel: CookModeViewModel,
    onExit: () -> Unit
) {
    LaunchedEffect(recipeId) {
        viewModel.startCookSession(recipeId, initialServings, initialUnitSystem)
    }

    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val context = LocalContext.current
    var showCustomTimerDialog by remember { mutableStateOf(false) }

    // Screen Wake-Lock while Cook Mode is active
    DisposableEffect(state.wakeLockEnabled) {
        val window = (context as? Activity)?.window
        if (state.wakeLockEnabled) {
            window?.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        } else {
            window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
        onDispose {
            window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
    }

    // Force Cast Iron Dark Theme for high-contrast kitchen legibility
    HearthAndMiseTheme(castIronDarkMode = true) {
        val details = state.details
        val steps = remember(details) { details?.steps?.sortedBy { it.stepNumber }.orEmpty() }
        val currentStep = steps.getOrNull(state.currentStepIndex)
        val stepIngredients = remember(state.currentStepIndex, details, state.targetServings, state.unitSystem) {
            viewModel.ingredientsForCurrentStep()
        }

        Scaffold(
            containerColor = MaterialTheme.colorScheme.background,
            topBar = {
                TopAppBar(
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = MaterialTheme.colorScheme.background
                    ),
                    navigationIcon = {
                        IconButton(onClick = onExit) {
                            Icon(Icons.Default.Close, contentDescription = "Exit Cook Mode")
                        }
                    },
                    title = {
                        Column {
                            Text(
                                text = details?.recipe?.title ?: "Cook Mode",
                                style = MaterialTheme.typography.titleMedium,
                                maxLines = 1
                            )
                            Text(
                                text = "${state.targetServings} servings • ${state.unitSystem.label} • Wake-Lock ON",
                                style = MaterialTheme.typography.labelMedium,
                                color = MaterialTheme.colorScheme.secondary
                            )
                        }
                    },
                    actions = {
                        IconButton(onClick = { viewModel.toggleUnitSystem() }) {
                            Text(
                                text = state.unitSystem.label,
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }
                        IconButton(onClick = { viewModel.toggleIngredientsSheet(true) }) {
                            Icon(Icons.Default.List, contentDescription = "All Ingredients")
                        }
                        IconButton(onClick = { showCustomTimerDialog = true }) {
                            Icon(Icons.Default.AddAlarm, contentDescription = "Add Timer")
                        }
                    }
                )
            },
            bottomBar = {
                if (steps.isNotEmpty()) {
                    val isFirst = state.currentStepIndex == 0
                    val isLast = state.currentStepIndex >= steps.lastIndex
                    Surface(
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 20.dp, vertical = 14.dp),
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            OutlinedButton(
                                onClick = { viewModel.previousStep() },
                                enabled = !isFirst,
                                modifier = Modifier
                                    .weight(1f)
                                    .height(64.dp),
                                shape = RoundedCornerShape(16.dp)
                            ) {
                                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = null)
                                Spacer(modifier = Modifier.width(8.dp))
                                Text("Previous", style = MaterialTheme.typography.titleMedium)
                            }
                            Button(
                                onClick = {
                                    if (isLast) {
                                        viewModel.finishCooking(onExit)
                                    } else {
                                        viewModel.nextStep()
                                    }
                                },
                                modifier = Modifier
                                    .weight(1.3f)
                                    .height(64.dp),
                                shape = RoundedCornerShape(16.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (isLast) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.primary
                                )
                            ) {
                                Text(
                                    text = if (isLast) "Finish & Log Cook" else "Next Step",
                                    style = MaterialTheme.typography.titleMedium
                                )
                                if (!isLast) {
                                    Spacer(modifier = Modifier.width(8.dp))
                                    Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null)
                                }
                            }
                        }
                    }
                }
            }
        ) { innerPadding ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                // Step Progress Bar
                if (steps.isNotEmpty()) {
                    LinearProgressIndicator(
                        progress = { (state.currentStepIndex + 1).toFloat() / steps.size.toFloat() },
                        modifier = Modifier.fillMaxWidth(),
                        color = MaterialTheme.colorScheme.primary,
                        trackColor = MaterialTheme.colorScheme.surfaceVariant
                    )
                }

                // Persistent Multi-Timer Bar
                if (state.activeTimers.isNotEmpty()) {
                    LazyRow(
                        contentPadding = PaddingValues(horizontal = 20.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        items(state.activeTimers, key = { it.id }) { timer ->
                            TimerPill(
                                timer = timer,
                                onTogglePause = { viewModel.toggleTimerPause(timer.id) },
                                onDismiss = { viewModel.dismissTimer(timer.id) }
                            )
                        }
                    }
                }

                // Active Step Content
                if (currentStep != null) {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .verticalScroll(rememberScrollState())
                            .padding(horizontal = 22.dp, vertical = 20.dp),
                        verticalArrangement = Arrangement.spacedBy(20.dp)
                    ) {
                        Text(
                            text = "STEP ${state.currentStepIndex + 1} OF ${steps.size}",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary
                        )

                        // Inline Scaled Ingredient Chips for this step
                        if (stepIngredients.isNotEmpty() && details != null) {
                            FlowRow(
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                stepIngredients.forEach { ing ->
                                    val scaled = CulinaryMath.scaleQuantity(
                                        ing.quantity,
                                        details.recipe.servingsBase,
                                        state.targetServings
                                    )
                                    val (qty, unit) = CulinaryMath.formatQuantityWithUnit(
                                        scaled,
                                        ing.unit,
                                        state.unitSystem,
                                        ing.gramsPerCup
                                    )
                                    val chipLabel = listOf(qty, unit, ing.name)
                                        .filter { it.isNotBlank() }
                                        .joinToString(" ")
                                    Surface(
                                        shape = RoundedCornerShape(10.dp),
                                        color = MaterialTheme.colorScheme.primaryContainer,
                                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.4f))
                                    ) {
                                        Text(
                                            text = chipLabel,
                                            style = TabularQuantityStyle,
                                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)
                                        )
                                    }
                                }
                            }
                        }

                        // Large WCAG AAA Kitchen-Legible Step Instruction
                        Card(
                            shape = RoundedCornerShape(18.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline)
                        ) {
                            Text(
                                text = currentStep.body,
                                style = CookStepBodyStyle,
                                color = MaterialTheme.colorScheme.onSurface,
                                modifier = Modifier.padding(22.dp)
                            )
                        }

                        // One-Tap Detected Timer Trigger
                        val detectedSec = currentStep.detectedTimerSeconds
                            ?: CulinaryMath.detectTimerSeconds(currentStep.body)
                        if (detectedSec != null) {
                            FilledTonalButton(
                                onClick = {
                                    viewModel.startTimer(
                                        label = "Step ${currentStep.stepNumber}",
                                        durationSeconds = detectedSec
                                    )
                                },
                                modifier = Modifier.height(54.dp),
                                shape = RoundedCornerShape(14.dp)
                            ) {
                                Icon(Icons.Default.Timer, contentDescription = null)
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "Start ${CulinaryMath.formatTimerDuration(detectedSec)} Timer",
                                    style = MaterialTheme.typography.titleMedium
                                )
                            }
                        }
                    }
                }
            }

            if (state.showAllIngredientsSheet && details != null) {
                ModalBottomSheet(
                    onDismissRequest = { viewModel.toggleIngredientsSheet(false) },
                    containerColor = MaterialTheme.colorScheme.surface
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 20.dp, vertical = 12.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = "All Ingredients (${state.targetServings} servings)",
                            style = MaterialTheme.typography.headlineMedium
                        )
                        details.ingredients.sortedBy { it.sortOrder }.forEach { ing ->
                            val scaled = CulinaryMath.scaleQuantity(
                                ing.quantity,
                                details.recipe.servingsBase,
                                state.targetServings
                            )
                            val (qty, unit) = CulinaryMath.formatQuantityWithUnit(
                                scaled,
                                ing.unit,
                                state.unitSystem,
                                ing.gramsPerCup
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Text(
                                    text = listOf(qty, unit).filter { it.isNotBlank() }.joinToString(" "),
                                    style = TabularQuantityStyle,
                                    color = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.width(80.dp)
                                )
                                Text(
                                    text = ing.name,
                                    style = MaterialTheme.typography.bodyLarge
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(24.dp))
                    }
                }
            }

            if (showCustomTimerDialog) {
                AlertDialog(
                    onDismissRequest = { showCustomTimerDialog = false },
                    title = { Text("Quick Kitchen Timer") },
                    text = {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            listOf(
                                "2 min" to 120,
                                "5 min" to 300,
                                "10 min" to 600,
                                "15 min" to 900,
                                "25 min" to 1500
                            ).forEach { (label, secs) ->
                                OutlinedButton(
                                    onClick = {
                                        viewModel.startTimer(label, secs)
                                        showCustomTimerDialog = false
                                    },
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(label)
                                }
                            }
                        }
                    },
                    confirmButton = {},
                    dismissButton = {
                        TextButton(onClick = { showCustomTimerDialog = false }) { Text("Close") }
                    }
                )
            }
        }
    }
}

@Composable
private fun TimerPill(
    timer: ActiveTimer,
    onTogglePause: () -> Unit,
    onDismiss: () -> Unit
) {
    val bgColor = if (timer.isFinished) {
        MaterialTheme.colorScheme.tertiary
    } else {
        MaterialTheme.colorScheme.surfaceVariant
    }
    val contentColor = if (timer.isFinished) {
        MaterialTheme.colorScheme.onTertiary
    } else {
        MaterialTheme.colorScheme.onSurface
    }

    Surface(
        shape = RoundedCornerShape(14.dp),
        color = bgColor,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
        modifier = Modifier.clickable(onClick = onTogglePause)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Icon(
                imageVector = if (timer.isRunning) Icons.Default.Pause else Icons.Default.PlayArrow,
                contentDescription = null,
                tint = contentColor,
                modifier = Modifier.size(18.dp)
            )
            Column {
                Text(
                    text = timer.label,
                    style = MaterialTheme.typography.labelMedium,
                    color = contentColor
                )
                Text(
                    text = if (timer.isFinished) "DONE!" else CulinaryMath.formatTimerDuration(timer.remainingSeconds),
                    style = TimerReadoutStyle,
                    color = contentColor
                )
            }
            IconButton(
                onClick = onDismiss,
                modifier = Modifier.size(24.dp)
            ) {
                Icon(
                    Icons.Default.Close,
                    contentDescription = "Dismiss Timer",
                    tint = contentColor,
                    modifier = Modifier.size(16.dp)
                )
            }
        }
    }
}
