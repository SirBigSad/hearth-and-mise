package com.hearthandmise.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.hearthandmise.app.data.local.entity.GroceryItemEntity
import com.hearthandmise.app.data.model.AisleCategory
import com.hearthandmise.app.data.repository.HearthRepository
import com.hearthandmise.app.util.CulinaryMath
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class GroceryListUiState(
    val groupedByAisle: Map<AisleCategory, List<GroceryItemEntity>> = emptyMap(),
    val checkedItems: List<GroceryItemEntity> = emptyList(),
    val totalCount: Int = 0
)

class GroceryListViewModel(
    private val repository: HearthRepository
) : ViewModel() {

    val uiState: StateFlow<GroceryListUiState> = repository.observeGroceryItems()
        .map { items ->
            val unchecked = items.filter { !it.isChecked }
            val checked = items.filter { it.isChecked }
            val grouped = unchecked
                .groupBy { AisleCategory.fromName(it.aisleCategory) }
                .toSortedMap(compareBy { it.sortOrder })
            GroceryListUiState(
                groupedByAisle = grouped,
                checkedItems = checked,
                totalCount = items.size
            )
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), GroceryListUiState())

    fun toggleChecked(itemId: Long) {
        viewModelScope.launch { repository.toggleGroceryChecked(itemId) }
    }

    fun clearChecked() {
        viewModelScope.launch { repository.clearCheckedGroceries() }
    }

    fun deleteItem(itemId: Long) {
        viewModelScope.launch { repository.deleteGroceryItem(itemId) }
    }

    fun quickAddItem(rawLine: String) {
        if (rawLine.isBlank()) return
        val parsed = CulinaryMath.parseIngredientLine(rawLine)
        viewModelScope.launch {
            repository.addManualGroceryItem(
                name = parsed.name,
                quantity = parsed.quantity,
                unit = parsed.unit
            )
        }
    }

    fun buildShareText(): String {
        val state = uiState.value
        val sb = StringBuilder("Hearth & Mise — Grocery List\n\n")
        state.groupedByAisle.forEach { (aisle, items) ->
            sb.append("## ${aisle.displayName}\n")
            items.forEach { item ->
                val qtyStr = CulinaryMath.formatFraction(item.quantity)
                val line = listOf(qtyStr, item.unit, item.name).filter { it.isNotBlank() }.joinToString(" ")
                sb.append("- [ ] $line\n")
            }
            sb.append("\n")
        }
        return sb.toString().trim()
    }
}
