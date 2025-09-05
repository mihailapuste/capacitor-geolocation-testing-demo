import { ref } from 'vue'

export function useLogger() {
  const logs = ref([])

  const addLog = (message) => {
    const timestamp = new Date().toLocaleTimeString()
    logs.value.unshift({ timestamp, message })
    console.log(`[${timestamp}] ${message}`)
  }

  const clearLogs = () => {
    logs.value = []
  }

  return {
    logs,
    addLog,
    clearLogs
  }
}
