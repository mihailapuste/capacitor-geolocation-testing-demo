import { ref, computed } from 'vue'
import { Geolocation } from '@capacitor/geolocation'

export function useGeolocation(logger) {
  const permissionStatus = ref('Unknown')
  const locationStatus = ref('Not requested')
  const location = ref(null)
  const error = ref(null)
  const isLoading = ref(false)

  const permissionClass = computed(() => {
    switch (permissionStatus.value.toLowerCase()) {
      case 'granted': return 'success'
      case 'denied': return 'error'
      case 'prompt': return 'warning'
      default: return 'neutral'
    }
  })

  const checkPermissions = async () => {
    try {
      logger.addLog('Checking geolocation permissions...')
      const permissions = await Geolocation.checkPermissions()
      permissionStatus.value = permissions.location
      logger.addLog(`Permission status: ${permissions.location}`)
      
      // Show alert with permission status
      alert(`Permission Check Result:\n${permissions.location}`)
    } catch (err) {
      logger.addLog(`Error checking permissions: ${err.message}`)
      error.value = `Permission check failed: ${err.message}`
      
      // Show alert with error
      alert(`Permission Check Error:\n${err.message}`)
    }
  }

  const requestPermissions = async () => {
    try {
      logger.addLog('Requesting geolocation permissions...')
      const permissions = await Geolocation.requestPermissions()
      permissionStatus.value = permissions.location
      logger.addLog(`Permission granted: ${permissions.location}`)
      
      // Show alert with permission request result
      alert(`Permission Request Result:\n${permissions.location}`)
      
      return permissions.location === 'granted'
    } catch (err) {
      logger.addLog(`Error requesting permissions: ${err.message}`)
      error.value = `Permission request failed: ${err.message}`
      
      // Show alert with error
      alert(`Permission Request Error:\n${err.message}`)
      
      return false
    }
  }

  const requestLocation = async () => {
    if (isLoading.value) return

    isLoading.value = true
    error.value = null
    locationStatus.value = 'Requesting...'

    try {
      logger.addLog('Starting location request...')

      // Check current permissions first
      await checkPermissions()

      // Request permissions if not granted
      if (permissionStatus.value !== 'granted') {
        logger.addLog('Permissions not granted, requesting...')
        const granted = await requestPermissions()
        if (!granted) {
          locationStatus.value = 'Permission denied'
          logger.addLog('Location request aborted - permission denied')
          return
        }
      }

      logger.addLog('Getting current position...')
      const coordinates = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000
      })

      location.value = {
        latitude: coordinates.coords.latitude,
        longitude: coordinates.coords.longitude,
        accuracy: coordinates.coords.accuracy,
        timestamp: coordinates.timestamp
      }

      locationStatus.value = 'Success'
      logger.addLog(`Location obtained: ${coordinates.coords.latitude}, ${coordinates.coords.longitude}`)

    } catch (err) {
      error.value = err.message
      locationStatus.value = 'Failed'
      logger.addLog(`Location request failed: ${err.message}`)

      // Log additional error details for debugging
      if (err.code) {
        logger.addLog(`Error code: ${err.code}`)
      }
    } finally {
      isLoading.value = false
    }
  }

  return {
    permissionStatus,
    locationStatus,
    location,
    error,
    isLoading,
    permissionClass,
    checkPermissions,
    requestPermissions,
    requestLocation
  }
}
