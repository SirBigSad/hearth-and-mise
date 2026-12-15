package com.hearthandmise.app.data.model

enum class AisleCategory(val displayName: String, val sortOrder: Int) {
    PRODUCE("Produce", 1),
    MEAT_SEAFOOD("Meat & Seafood", 2),
    DAIRY_EGGS("Dairy & Eggs", 3),
    BAKERY("Bakery", 4),
    PANTRY_DRY("Pantry & Dry Goods", 5),
    SPICES_OILS("Spices & Oils", 6),
    FROZEN("Frozen", 7),
    OTHER("Other", 8);

    companion object {
        fun fromName(name: String): AisleCategory =
            entries.firstOrNull { it.name == name } ?: OTHER
    }
}
