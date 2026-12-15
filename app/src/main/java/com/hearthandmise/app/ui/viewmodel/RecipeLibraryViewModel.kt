package com.hearthandmise.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.hearthandmise.app.data.local.entity.RecipeEntity
import com.hearthandmise.app.data.repository.HearthRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

enum class LibraryFilter(val label: String) {
    ALL("All"),
    FAVORITES("Favorites"),
    WEEKNIGHT("Weeknight"),
    VEGETARIAN("Vegetarian"),
    GLUTEN_FREE("Gluten-Free"),
    BAKING("Baking")
}

data class RecipeLibraryUiState(
    val searchQuery: String = "",
    val selectedFilter: LibraryFilter = LibraryFilter.ALL,
    val recipes: List<RecipeEntity> = emptyList()
)

class RecipeLibraryViewModel(
    private val repository: HearthRepository
) : ViewModel() {

    private val searchQuery = MutableStateFlow("")
    private val selectedFilter = MutableStateFlow(LibraryFilter.ALL)

    val uiState: StateFlow<RecipeLibraryUiState> = combine(
        repository.observeAllRecipes(),
        searchQuery,
        selectedFilter
    ) { allRecipes, query, filter ->
        val filtered = allRecipes.filter { recipe ->
            val matchesQuery = query.isBlank() ||
                recipe.title.contains(query, ignoreCase = true) ||
                recipe.subtitle.contains(query, ignoreCase = true) ||
                recipe.cuisine.contains(query, ignoreCase = true) ||
                recipe.dietaryTags.contains(query, ignoreCase = true)

            val matchesFilter = when (filter) {
                LibraryFilter.ALL -> true
                LibraryFilter.FAVORITES -> recipe.isFavorite
                LibraryFilter.WEEKNIGHT ->
                    (recipe.prepTimeMin + recipe.cookTimeMin) <= 30 ||
                        recipe.dietaryTags.contains("Weeknight", ignoreCase = true)
                LibraryFilter.VEGETARIAN ->
                    recipe.dietaryTags.contains("Vegetarian", ignoreCase = true)
                LibraryFilter.GLUTEN_FREE ->
                    recipe.dietaryTags.contains("Gluten-Free", ignoreCase = true)
                LibraryFilter.BAKING ->
                    recipe.dietaryTags.contains("Baking", ignoreCase = true) ||
                        recipe.course.equals("Dessert", ignoreCase = true)
            }
            matchesQuery && matchesFilter
        }
        RecipeLibraryUiState(
            searchQuery = query,
            selectedFilter = filter,
            recipes = filtered
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), RecipeLibraryUiState())

    fun onSearchQueryChange(newQuery: String) {
        searchQuery.value = newQuery
    }

    fun onFilterSelect(filter: LibraryFilter) {
        selectedFilter.value = filter
    }

    fun toggleFavorite(recipeId: Long) {
        viewModelScope.launch {
            repository.toggleFavorite(recipeId)
        }
    }
}
