package com.prohori.app.core.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.prohori.app.feature.home.HomeScreen
import com.prohori.app.feature.auth.LoginScreen

sealed class Screen(val route: String) {
    object Login : Screen("login")
    object Register : Screen("register")
    object Home : Screen("home")
    object Emergency : Screen("emergency")
    object Alerts : Screen("alerts")
    object Report : Screen("report")
    object SosPlaceholder : Screen("sos_placeholder")
}

@Composable
fun ProhoriNavHost(
    navController: NavHostController = rememberNavController()
) {
    NavHost(navController = navController, startDestination = Screen.Login.route) {
        composable(Screen.Login.route) {
            LoginScreen(
                onNavigateToHome = {
                    navController.navigate(Screen.Home.route) {
                        popUpTo(Screen.Login.route) { inclusive = true }
                    }
                },
                onNavigateToRegister = {
                    navController.navigate(Screen.Register.route)
                }
            )
        }
        composable(Screen.Register.route) {
            com.prohori.app.feature.auth.RegisterScreen(
                onNavigateToLogin = { navController.popBackStack() },
                onRegisterSuccess = {
                    navController.navigate(Screen.Home.route) {
                        popUpTo(Screen.Login.route) { inclusive = true }
                    }
                }
            )
        }
        composable(Screen.Home.route) {
            HomeScreen(
                onSosClick = { navController.navigate(Screen.Emergency.route) },
                onNavigateToEmergency = { navController.navigate(Screen.Emergency.route) },
                onNavigateToAlerts = { navController.navigate(Screen.Alerts.route) },
                onNavigateToReport = { navController.navigate(Screen.Report.route) }
            )
        }
        composable(Screen.Emergency.route) {
            com.prohori.app.feature.emergency.EmergencyCenterScreen(
                onBackClick = { navController.popBackStack() },
                onCallClick = { /* Handle intent call */ }
            )
        }
        composable(Screen.Alerts.route) {
            com.prohori.app.feature.alerts.AlertsScreen(
                onBackClick = { navController.popBackStack() }
            )
        }
        composable(Screen.Report.route) {
            com.prohori.app.feature.report.IncidentReportingScreen(
                onBackClick = { navController.popBackStack() },
                onSubmitSuccess = { navController.popBackStack() }
            )
        }
        composable(Screen.SosPlaceholder.route) {
            com.prohori.app.feature.sos.SosWorkflowScreen(
                onBackClick = { navController.popBackStack() },
                onCallEmergency = { /* Handle dial intent */ }
            )
        }
    }
}
