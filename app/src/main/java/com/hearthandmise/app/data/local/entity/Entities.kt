package com.hearthandmise.app.data.local.entity

import androidx.room.Entity
import androidx.room.ForeignKey
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(tableName = "recipes")
data class RecipeEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val title: String,
    val subtitle: String = "",
    val sourceUrl: String = "",
    val sourceName: String = "Personal Cookbook",
    val prepTimeMin: Int = 15,
    val cookTimeMin: Int = 25,
    val servingsBase: Int = 4,
    val cuisine: String = "Home Cooking",
    val course: String = "Dinner",
    val dietaryTags: String = "", // Comma-separated: e.g. "Vegetarian,Weeknight"
    val isFavorite: Boolean = false,
    val cookCount: Int = 0,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)

@Entity(
    tableName = "ingredients",
    foreignKeys = [
        ForeignKey(
            entity = RecipeEntity::class,
            parentColumns = ["id"],
            childColumns = ["recipeId"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("recipeId")]
)
data class IngredientEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val recipeId: Long,
    val sortOrder: Int,
    val quantity: Double,
    val unit: String,
    val name: String,
    val prepNote: String = "",
    val gramsPerCup: Double? = null
)

@Entity(
    tableName = "instruction_steps",
    foreignKeys = [
        ForeignKey(
            entity = RecipeEntity::class,
            parentColumns = ["id"],
            childColumns = ["recipeId"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("recipeId")]
)
data class InstructionStepEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val recipeId: Long,
    val stepNumber: Int,
    val body: String,
    val detectedTimerSeconds: Int? = null,
    val linkedIngredientNames: String = "" // Comma-separated ingredient keywords for inline chips
)

@Entity(
    tableName = "cook_notes",
    foreignKeys = [
        ForeignKey(
            entity = RecipeEntity::class,
            parentColumns = ["id"],
            childColumns = ["recipeId"],
            onDelete = ForeignKey.CASCADE
        )
    ],
    indices = [Index("recipeId")]
)
data class CookNoteEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val recipeId: Long,
    val noteText: String,
    val rating: Int = 5,
    val createdAt: Long = System.currentTimeMillis()
)

@Entity(tableName = "grocery_items")
data class GroceryItemEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val name: String,
    val quantity: Double,
    val unit: String,
    val aisleCategory: String,
    val recipeTitle: String? = null,
    val isChecked: Boolean = false,
    val updatedAt: Long = System.currentTimeMillis()
)
