package com.hearthandmise.app.util

import com.hearthandmise.app.data.model.AisleCategory
import com.hearthandmise.app.data.model.UnitSystem
import kotlin.math.abs
import kotlin.math.roundToInt

object CulinaryMath {

    fun scaleQuantity(baseQty: Double, baseServings: Int, targetServings: Int): Double {
        if (baseServings <= 0) return baseQty
        return baseQty * (targetServings.toDouble() / baseServings.toDouble())
    }

    fun formatQuantityWithUnit(
        quantity: Double,
        unit: String,
        unitSystem: UnitSystem,
        gramsPerCup: Double? = null
    ): Pair<String, String> {
        if (unitSystem == UnitSystem.US) {
            return formatFraction(quantity) to unit
        }
        val (convertedQty, convertedUnit) = convertToMetric(quantity, unit, gramsPerCup)
        val formatted = if (convertedQty >= 10.0) {
            convertedQty.roundToInt().toString()
        } else {
            String.format("%.1f", convertedQty).removeSuffix(".0")
        }
        return formatted to convertedUnit
    }

    fun convertToMetric(
        quantity: Double,
        unit: String,
        gramsPerCup: Double? = null
    ): Pair<Double, String> {
        val normalized = unit.trim().lowercase()
        return when (normalized) {
            "cup", "cups", "c" -> {
                if (gramsPerCup != null) {
                    (quantity * gramsPerCup) to "g"
                } else {
                    (quantity * 236.588) to "ml"
                }
            }
            "tbsp", "tablespoon", "tablespoons" -> {
                if (gramsPerCup != null) {
                    (quantity * (gramsPerCup / 16.0)) to "g"
                } else {
                    (quantity * 14.787) to "ml"
                }
            }
            "tsp", "teaspoon", "teaspoons" -> {
                if (gramsPerCup != null) {
                    (quantity * (gramsPerCup / 48.0)) to "g"
                } else {
                    (quantity * 4.929) to "ml"
                }
            }
            "oz", "ounce", "ounces" -> (quantity * 28.3495) to "g"
            "lb", "lbs", "pound", "pounds" -> {
                val grams = quantity * 453.592
                if (grams >= 1000.0) (grams / 1000.0) to "kg" else grams to "g"
            }
            "fl oz" -> (quantity * 29.5735) to "ml"
            "qt", "quart", "quarts" -> (quantity * 0.94635) to "L"
            else -> quantity to unit
        }
    }

    fun formatFraction(value: Double): String {
        if (value <= 0.0) return "0"
        val whole = value.toInt()
        val frac = value - whole

        val fractions = listOf(
            0.0 to "",
            0.125 to "⅛",
            0.25 to "¼",
            0.333 to "⅓",
            0.375 to "⅜",
            0.5 to "½",
            0.625 to "⅝",
            0.667 to "⅔",
            0.75 to "¾",
            0.875 to "⅞",
            1.0 to ""
        )

        val closest = fractions.minByOrNull { abs(it.first - frac) } ?: (0.0 to "")
        if (closest.first == 1.0) {
            return (whole + 1).toString()
        }
        return when {
            whole == 0 && closest.second.isNotEmpty() -> closest.second
            whole > 0 && closest.second.isNotEmpty() -> "$whole${closest.second}"
            else -> if (abs(value - whole) < 0.05) whole.toString() else String.format("%.1f", value)
        }
    }

    fun formatTimerDuration(totalSeconds: Int): String {
        val hrs = totalSeconds / 3600
        val mins = (totalSeconds % 3600) / 60
        val secs = totalSeconds % 60
        return if (hrs > 0) {
            String.format("%d:%02d:%02d", hrs, mins, secs)
        } else {
            String.format("%02d:%02d", mins, secs)
        }
    }

    fun detectTimerSeconds(text: String): Int? {
        val hourRegex = Regex("""(\d+)\s*(?:hours?|hrs?|hr)\b""", RegexOption.IGNORE_CASE)
        val minRegex = Regex("""(\d+)(?:\s*[-–to]+\s*\d+)?\s*(?:minutes?|mins?|min)\b""", RegexOption.IGNORE_CASE)
        val secRegex = Regex("""(\d+)\s*(?:seconds?|secs?|sec)\b""", RegexOption.IGNORE_CASE)

        var total = 0
        hourRegex.find(text)?.groupValues?.getOrNull(1)?.toIntOrNull()?.let { total += it * 3600 }
        minRegex.find(text)?.groupValues?.getOrNull(1)?.toIntOrNull()?.let { total += it * 60 }
        secRegex.find(text)?.groupValues?.getOrNull(1)?.toIntOrNull()?.let { total += it }
        return if (total > 0) total else null
    }

