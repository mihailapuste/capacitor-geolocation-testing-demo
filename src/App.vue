<template>
  <div id="app">
    <div class="container">
      <h1>Geolocation Demo</h1>
      <p class="subtitle">Testing geolocation request on iOS app start</p>
      
      <div class="status-card">
        <h2>Status</h2>
        <div class="status-item">
          <span class="label">Permission:</span>
          <span class="value" :class="permissionClass">{{ permissionStatus }}</span>
        </div>
        <div class="status-item">
          <span class="label">Location:</span>
          <span class="value">{{ locationStatus }}</span>
        </div>
      </div>

      <div v-if="location" class="location-card">
        <h2>Current Location</h2>
        <div class="location-item">
          <span class="label">Latitude:</span>
          <span class="value">{{ location.latitude }}</span>
        </div>
        <div class="location-item">
          <span class="label">Longitude:</span>
          <span class="value">{{ location.longitude }}</span>
        </div>
        <div class="location-item">
          <span class="label">Accuracy:</span>
          <span class="value">{{ location.accuracy }}m</span>
        </div>
        <div class="location-item">
          <span class="label">Timestamp:</span>
          <span class="value">{{ new Date(location.timestamp).toLocaleString() }}</span>
        </div>
      </div>

      <div v-if="error" class="error-card">
        <h2>Error</h2>
        <p>{{ error }}</p>
      </div>

      <div class="actions">
        <button @click="requestLocation" :disabled="isLoading">
          {{ isLoading ? 'Requesting...' : 'Request Location Again' }}
        </button>
        <button @click="checkPermissions">Check Permissions</button>
      </div>

      <div class="logs">
        <h2>Debug Log</h2>
        <div class="log-container">
          <div v-for="(log, index) in logs" :key="index" class="log-entry">
            <span class="timestamp">{{ log.timestamp }}</span>
            <span class="message">{{ log.message }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';

export default {
  name: 'App',
  data() {
    return {
      permissionStatus: 'Unknown',
      locationStatus: 'Not requested',
      location: null,
      error: null,
      isLoading: false,
      logs: []
    }
  },
  computed: {
    permissionClass() {
      switch (this.permissionStatus.toLowerCase()) {
        case 'granted': return 'success';
        case 'denied': return 'error';
        case 'prompt': return 'warning';
        default: return 'neutral';
      }
    }
  },
  async mounted() {
    this.addLog('App mounted - starting geolocation demo');
    this.addLog(`Platform: ${Capacitor.getPlatform()}`);
    this.addLog(`Native platform: ${Capacitor.isNativePlatform()}`);
    
    // Automatically request location on app start (this is where the iOS bug might occur)
    await this.requestLocation();
  },
  methods: {
    addLog(message) {
      const timestamp = new Date().toLocaleTimeString();
      this.logs.unshift({ timestamp, message });
      console.log(`[${timestamp}] ${message}`);
    },
    
    async checkPermissions() {
      try {
        this.addLog('Checking geolocation permissions...');
        const permissions = await Geolocation.checkPermissions();
        this.permissionStatus = permissions.location;
        this.addLog(`Permission status: ${permissions.location}`);
      } catch (error) {
        this.addLog(`Error checking permissions: ${error.message}`);
        this.error = `Permission check failed: ${error.message}`;
      }
    },
    
    async requestPermissions() {
      try {
        this.addLog('Requesting geolocation permissions...');
        const permissions = await Geolocation.requestPermissions();
        this.permissionStatus = permissions.location;
        this.addLog(`Permission granted: ${permissions.location}`);
        return permissions.location === 'granted';
      } catch (error) {
        this.addLog(`Error requesting permissions: ${error.message}`);
        this.error = `Permission request failed: ${error.message}`;
        return false;
      }
    },
    
    async requestLocation() {
      if (this.isLoading) return;
      
      this.isLoading = true;
      this.error = null;
      this.locationStatus = 'Requesting...';
      
      try {
        this.addLog('Starting location request...');
        
        // Check current permissions first
        await this.checkPermissions();
        
        // Request permissions if not granted
        if (this.permissionStatus !== 'granted') {
          this.addLog('Permissions not granted, requesting...');
          const granted = await this.requestPermissions();
          if (!granted) {
            this.locationStatus = 'Permission denied';
            this.addLog('Location request aborted - permission denied');
            return;
          }
        }
        
        this.addLog('Getting current position...');
        const coordinates = await Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 10000
        });
        
        this.location = {
          latitude: coordinates.coords.latitude,
          longitude: coordinates.coords.longitude,
          accuracy: coordinates.coords.accuracy,
          timestamp: coordinates.timestamp
        };
        
        this.locationStatus = 'Success';
        this.addLog(`Location obtained: ${coordinates.coords.latitude}, ${coordinates.coords.longitude}`);
        
      } catch (error) {
        this.error = error.message;
        this.locationStatus = 'Failed';
        this.addLog(`Location request failed: ${error.message}`);
        
        // Log additional error details for debugging
        if (error.code) {
          this.addLog(`Error code: ${error.code}`);
        }
      } finally {
        this.isLoading = false;
      }
    }
  }
}
</script>

<style scoped>
#app {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.container {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

h1 {
  color: #333;
  margin-bottom: 8px;
  text-align: center;
}

.subtitle {
  color: #666;
  text-align: center;
  margin-bottom: 24px;
  font-style: italic;
}

.status-card, .location-card, .error-card, .logs {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
}

.status-item, .location-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.label {
  font-weight: 600;
  color: #555;
}

.value {
  font-family: monospace;
}

.value.success { color: #28a745; }
.value.error { color: #dc3545; }
.value.warning { color: #ffc107; }
.value.neutral { color: #6c757d; }

.error-card {
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  color: #721c24;
}

.actions {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

button {
  flex: 1;
  padding: 12px 16px;
  border: none;
  border-radius: 6px;
  background: #007bff;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

button:hover:not(:disabled) {
  background: #0056b3;
}

button:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.log-container {
  max-height: 200px;
  overflow-y: auto;
  background: white;
  border-radius: 4px;
  padding: 12px;
}

.log-entry {
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  font-family: monospace;
}

.timestamp {
  color: #666;
  margin-right: 8px;
}

.message {
  color: #333;
}

h2 {
  margin-top: 0;
  margin-bottom: 12px;
  color: #333;
  font-size: 16px;
}
</style>
