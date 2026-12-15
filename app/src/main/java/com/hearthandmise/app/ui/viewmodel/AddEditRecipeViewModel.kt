package com.hearthandmise.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.hearthandmise.app.data.local.entity.IngredientEntity
import com.hearthandmise.app.data.local.entity.InstructionStepEntity
import com.hearthandmise.app.data.local.entity.RecipeEntity
import com.hearthandmise.app.data.repository.HearthRepository
import com.hearthandmise.app.util.CulinaryMath
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class AddEditRecipeUiState(
    val editingRecipeId: Long? = null,
    val importUrlInput: String = "",
    val isImporting: Boolean = false,
    val importMessage: String? = null,
    val title: String = "",
    val subtitle: String = "",
    val sourceUrl: String = "",
    val sourceName: String = "Personal Cookbook",
    val prepTimeMin: String = "15",
    val cookTimeMin: String = "25",
    val servings: String = "4",
    val cuisine: String = "Home Cooking",
    val course: String = "Dinner",
    val dietaryTags: String = "",
    val ingredientsText: String = "",
    val stepsText: String = "",
    val errorMessage: String? = null
)

class AddEditRecipeViewModel(
    private val repository: HearthRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(AddEditRecipeUiState())
    val uiState: StateFlow<AddEditRecipeUiState> = _uiState.asStateFlow()

    fun loadForEdit(recipeId: Long?) {
        if (recipeId == null || recipeId == 0L) {
            _uiState.value = AddEditRecipeUiState()
            return
        }
        viewModelScope.launch {
            val details = repository.getRecipeWithDetailsOnce(recipeId) ?: return@launch
            val r = details.recipe
            val ingText = details.ingredients.sortedBy { it.sortOrder }.joinToString("\n") { ing ->
                val qty = CulinaryMath.formatFraction(ing.quantity)
                val prep = if (ing.prepNote.isNotBlank()) ", ${ing.prepNote}" else ""
                listOf(qty, ing.unit, ing.name).filter { it.isNotBlank() }.joinToString(" ") + prep
            }
            val stepsText = details.steps.sortedBy { it.stepNumber }.joinToString("\n") { it.body }
            _uiState.value = AddEditRecipeUiState(
                editingRecipeId = r.id,
                title = r.title,
                subtitle = r.subtitle,
                sourceUrl = r.sourceUrl,
                sourceName = r.sourceName,
                prepTimeMin = r.prepTimeMin.toString(),
                cookTimeMin = r.cookTimeMin.toString(),
                servings = r.servingsBase.toString(),
                cuisine = r.cuisine,
                course = r.course,
                dietaryTags = r.dietaryTags,
                ingredientsText = ingText,
                stepsText = stepsText
            )
        }
    }

    fun updateField(transform: (AddEditRecipeUiState) -> AddEditRecipeUiState) {
        _uiState.update(transform)
    }

    fun importFromUrl() {
        val url = _uiState.value.importUrlInput.trim()
        if (url.isBlank()) {
            _uiState.update { it.copy(importMessage = "Paste a recipe URL first.") }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(isImporting = true, importMessage = null) }
            val result = repository.importRecipeFromUrl(url)
            result.onSuccess { draft ->
                _uiState.update {
                    it.copy(
                        isImporting = false,
                        importMessage = "Imported from ${draft.sourceName}!",
                        title = draft.title,
                        subtitle = draft.subtitle,
                        sourceUrl = draft.sourceUrl,
                        sourceName = draft.sourceName,
                        prepTimeMin = draft.prepTimeMin.toString(),
                        cookTimeMin = draft.cookTimeMin.toString(),
                        servings = draft.servings.toString(),
                        ingredientsText = draft.ingredientsRaw.joinToString("\n"),
                        stepsText = draft.stepsRaw.joinToString("\n")
                    )
                }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(
                        isImporting = false,
                        importMessage = err.message ?: "Unable to import URL."
                    )
                }
            }
        }
    }

    fun saveRecipe(onSaved: (Long) -> Unit) {
        val state = _uiState.value
        if (state.title.isBlank()) {
            _uiState.update { it.copy(errorMessage = "Please enter a recipe title.") }
            return
        }

        val ingredients = state.ingredientsText
            .lines()
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .mapIndexed { idx, line ->
                val parsed = CulinaryMath.parseIngredientLine(line)
                IngredientEntity(
                    recipeId = state.editingRecipeId ?: 0L,
                    sortOrder = idx,
                    quantity = parsed.quantity,
                    unit = parsed.unit,
                    name = parsed.name,
                    prepNote = parsed.prepNote
                )
            }

        val steps = state.stepsText
            .lines()
            .map { it.trim() }
            .filter { it.isNotEmpty() }
            .mapIndexed { idx, body ->
                InstructionStepEntity(
                    recipeId = state.editingRecipeId ?: 0L,
                    stepNumber = idx + 1,
                    body = body,
                    detectedTimerSeconds = CulinaryMath.detectTimerSeconds(body)
                )
            }

        val recipe = RecipeEntity(
            id = state.editingRecipeId ?: 0L,
            title = state.title.trim(),
            subtitle = state.subtitle.trim(),
            sourceUrl = state.sourceUrl.trim(),
            sourceName = state.sourceName.ifBlank { "Personal Cookbook" },
            prepTimeMin = state.prepTimeMin.toIntOrNull() ?: 15,
            cookTimeMin = state.cookTimeMin.toIntOrNull() ?: 25,
            servingsBase = state.servings.toIntOrNull()?.coerceAtLeast(1) ?: 4,
            cuisine = state.cuisine.ifBlank { "Home Cooking" },
            course = state.course.ifBlank { "Dinner" },
            dietaryTags = state.dietaryTags.trim()
        )

        viewModelScope.launch {
            val savedId = repository.saveFullRecipe(recipe, ingredients, steps)
            onSaved(savedId)
        }
    }
}
