package com.hearthandmise.app.data.local

import androidx.room.Embedded
import androidx.room.Relation
import com.hearthandmise.app.data.local.entity.CookNoteEntity
import com.hearthandmise.app.data.local.entity.IngredientEntity
import com.hearthandmise.app.data.local.entity.InstructionStepEntity
import com.hearthandmise.app.data.local.entity.RecipeEntity

data class RecipeWithDetails(
    @Embedded val recipe: RecipeEntity,
    @Relation(
        parentColumn = "id",
        entityColumn = "recipeId"
    )
    val ingredients: List<IngredientEntity>,
    @Relation(
        parentColumn = "id",
        entityColumn = "recipeId"
    )
    val steps: List<InstructionStepEntity>,
    @Relation(
        parentColumn = "id",
        entityColumn = "recipeId"
    )
    val notes: List<CookNoteEntity>
)
