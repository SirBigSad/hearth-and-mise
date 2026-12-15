package com.hearthandmise.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.hearthandmise.app.ui.navigation.HearthNavGraph
import com.hearthandmise.app.ui.theme.HearthAndMiseTheme
import com.hearthandmise.app.ui.viewmodel.HearthViewModelFactory

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val app = application as HearthApplication
        val factory = HearthViewModelFactory(app.repository)

        setContent {
            HearthAndMiseTheme(castIronDarkMode = false) {
                HearthNavGraph(factory = factory)
            }
        }
    }
}
