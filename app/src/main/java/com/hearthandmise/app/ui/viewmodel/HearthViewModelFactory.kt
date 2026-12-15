package com.hearthandmise.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.hearthandmise.app.data.repository.HearthRepository

class HearthViewModelFactory(
    private val repository: HearthRepository
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        return when {
            modelClass.isAssignableFrom(RecipeLibraryViewModel::class.java) ->
                RecipeLibraryViewModel(repository) as T
            modelClass.isAssignableFrom(RecipeDetailViewModel::class.java) ->
                RecipeDetailViewModel(repository) as T
            modelClass.isAssignableFrom(CookModeViewModel::class.java) ->
                CookModeViewModel(repository) as T
            modelClass.isAssignableFrom(AddEditRecipeViewModel::class.java) ->
                AddEditRecipeViewModel(repository) as T
            modelClass.isAssignableFrom(GroceryListViewModel::class.java) ->
                GroceryListViewModel(repository) as T
            else -> throw IllegalArgumentException("Unknown ViewModel class: ${modelClass.name}")
        }
    }
}
