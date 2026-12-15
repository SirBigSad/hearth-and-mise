package com.hearthandmise.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.hearthandmise.app.data.local.RecipeWithDetails
import com.hearthandmise.app.data.model.UnitSystem
import com.hearthandmise.app.data.repository.HearthRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class RecipeDetailUiState(
    val details: RecipeWithDetails? = null,
    val targetServings: Int = 4,
    val unitSystem: UnitSystem = UnitSystem.US,
    val checkedIngredientIds: Set<Long> = emptySet(),
    val addedToGroceryBanner: Boolean = false
)

@OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
class RecipeDetailViewModel(
    private val repository: HearthRepository
) : ViewModel() {

    private val recipeIdFlow = MutableStateFlow<Long?>(null)
    private val targetServingsFlow = MutableStateFlow<Int?>(null)
    private val unitSystemFlow = MutableStateFlow(UnitSystem.US)
    private val checkedIdsFlow = MutableStateFlow<Set<Long>>(emptySet())
    private val addedBannerFlow = MutableStateFlow(false)

    val uiState: StateFlow<RecipeDetailUiState> = combine(
        recipeIdFlow.flatMapLatest { id ->
            if (id == null) flowOf(null) else repository.observeRecipeWithDetails(id)
        },
        targetServingsFlow,
        unitSystemFlow,
        checkedIdsFlow,
        addedBannerFlow
    ) { details, customServings, unitSystem, checkedIds, banner ->
        val base = details?.recipe?.servingsBase ?: 4
        RecipeDetailUiState(
            details = details,
            targetServings = customServings ?: base,
            unitSystem = unitSystem,
            checkedIngredientIds = checkedIds,
            addedToGroceryBanner = banner
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), RecipeDetailUiState())

    fun loadRecipe(recipeId: Long) {
        if (recipeIdFlow.value != recipeId) {
            recipeIdFlow.value = recipeId
            targetServingsFlow.value = null
            checkedIdsFlow.value = emptySet()
            addedBannerFlow.value = false
        }
    }

    fun adjustServings(delta: Int) {
        val current = uiState.value.targetServings
        targetServingsFlow.value = (current + delta).coerceIn(1, 48)
    }

    fun setServings(servings: Int) {
        targetServingsFlow.value = servings.coerceIn(1, 48)
    }

    fun toggleUnitSystem() {
        unitSystemFlow.value = if (unitSystemFlow.value == UnitSystem.US) {
            UnitSystem.METRIC
        } else {
            UnitSystem.US
        }
    }

    fun toggleIngredientChecked(ingredientId: Long) {
        val current = checkedIdsFlow.value
        checkedIdsFlow.value = if (ingredientId in current) {
            current - ingredientId
        } else {
            current + ingredientId
        }
    }

    fun toggleFavorite() {
        val id = recipeIdFlow.value ?: return
        viewModelScope.launch { repository.toggleFavorite(id) }
    }

    fun addCookNote(noteText: String, rating: Int) {
        val id = recipeIdFlow.value ?: return
        viewModelScope.launch { repository.addCookNote(id, noteText, rating) }
    }

    fun addAllToGroceryList() {
        val state = uiState.value
        val details = state.details ?: return
        viewModelScope.launch {
            repository.addRecipeIngredientsToGroceryList(
                recipeTitle = details.recipe.title,
                ingredients = details.ingredients,
                baseServings = details.recipe.servingsBase,
                targetServings = state.targetServings,
                unitSystem = state.unitSystem
            )
            addedBannerFlow.value = true
        }
    }

    fun dismissGroceryBanner() {
        addedBannerFlow.value = false
    }

    fun deleteRecipe(onDeleted: () -> Unit) {
        val id = recipeIdFlow.value ?: return
        viewModelScope.launch {
            repository.deleteRecipe(id)
            onDeleted()
        }
    }
}
