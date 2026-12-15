package com.hearthandmise.app.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import com.hearthandmise.app.data.local.dao.GroceryDao
import com.hearthandmise.app.data.local.dao.RecipeDao
import com.hearthandmise.app.data.local.entity.CookNoteEntity
import com.hearthandmise.app.data.local.entity.GroceryItemEntity
import com.hearthandmise.app.data.local.entity.IngredientEntity
import com.hearthandmise.app.data.local.entity.InstructionStepEntity
import com.hearthandmise.app.data.local.entity.RecipeEntity
import com.hearthandmise.app.data.model.AisleCategory
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@Database(
    entities = [
        RecipeEntity::class,
        IngredientEntity::class,
        InstructionStepEntity::class,
        CookNoteEntity::class,
        GroceryItemEntity::class
    ],
    version = 1,
    exportSchema = false
)
abstract class HearthDatabase : RoomDatabase() {
    abstract fun recipeDao(): RecipeDao
    abstract fun groceryDao(): GroceryDao

    companion object {
        @Volatile
        private var INSTANCE: HearthDatabase? = null

        fun getInstance(context: Context): HearthDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    HearthDatabase::class.java,
                    "hearth_and_mise.db"
                )
                    .addCallback(SeedCallback())
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }

    private class SeedCallback : Callback() {
        override fun onCreate(db: SupportSQLiteDatabase) {
            super.onCreate(db)
            INSTANCE?.let { database ->
                CoroutineScope(Dispatchers.IO).launch {
                    seedInitialData(database.recipeDao(), database.groceryDao())
                }
            }
        }
    }
}

