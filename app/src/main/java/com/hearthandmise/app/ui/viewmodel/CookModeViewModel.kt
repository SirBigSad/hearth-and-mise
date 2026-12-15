package com.hearthandmise.app.ui.viewmodel

import android.media.AudioManager
import android.media.ToneGenerator
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.hearthandmise.app.data.local.RecipeWithDetails
import com.hearthandmise.app.data.local.entity.IngredientEntity
import com.hearthandmise.app.data.model.UnitSystem
import com.hearthandmise.app.data.repository.HearthRepository
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class ActiveTimer(
    val id: Long,
    val label: String,
    val totalSeconds: Int,
    val remainingSeconds: Int,
    val isRunning: Boolean = true,
    val isFinished: Boolean = false
)

data class CookModeUiState(
    val details: RecipeWithDetails? = null,
    val currentStepIndex: Int = 0,
    val targetServings: Int = 4,
    val unitSystem: UnitSystem = UnitSystem.US,
    val wakeLockEnabled: Boolean = true,
    val activeTimers: List<ActiveTimer> = emptyList(),
    val showAllIngredientsSheet: Boolean = false
)

class CookModeViewModel(
    private val repository: HearthRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(CookModeUiState())
    val uiState: StateFlow<CookModeUiState> = _uiState.asStateFlow()

    private var timerTickerJob: Job? = null
    private var nextTimerId = 1L

    fun startCookSession(recipeId: Long, servings: Int, unitSystem: UnitSystem) {
        viewModelScope.launch {
            val loaded = repository.getRecipeWithDetailsOnce(recipeId)
            _uiState.update {
                it.copy(
                    details = loaded,
                    currentStepIndex = 0,
                    targetServings = if (servings > 0) servings else (loaded?.recipe?.servingsBase ?: 4),
                    unitSystem = unitSystem
                )
            }
        }
    }

    fun nextStep() {
        _uiState.update { state ->
            val maxIdx = (state.details?.steps?.size ?: 1) - 1
            state.copy(currentStepIndex = (state.currentStepIndex + 1).coerceAtMost(maxIdx))
        }
    }

    fun previousStep() {
        _uiState.update { state ->
            state.copy(currentStepIndex = (state.currentStepIndex - 1).coerceAtLeast(0))
        }
    }

    fun toggleWakeLock() {
        _uiState.update { it.copy(wakeLockEnabled = !it.wakeLockEnabled) }
    }

    fun toggleIngredientsSheet(show: Boolean) {
        _uiState.update { it.copy(showAllIngredientsSheet = show) }
    }

    fun toggleUnitSystem() {
        _uiState.update {
            it.copy(unitSystem = if (it.unitSystem == UnitSystem.US) UnitSystem.METRIC else UnitSystem.US)
        }
    }

    fun finishCooking(onDone: () -> Unit) {
        val recipeId = _uiState.value.details?.recipe?.id
        viewModelScope.launch {
            if (recipeId != null) {
                repository.incrementCookCount(recipeId)
            }
            onDone()
        }
    }

    fun startTimer(label: String, durationSeconds: Int) {
        if (durationSeconds <= 0) return
        val timer = ActiveTimer(
            id = nextTimerId++,
            label = label,
            totalSeconds = durationSeconds,
            remainingSeconds = durationSeconds,
            isRunning = true,
            isFinished = false
        )
        _uiState.update { it.copy(activeTimers = it.activeTimers + timer) }
        ensureTickerRunning()
    }

    fun toggleTimerPause(timerId: Long) {
        _uiState.update { state ->
            state.copy(
                activeTimers = state.activeTimers.map { t ->
                    if (t.id == timerId && !t.isFinished) t.copy(isRunning = !t.isRunning) else t
                }
            )
        }
    }

    fun dismissTimer(timerId: Long) {
        _uiState.update { state ->
            state.copy(activeTimers = state.activeTimers.filterNot { it.id == timerId })
        }
    }

    fun ingredientsForCurrentStep(): List<IngredientEntity> {
        val state = _uiState.value
        val details = state.details ?: return emptyList()
        val steps = details.steps.sortedBy { it.stepNumber }
        val step = steps.getOrNull(state.currentStepIndex) ?: return emptyList()
        val linkedKeywords = step.linkedIngredientNames
            .split(",")
            .map { it.trim().lowercase() }
            .filter { it.isNotEmpty() }

        if (linkedKeywords.isEmpty()) {
            // Smart fallback: match ingredient names appearing in step body
            val bodyLower = step.body.lowercase()
            return details.ingredients.filter { ing ->
                val mainWord = ing.name.lowercase().split(" ").lastOrNull() ?: ""
                mainWord.length > 2 && mainWord in bodyLower
            }
        }

        return details.ingredients.filter { ing ->
            val ingLower = ing.name.lowercase()
            linkedKeywords.any { kw -> kw in ingLower || ingLower in kw }
        }
    }

    private fun ensureTickerRunning() {
        if (timerTickerJob?.isActive == true) return
        timerTickerJob = viewModelScope.launch {
            while (true) {
                delay(1000L)
                var justFinished = false
                _uiState.update { state ->
                    if (state.activeTimers.isEmpty()) {
                        return@update state
                    }
                    val updated = state.activeTimers.map { timer ->
                        if (timer.isRunning && !timer.isFinished) {
                            val nextSec = timer.remainingSeconds - 1
                            if (nextSec <= 0) {
                                justFinished = true
                                timer.copy(remainingSeconds = 0, isRunning = false, isFinished = true)
                            } else {
                                timer.copy(remainingSeconds = nextSec)
                            }
                        } else {
                            timer
                        }
                    }
                    state.copy(activeTimers = updated)
                }
                if (justFinished) {
                    playGentleChime()
                }
                if (_uiState.value.activeTimers.none { it.isRunning }) {
                    break
                }
            }
        }
    }

    private fun playGentleChime() {
        runCatching {
            val toneGen = ToneGenerator(AudioManager.STREAM_ALARM, 75)
            toneGen.startTone(ToneGenerator.TONE_PROP_BEEP2, 600)
        }
    }

    override fun onCleared() {
        super.onCleared()
        timerTickerJob?.cancel()
    }
}
