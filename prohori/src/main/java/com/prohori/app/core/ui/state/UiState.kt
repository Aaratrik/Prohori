package com.prohori.app.core.ui.state

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String, val throwable: Throwable? = null) : UiState<Nothing>
    data object Empty : UiState<Nothing>
    data object Offline : UiState<Nothing>
    data object PermissionDenied : UiState<Nothing>
    data object AuthRequired : UiState<Nothing>
    data object ServiceUnavailable : UiState<Nothing>
    data object Cancelled : UiState<Nothing>
}
