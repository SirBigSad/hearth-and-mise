package com.hearthandmise.app.data.local.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Transaction
import androidx.room.Update
import com.hearthandmise.app.data.local.RecipeWithDetails
import com.hearthandmise.app.data.local.entity.CookNoteEntity
import com.hearthandmise.app.data.local.entity.IngredientEntity
import com.hearthandmise.app.data.local.entity.InstructionStepEntity
import com.hearthandmise.app.data.local.entity.RecipeEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface RecipeDao {
    @Query("SELECT * FROM recipes ORDER BY isFavorite DESC, updatedAt DESC")
    fun observeAllRecipes(): Flow<List<RecipeEntity>>

    @Transaction
    @Query("SELECT * FROM recipes WHERE id = :recipeId")
    fun observeRecipeWithDetails(recipeId: Long): Flow<RecipeWithDetails?>

    @Transaction
    @Query("SELECT * FROM recipes WHERE id = :recipeId")
    suspend fun getRecipeWithDetailsOnce(recipeId: Long): RecipeWithDetails?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertRecipe(recipe: RecipeEntity): Long

    @Update
    suspend fun updateRecipe(recipe: RecipeEntity)

    @Query("DELETE FROM recipes WHERE id = :recipeId")
    suspend fun deleteRecipeById(recipeId: Long)

    @Query("UPDATE recipes SET isFavorite = NOT isFavorite, updatedAt = :now WHERE id = :recipeId")
    suspend fun toggleFavorite(recipeId: Long, now: Long = System.currentTimeMillis())

    @Query("UPDATE recipes SET cookCount = cookCount + 1, updatedAt = :now WHERE id = :recipeId")
    suspend fun incrementCookCount(recipeId: Long, now: Long = System.currentTimeMillis())

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertIngredients(ingredients: List<IngredientEntity>)

    @Query("DELETE FROM ingredients WHERE recipeId = :recipeId")
    suspend fun deleteIngredientsForRecipe(recipeId: Long)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertSteps(steps: List<InstructionStepEntity>)

    @Query("DELETE FROM instruction_steps WHERE recipeId = :recipeId")
    suspend fun deleteStepsForRecipe(recipeId: Long)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCookNote(note: CookNoteEntity): Long

    @Transaction
    suspend fun saveFullRecipe(
        recipe: RecipeEntity,
        ingredients: List<IngredientEntity>,
        steps: List<InstructionStepEntity>
    ): Long {
        val recipeId = if (recipe.id == 0L) {
            insertRecipe(recipe)
        } else {
            updateRecipe(recipe.copy(updatedAt = System.currentTimeMillis()))
            deleteIngredientsForRecipe(recipe.id)
            deleteStepsForRecipe(recipe.id)
            recipe.id
        }
        insertIngredients(ingredients.mapIndexed { index, item ->
            item.copy(id = 0, recipeId = recipeId, sortOrder = index)
        })
        insertSteps(steps.mapIndexed { index, step ->
            step.copy(id = 0, recipeId = recipeId, stepNumber = index + 1)
        })
        return recipeId
    }
}
