package com.prohori.app

import android.app.Application
import dagger.hilt.android.HiltAndroidApp

@HiltAndroidApp
class ProhoriApp : Application() {
    override fun onCreate() {
        super.onCreate()
        // Initialize logging, crash reporting, etc., in future phases
    }
}
