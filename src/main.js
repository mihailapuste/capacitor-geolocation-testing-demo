import { createApp } from 'vue'
import App from './App.vue'
import { Capacitor } from '@capacitor/core'
import { SplashScreen } from '@capacitor/splash-screen'

const app = createApp(App)

// Initialize the app
app.mount('#app')

// Initialize Capacitor plugins
const initializeApp = async () => {
  if (Capacitor.isNativePlatform()) {
    // Hide splash screen after a short delay to ensure app is ready
    setTimeout(async () => {
      await SplashScreen.hide()
    }, 1000)
  }
}

initializeApp()
