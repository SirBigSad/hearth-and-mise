package com.hearthandmise.app.data.repository

import com.hearthandmise.app.data.local.RecipeWithDetails
import com.hearthandmise.app.data.local.dao.GroceryDao
import com.hearthandmise.app.data.local.dao.RecipeDao
import com.hearthandmise.app.data.local.entity.CookNoteEntity
import com.hearthandmise.app.data.local.entity.GroceryItemEntity
import com.hearthandmise.app.data.local.entity.IngredientEntity
import com.hearthandmise.app.data.local.entity.InstructionStepEntity
import com.hearthandmise.app.data.local.entity.RecipeEntity
import com.hearthandmise.app.data.model.UnitSystem
import com.hearthandmise.app.util.CulinaryMath
import com.hearthandmise.app.util.ImportedRecipeDraft
import com.hearthandmise.app.util.UrlRecipeImporter
import kotlinx.coroutines.flow.Flow

class HearthRepository(
    private val recipeDao: RecipeDao,
    private val groceryDao: GroceryDao
) {
    fun observeAllRecipes(): Flow<List<RecipeEntity>> = recipeDao.observeAllRecipes()

    fun observeRecipeWithDetails(recipeId: Long): Flow<RecipeWithDetails?> =
        recipeDao.observeRecipeWithDetails(recipeId)

    suspend fun getRecipeWithDetailsOnce(recipeId: Long): RecipeWithDetails? =
        recipeDao.getRecipeWithDetailsOnce(recipeId)

    suspend fun toggleFavorite(recipeId: Long) = recipeDao.toggleFavorite(recipeId)

    suspend fun incrementCookCount(recipeId: Long) = recipeDao.incrementCookCount(recipeId)

    suspend fun deleteRecipe(recipeId: Long) = recipeDao.deleteRecipeById(recipeId)

    suspend fun addCookNote(recipeId: Long, noteText: String, rating: Int) {
        if (noteText.isBlank()) return
        recipeDao.insertCookNote(
            CookNoteEntity(recipeId = recipeId, noteText = noteText.trim(), rating = rating)
        )
    }

    suspend fun saveFullRecipe(
        recipe: RecipeEntity,
        ingredients: List<IngredientEntity>,
        steps: List<InstructionStepEntity>
    ): Long = recipeDao.saveFullRecipe(recipe, ingredients, steps)

    suspend fun importRecipeFromUrl(url: String): Result<ImportedRecipeDraft> =
        UrlRecipeImporter.importFromUrl(url)

    fun observeGroceryItems(): Flow<List<GroceryItemEntity>> = groceryDao.observeAllGroceryItems()

    suspend fun toggleGroceryChecked(itemId: Long) = groceryDao.toggleChecked(itemId)

    suspend fun clearCheckedGroceries() = groceryDao.clearCheckedItems()

    suspend fun deleteGroceryItem(itemId: Long) = groceryDao.deleteItem(itemId)

    suspend fun addManualGroceryItem(name: String, quantity: Double, unit: String) {
        if (name.isBlank()) return
        val aisle = CulinaryMath.classifyAisle(name)
        groceryDao.insertItem(
            GroceryItemEntity(
                name = name.trim(),
                quantity = quantity,
                unit = unit.trim(),
                aisleCategory = aisle.name
            )
        )
    }

    suspend fun addRecipeIngredientsToGroceryList(
        recipeTitle: String,
        ingredients: List<IngredientEntity>,
        baseServings: Int,
        targetServings: Int,
        unitSystem: UnitSystem
    ) {
        val groceryItems = ingredients.map { ing ->
            val scaled = CulinaryMath.scaleQuantity(ing.quantity, baseServings, targetServings)
            val (qty, unit) = if (unitSystem == UnitSystem.METRIC) {
                CulinaryMath.convertToMetric(scaled, ing.unit, ing.gramsPerCup)
            } else {
                scaled to ing.unit
            }
            GroceryItemEntity(
                name = ing.name,
                quantity = qty,
                unit = unit,
                aisleCategory = CulinaryMath.classifyAisle(ing.name).name,
                recipeTitle = recipeTitle
            )
        }
        groceryDao.insertItems(groceryItems)
    }
}
