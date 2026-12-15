package com.hearthandmise.app

import android.app.Application
import com.hearthandmise.app.data.local.HearthDatabase
import com.hearthandmise.app.data.repository.HearthRepository

class HearthApplication : Application() {
    val database by lazy { HearthDatabase.getInstance(this) }
    val repository by lazy {
        HearthRepository(
            recipeDao = database.recipeDao(),
            groceryDao = database.groceryDao()
        )
    }
}
