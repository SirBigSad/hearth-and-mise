package com.hearthandmise.app.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.hearthandmise.app.data.model.UnitSystem
import com.hearthandmise.app.ui.screens.AddEditRecipeScreen
import com.hearthandmise.app.ui.screens.CookModeScreen
import com.hearthandmise.app.ui.screens.GroceryListScreen
import com.hearthandmise.app.ui.screens.RecipeDetailScreen
import com.hearthandmise.app.ui.screens.RecipeLibraryScreen
import com.hearthandmise.app.ui.viewmodel.AddEditRecipeViewModel
import com.hearthandmise.app.ui.viewmodel.CookModeViewModel
import com.hearthandmise.app.ui.viewmodel.GroceryListViewModel
import com.hearthandmise.app.ui.viewmodel.HearthViewModelFactory
import com.hearthandmise.app.ui.viewmodel.RecipeDetailViewModel
import com.hearthandmise.app.ui.viewmodel.RecipeLibraryViewModel

sealed class HearthRoute(val route: String) {
    data object Library : HearthRoute("library")
    data object Groceries : HearthRoute("groceries")
    data object Detail : HearthRoute("detail/{recipeId}") {
        fun create(recipeId: Long) = "detail/$recipeId"
    }
    data object AddEdit : HearthRoute("add_edit?recipeId={recipeId}") {
        fun create(recipeId: Long? = null) =
            if (recipeId == null) "add_edit" else "add_edit?recipeId=$recipeId"
    }
    data object CookMode : HearthRoute("cook/{recipeId}/{servings}/{unitSystem}") {
        fun create(recipeId: Long, servings: Int, unitSystem: UnitSystem) =
            "cook/$recipeId/$servings/${unitSystem.name}"
    }
}

@Composable
fun HearthNavGraph(factory: HearthViewModelFactory) {
    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination?.route

    val showBottomBar = currentRoute == HearthRoute.Library.route ||
        currentRoute == HearthRoute.Groceries.route

    Scaffold(
        bottomBar = {
            if (showBottomBar) {
                NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                    NavigationBarItem(
                        selected = currentRoute == HearthRoute.Library.route,
                        onClick = {
                            navController.navigate(HearthRoute.Library.route) {
                                popUpTo(HearthRoute.Library.route) { inclusive = true }
                            }
                        },
                        icon = { Icon(Icons.Default.MenuBook, contentDescription = null) },
                        label = { Text("Cookbook") }
                    )
                    NavigationBarItem(
                        selected = currentRoute == HearthRoute.Groceries.route,
                        onClick = {
                            navController.navigate(HearthRoute.Groceries.route) {
                                popUpTo(HearthRoute.Library.route)
                            }
                        },
                        icon = { Icon(Icons.Default.ShoppingCart, contentDescription = null) },
                        label = { Text("Groceries") }
                    )
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = HearthRoute.Library.route,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(HearthRoute.Library.route) {
                val vm: RecipeLibraryViewModel = viewModel(factory = factory)
                RecipeLibraryScreen(
                    viewModel = vm,
                    onRecipeClick = { id -> navController.navigate(HearthRoute.Detail.create(id)) },
                    onAddRecipeClick = { navController.navigate(HearthRoute.AddEdit.create()) }
                )
            }

            composable(HearthRoute.Groceries.route) {
                val vm: GroceryListViewModel = viewModel(factory = factory)
                GroceryListScreen(viewModel = vm)
            }

            composable(
                route = HearthRoute.Detail.route,
                arguments = listOf(navArgument("recipeId") { type = NavType.LongType })
            ) { entry ->
                val recipeId = entry.arguments?.getLong("recipeId") ?: 0L
                val vm: RecipeDetailViewModel = viewModel(factory = factory)
                RecipeDetailScreen(
                    recipeId = recipeId,
                    viewModel = vm,
                    onBack = { navController.popBackStack() },
                    onEdit = { id -> navController.navigate(HearthRoute.AddEdit.create(id)) },
                    onStartCookMode = { id, servings, unit ->
                        navController.navigate(HearthRoute.CookMode.create(id, servings, unit))
                    }
                )
            }

            composable(
                route = HearthRoute.AddEdit.route,
                arguments = listOf(
                    navArgument("recipeId") {
                        type = NavType.LongType
                        defaultValue = 0L
                    }
                )
            ) { entry ->
                val rawId = entry.arguments?.getLong("recipeId") ?: 0L
                val recipeId = if (rawId == 0L) null else rawId
                val vm: AddEditRecipeViewModel = viewModel(factory = factory)
                AddEditRecipeScreen(
                    recipeId = recipeId,
                    viewModel = vm,
                    onBack = { navController.popBackStack() },
                    onSaved = { savedId ->
                        navController.navigate(HearthRoute.Detail.create(savedId)) {
                            popUpTo(HearthRoute.Library.route)
                        }
                    }
                )
            }

            composable(
                route = HearthRoute.CookMode.route,
                arguments = listOf(
                    navArgument("recipeId") { type = NavType.LongType },
                    navArgument("servings") { type = NavType.IntType },
                    navArgument("unitSystem") { type = NavType.StringType }
                )
            ) { entry ->
                val recipeId = entry.arguments?.getLong("recipeId") ?: 0L
                val servings = entry.arguments?.getInt("servings") ?: 4
                val unitStr = entry.arguments?.getString("unitSystem") ?: UnitSystem.US.name
                val unitSystem = runCatching { UnitSystem.valueOf(unitStr) }.getOrDefault(UnitSystem.US)
                val vm: CookModeViewModel = viewModel(factory = factory)
                CookModeScreen(
                    recipeId = recipeId,
                    initialServings = servings,
                    initialUnitSystem = unitSystem,
                    viewModel = vm,
                    onExit = { navController.popBackStack() }
                )
            }
        }
    }
}