    fun classifyAisle(ingredientName: String): AisleCategory {
        val lower = ingredientName.lowercase()
        return when {
            listOf("garlic", "onion", "shallot", "lemon", "lime", "sage", "thyme", "parsley", "cilantro",
                "basil", "scallion", "spinach", "tomato", "potato", "carrot", "pepper", "avocado",
                "apple", "ginger", "herb", "mushroom", "lettuce", "broccoli").any { it in lower } ->
                AisleCategory.PRODUCE
            listOf("chicken", "beef", "pork", "salmon", "shrimp", "steak", "bacon", "sausage",
                "turkey", "fish", "lamb").any { it in lower } ->
                AisleCategory.MEAT_SEAFOOD
            listOf("butter", "milk", "cream", "cheese", "parmigiano", "parmesan", "egg", "yogurt",
                "mozzarella", "cheddar", "sour cream").any { it in lower } ->
                AisleCategory.DAIRY_EGGS
            listOf("bread", "sourdough", "brioche", "baguette", "roll", "tortilla", "pita").any { it in lower } ->
                AisleCategory.BAKERY
            listOf("salt", "pepper", "olive oil", "oil", "vinegar", "paprika", "cumin", "cinnamon",
                "chili", "oregano", "vanilla", "soy sauce", "miso", "sesame").any { it in lower } ->
                AisleCategory.SPICES_OILS
            listOf("frozen", "ice cream", "peas").any { it in lower } ->
                AisleCategory.FROZEN
            listOf("flour", "sugar", "gnocchi", "pasta", "rice", "ramen", "noodle", "broth", "stock",
                "chocolate", "baking soda", "baking powder", "bean", "lentil", "oat", "tahini", "honey").any { it in lower } ->
                AisleCategory.PANTRY_DRY
            else -> AisleCategory.OTHER
        }
    }

    fun parseIngredientLine(rawLine: String): ParsedIngredient {
        val trimmed = rawLine.trim()
        val match = Regex("""^(\d+(?:\.\d+)?(?:\s*/\s*\d+)?)\s+([a-zA-Z]+)?\s*(.+)$""").find(trimmed)
        if (match == null) {
            return ParsedIngredient(quantity = 1.0, unit = "", name = trimmed, prepNote = "")
        }
        val qtyStr = match.groupValues[1].trim()
        val qty = if ("/" in qtyStr) {
            val parts = qtyStr.split("/").mapNotNull { it.trim().toDoubleOrNull() }
            if (parts.size == 2 && parts[1] != 0.0) parts[0] / parts[1] else 1.0
        } else {
            qtyStr.toDoubleOrNull() ?: 1.0
        }
        val knownUnits = setOf(
            "cup", "cups", "tbsp", "tablespoon", "tablespoons", "tsp", "teaspoon", "teaspoons",
            "oz", "ounce", "ounces", "lb", "lbs", "pound", "pounds", "g", "kg", "ml", "l",
            "clove", "cloves", "sprig", "sprigs", "leaf", "leaves", "large", "medium", "small",
            "whole", "stalk", "stalks", "bunch", "portions", "can", "cans"
        )
        val possibleUnit = match.groupValues[2].trim()
        val remainder = match.groupValues[3].trim()
        val (unit, fullName) = if (possibleUnit.lowercase() in knownUnits) {
            possibleUnit to remainder
        } else {
            "" to "$possibleUnit $remainder".trim()
        }
        val nameParts = fullName.split(",", limit = 2)
        return ParsedIngredient(
            quantity = qty,
            unit = unit,
            name = nameParts[0].trim(),
            prepNote = nameParts.getOrNull(1)?.trim() ?: ""
        )
    }

    data class ParsedIngredient(
        val quantity: Double,
        val unit: String,
        val name: String,
        val prepNote: String
    )
}
