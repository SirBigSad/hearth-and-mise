package com.hearthandmise.app.util

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

data class ImportedRecipeDraft(
    val title: String,
    val subtitle: String,
    val sourceUrl: String,
    val sourceName: String,
    val prepTimeMin: Int,
    val cookTimeMin: Int,
    val servings: Int,
    val ingredientsRaw: List<String>,
    val stepsRaw: List<String>
)

object UrlRecipeImporter {

    suspend fun importFromUrl(rawUrl: String): Result<ImportedRecipeDraft> = withContext(Dispatchers.IO) {
        runCatching {
            val cleanUrl = if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) {
                rawUrl.trim()
            } else {
                "https://${rawUrl.trim()}"
            }

            val connection = (URL(cleanUrl).openConnection() as HttpURLConnection).apply {
                connectTimeout = 12_000
                readTimeout = 12_000
                setRequestProperty(
                    "User-Agent",
                    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36"
                )
            }

            val html = connection.inputStream.bufferedReader().use { it.readText() }
            val hostName = URL(cleanUrl).host.removePrefix("www.")

            val ldJsonBlocks = Regex(
                """<script[^>]*type=["']application/ld\+json["'][^>]*>(.*?)</script>""",
                setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE)
            ).findAll(html).map { it.groupValues[1].trim() }.toList()

            for (block in ldJsonBlocks) {
                val recipeJson = findRecipeObject(block)
                if (recipeJson != null) {
                    return@runCatching parseSchemaRecipe(recipeJson, cleanUrl, hostName)
                }
            }

            // Fallback: extract <title> if no Schema.org Recipe JSON-LD was found
            val titleMatch = Regex("""<title>(.*?)</title>""", RegexOption.IGNORE_CASE).find(html)
            val fallbackTitle = titleMatch?.groupValues?.getOrNull(1)?.trim() ?: "Imported Recipe"
            throw IllegalStateException(
                "Could not find structured Schema.org Recipe data on $hostName ($fallbackTitle). Try pasting ingredients & steps manually."
            )
        }
    }

    private fun findRecipeObject(jsonText: String): JSONObject? {
        val trimmed = jsonText.trim()
        if (trimmed.startsWith("[")) {
            val arr = JSONArray(trimmed)
            for (i in 0 until arr.length()) {
                val obj = arr.optJSONObject(i) ?: continue
                if (isRecipeType(obj)) return obj
            }
        } else if (trimmed.startsWith("{")) {
            val obj = JSONObject(trimmed)
            if (isRecipeType(obj)) return obj
            val graph = obj.optJSONArray("@graph")
            if (graph != null) {
                for (i in 0 until graph.length()) {
                    val item = graph.optJSONObject(i) ?: continue
                    if (isRecipeType(item)) return item
                }
            }
        }
        return null
    }

    private fun isRecipeType(obj: JSONObject): Boolean {
        val type = obj.opt("@type") ?: return false
        return when (type) {
            is String -> type.equals("Recipe", ignoreCase = true)
            is JSONArray -> (0 until type.length()).any {
                type.optString(it).equals("Recipe", ignoreCase = true)
            }
            else -> false
        }
    }

    private fun parseSchemaRecipe(json: JSONObject, url: String, hostName: String): ImportedRecipeDraft {
        val title = json.optString("name", "Imported Recipe").trim()
        val description = json.optString("description", "").trim().take(140)
        val prepMin = parseIsoDurationMinutes(json.optString("prepTime", "")) ?: 15
        val cookMin = parseIsoDurationMinutes(json.optString("cookTime", "")) ?: 25
        val servings = parseYieldServings(json.opt("recipeYield")) ?: 4

        val ingredients = mutableListOf<String>()
        val ingArr = json.optJSONArray("recipeIngredient")
        if (ingArr != null) {
            for (i in 0 until ingArr.length()) {
                val line = ingArr.optString(i).trim()
                if (line.isNotEmpty()) ingredients.add(line)
            }
        }

        val steps = mutableListOf<String>()
        val instRaw = json.opt("recipeInstructions")
        extractStepsRecursive(instRaw, steps)

        return ImportedRecipeDraft(
            title = title,
            subtitle = description,
            sourceUrl = url,
            sourceName = hostName,
            prepTimeMin = prepMin,
            cookTimeMin = cookMin,
            servings = servings,
            ingredientsRaw = ingredients,
            stepsRaw = steps
        )
    }

    private fun extractStepsRecursive(node: Any?, out: MutableList<String>) {
        when (node) {
            is String -> if (node.isNotBlank()) out.add(node.trim())
            is JSONObject -> {
                val text = node.optString("text", "").trim()
                if (text.isNotEmpty()) out.add(text)
                val itemList = node.optJSONArray("itemListElement")
                if (itemList != null) extractStepsRecursive(itemList, out)
            }
            is JSONArray -> {
                for (i in 0 until node.length()) {
                    extractStepsRecursive(node.opt(i), out)
                }
            }
        }
    }

    private fun parseIsoDurationMinutes(iso: String): Int? {
        if (iso.isBlank()) return null
        val hours = Regex("""(\d+)H""").find(iso)?.groupValues?.getOrNull(1)?.toIntOrNull() ?: 0
        val mins = Regex("""(\d+)M""").find(iso)?.groupValues?.getOrNull(1)?.toIntOrNull() ?: 0
        val total = hours * 60 + mins
        return if (total > 0) total else null
    }

    private fun parseYieldServings(yieldObj: Any?): Int? {
        val str = when (yieldObj) {
            is Int -> return yieldObj
            is String -> yieldObj
            is JSONArray -> yieldObj.optString(0, "")
            else -> ""
        }
        return Regex("""(\d+)""").find(str)?.groupValues?.getOrNull(1)?.toIntOrNull()
    }
}