private suspend fun seedInitialData(recipeDao: RecipeDao, groceryDao: GroceryDao) {
    // 1. Brown Butter & Crispy Sage Gnocchi
    val gnocchiId = recipeDao.saveFullRecipe(
        recipe = RecipeEntity(
            title = "Brown Butter & Crispy Sage Gnocchi",
            subtitle = "Nutty toasted butter, blistered sage leaves, and aged Parmigiano in 20 minutes",
            sourceName = "Personal Cookbook",
            prepTimeMin = 5,
            cookTimeMin = 15,
            servingsBase = 4,
            cuisine = "Italian",
            course = "Dinner",
            dietaryTags = "Vegetarian,Weeknight",
            isFavorite = true,
            cookCount = 6
        ),
        ingredients = listOf(
            IngredientEntity(recipeId = 0, sortOrder = 0, quantity = 1.0, unit = "lb", name = "shelf-stable or fresh potato gnocchi"),
            IngredientEntity(recipeId = 0, sortOrder = 1, quantity = 6.0, unit = "tbsp", name = "unsalted butter", gramsPerCup = 227.0),
            IngredientEntity(recipeId = 0, sortOrder = 2, quantity = 16.0, unit = "leaves", name = "fresh sage"),
            IngredientEntity(recipeId = 0, sortOrder = 3, quantity = 2.0, unit = "cloves", name = "garlic", prepNote = "thinly sliced"),
            IngredientEntity(recipeId = 0, sortOrder = 4, quantity = 0.5, unit = "cup", name = "Parmigiano-Reggiano", prepNote = "finely grated", gramsPerCup = 100.0),
            IngredientEntity(recipeId = 0, sortOrder = 5, quantity = 1.0, unit = "tbsp", name = "fresh lemon juice"),
            IngredientEntity(recipeId = 0, sortOrder = 6, quantity = 0.5, unit = "tsp", name = "flaky sea salt", gramsPerCup = 288.0)
        ),
        steps = listOf(
            InstructionStepEntity(
                recipeId = 0, stepNumber = 1,
                body = "Bring a large pot of salted water to a gentle boil. Drop in the gnocchi and cook for 3 minutes until they float to the surface; reserve ½ cup pasta water before draining.",
                detectedTimerSeconds = 180,
                linkedIngredientNames = "gnocchi"
            ),
            InstructionStepEntity(
                recipeId = 0, stepNumber = 2,
                body = "Set a wide stainless or cast-iron skillet over medium heat. Melt the unsalted butter and swirl continuously for 4 minutes until the milk solids turn golden brown and smell toasted.",
                detectedTimerSeconds = 240,
                linkedIngredientNames = "butter"
            ),
            InstructionStepEntity(
                recipeId = 0, stepNumber = 3,
                body = "Add the fresh sage leaves and sliced garlic to the foaming brown butter. Fry for 45 seconds until the sage turns crisp and deep green.",
                detectedTimerSeconds = 45,
                linkedIngredientNames = "sage,garlic"
            ),
            InstructionStepEntity(
                recipeId = 0, stepNumber = 4,
                body = "Toss the drained gnocchi into the skillet with a splash of reserved pasta water. Remove from heat and fold in the Parmigiano-Reggiano, lemon juice, and flaky sea salt.",
                linkedIngredientNames = "Parmigiano-Reggiano,lemon juice,sea salt"
            )
        )
    )
    recipeDao.insertCookNote(
        CookNoteEntity(
            recipeId = gnocchiId,
            noteText = "Using a stainless skillet makes it much easier to see the butter browning accurately.",
            rating = 5
        )
    )

    // 2. Cast-Iron Lemon Herb Chicken Thighs
    recipeDao.saveFullRecipe(
        recipe = RecipeEntity(
            title = "Cast-Iron Lemon Herb Chicken Thighs",
            subtitle = "Crackling golden skin, blistered shallots, and pan-roasted thyme jus",
            sourceName = "Personal Cookbook",
            prepTimeMin = 10,
            cookTimeMin = 30,
            servingsBase = 4,
            cuisine = "Mediterranean",
            course = "Dinner",
            dietaryTags = "Gluten-Free,Weeknight",
            isFavorite = true,
            cookCount = 4
        ),
        ingredients = listOf(
            IngredientEntity(recipeId = 0, sortOrder = 0, quantity = 2.0, unit = "lb", name = "bone-in skin-on chicken thighs"),
            IngredientEntity(recipeId = 0, sortOrder = 1, quantity = 1.5, unit = "tbsp", name = "olive oil", gramsPerCup = 216.0),
            IngredientEntity(recipeId = 0, sortOrder = 2, quantity = 3.0, unit = "whole", name = "shallots", prepNote = "halved lengthwise"),
            IngredientEntity(recipeId = 0, sortOrder = 3, quantity = 4.0, unit = "sprigs", name = "fresh thyme"),
            IngredientEntity(recipeId = 0, sortOrder = 4, quantity = 1.0, unit = "whole", name = "lemon", prepNote = "thinly sliced into rounds"),
            IngredientEntity(recipeId = 0, sortOrder = 5, quantity = 0.5, unit = "cup", name = "chicken stock", gramsPerCup = 240.0),
            IngredientEntity(recipeId = 0, sortOrder = 6, quantity = 1.5, unit = "tsp", name = "kosher salt", gramsPerCup = 288.0)
        ),
        steps = listOf(
            InstructionStepEntity(
                recipeId = 0, stepNumber = 1,
                body = "Preheat the oven to 425°F (220°C). Pat the chicken thighs completely dry with paper towels and season generously with kosher salt.",
                linkedIngredientNames = "chicken thighs,kosher salt"
            ),
            InstructionStepEntity(
                recipeId = 0, stepNumber = 2,
                body = "Heat olive oil in a 12-inch cast-iron skillet over medium heat. Place thighs skin-side down and sear undisturbed for 8 minutes until deeply golden.",
                detectedTimerSeconds = 480,
                linkedIngredientNames = "olive oil,chicken thighs"
            ),
            InstructionStepEntity(
                recipeId = 0, stepNumber = 3,
                body = "Flip the chicken skin-side up. Tuck shallots, thyme sprigs, and lemon rounds around the pan, pour in chicken stock, and transfer to the oven for 18 minutes.",
                detectedTimerSeconds = 1080,
                linkedIngredientNames = "shallots,thyme,lemon,chicken stock"
            )
        )
    )

    // 3. Classic Warm Chocolate Chip Cookies
    recipeDao.saveFullRecipe(
        recipe = RecipeEntity(
            title = "Brown-Butter Chocolate Chip Cookies",
            subtitle = "Crisp caramelized edges, chewy centers, and flaky salt finish",
            sourceName = "Personal Cookbook",
            prepTimeMin = 20,
            cookTimeMin = 12,
            servingsBase = 24,
            cuisine = "American",
            course = "Dessert",
            dietaryTags = "Baking,Vegetarian",
            isFavorite = false,
            cookCount = 9
        ),
        ingredients = listOf(
            IngredientEntity(recipeId = 0, sortOrder = 0, quantity = 1.0, unit = "cup", name = "unsalted butter", gramsPerCup = 227.0),
            IngredientEntity(recipeId = 0, sortOrder = 1, quantity = 1.0, unit = "cup", name = "packed dark brown sugar", gramsPerCup = 213.0),
            IngredientEntity(recipeId = 0, sortOrder = 2, quantity = 0.5, unit = "cup", name = "granulated sugar", gramsPerCup = 200.0),
            IngredientEntity(recipeId = 0, sortOrder = 3, quantity = 2.0, unit = "large", name = "eggs", prepNote = "room temperature"),
            IngredientEntity(recipeId = 0, sortOrder = 4, quantity = 2.0, unit = "tsp", name = "vanilla extract"),
            IngredientEntity(recipeId = 0, sortOrder = 5, quantity = 2.25, unit = "cup", name = "all-purpose flour", gramsPerCup = 120.0),
            IngredientEntity(recipeId = 0, sortOrder = 6, quantity = 1.0, unit = "tsp", name = "baking soda"),
            IngredientEntity(recipeId = 0, sortOrder = 7, quantity = 1.5, unit = "cup", name = "chopped dark chocolate", gramsPerCup = 170.0)
        ),
        steps = listOf(
            InstructionStepEntity(
                recipeId = 0, stepNumber = 1,
                body = "Brown the unsalted butter in a light-colored saucepan over medium heat for 5 minutes until nutty and amber, then cool for 10 minutes.",
                detectedTimerSeconds = 300,
                linkedIngredientNames = "butter"
            ),
            InstructionStepEntity(
                recipeId = 0, stepNumber = 2,
                body = "Whisk dark brown sugar and granulated sugar into the cooled brown butter. Beat in eggs and vanilla extract until glossy.",
                linkedIngredientNames = "brown sugar,granulated sugar,eggs,vanilla"
            ),
            InstructionStepEntity(
                recipeId = 0, stepNumber = 3,
                body = "Fold in all-purpose flour, baking soda, and chopped dark chocolate just until no dry streaks remain.",
                linkedIngredientNames = "flour,baking soda,chocolate"
            ),
            InstructionStepEntity(
                recipeId = 0, stepNumber = 4,
                body = "Scoop onto parchment-lined sheets and bake at 350°F (175°C) for 11 minutes until edges are set and centers look slightly soft.",
                detectedTimerSeconds = 660
            )
        )
    )

    // 4. Spicy Miso Sesame Ramen
    recipeDao.saveFullRecipe(
        recipe = RecipeEntity(
            title = "15-Minute Spicy Miso Sesame Ramen",
            subtitle = "Velvety tahini-miso tare, charred scallions, and jammy soft-boiled eggs",
            sourceName = "Personal Cookbook",
            prepTimeMin = 5,
            cookTimeMin = 10,
            servingsBase = 2,
            cuisine = "Japanese",
            course = "Dinner",
            dietaryTags = "Vegetarian,Weeknight",
            isFavorite = false,
            cookCount = 3
        ),
        ingredients = listOf(
            IngredientEntity(recipeId = 0, sortOrder = 0, quantity = 2.0, unit = "tbsp", name = "white miso paste"),
            IngredientEntity(recipeId = 0, sortOrder = 1, quantity = 2.0, unit = "tbsp", name = "tahini or sesame paste"),
            IngredientEntity(recipeId = 0, sortOrder = 2, quantity = 2.0, unit = "tsp", name = "chili crisp"),
            IngredientEntity(recipeId = 0, sortOrder = 3, quantity = 3.5, unit = "cup", name = "vegetable broth", gramsPerCup = 240.0),
            IngredientEntity(recipeId = 0, sortOrder = 4, quantity = 2.0, unit = "portions", name = "fresh ramen noodles"),
            IngredientEntity(recipeId = 0, sortOrder = 5, quantity = 2.0, unit = "large", name = "eggs"),
            IngredientEntity(recipeId = 0, sortOrder = 6, quantity = 3.0, unit = "stalks", name = "scallions", prepNote = "thinly sliced")
        ),
        steps = listOf(
            InstructionStepEntity(
                recipeId = 0, stepNumber = 1,
                body = "Gently lower eggs into simmering water and cook for 6 minutes 30 seconds for jammy yolks, then transfer to an ice bath.",
                detectedTimerSeconds = 390,
                linkedIngredientNames = "eggs"
            ),
            InstructionStepEntity(
                recipeId = 0, stepNumber = 2,
                body = "Whisk white miso paste, tahini, and chili crisp directly in serving bowls. Pour in hot simmering vegetable broth and whisk until emulsified.",
                linkedIngredientNames = "miso,tahini,chili crisp,vegetable broth"
            ),
            InstructionStepEntity(
                recipeId = 0, stepNumber = 3,
                body = "Boil fresh ramen noodles for 2 minutes, drain well, divide into bowls, and top with peeled jammy eggs and scallions.",
                detectedTimerSeconds = 120,
                linkedIngredientNames = "ramen noodles,scallions"
            )
        )
    )

    // Seed initial grocery items so the Groceries tab looks helpful right away
    groceryDao.insertItems(
        listOf(
            GroceryItemEntity(name = "Fresh sage", quantity = 1.0, unit = "bunch", aisleCategory = AisleCategory.PRODUCE.name, recipeTitle = "Brown Butter & Crispy Sage Gnocchi"),
            GroceryItemEntity(name = "Garlic", quantity = 1.0, unit = "head", aisleCategory = AisleCategory.PRODUCE.name, recipeTitle = "Brown Butter & Crispy Sage Gnocchi"),
            GroceryItemEntity(name = "Parmigiano-Reggiano", quantity = 6.0, unit = "oz", aisleCategory = AisleCategory.DAIRY_EGGS.name, recipeTitle = "Brown Butter & Crispy Sage Gnocchi"),
            GroceryItemEntity(name = "Potato gnocchi", quantity = 1.0, unit = "lb", aisleCategory = AisleCategory.PANTRY_DRY.name, recipeTitle = "Brown Butter & Crispy Sage Gnocchi")
        )
    )
}
