import type { AboveAverageConfig } from "./types"

const STORAGE_KEY = "above_average_config"

export const defaultAboveAverageConfig: AboveAverageConfig = {
  modes: {
    global: true,
    category: false,
    position: false,
    ownAverage: false,
  },
  enabled: true,
}

export function loadAboveAverageConfig(): AboveAverageConfig {
  if (typeof window === "undefined") return defaultAboveAverageConfig

  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return defaultAboveAverageConfig

  try {
    const parsed = JSON.parse(stored)

    // Check if old structure with 'mode' exists instead of 'modes'
    if (parsed.mode && !parsed.modes) {
      const oldMode = parsed.mode as string
      return {
        enabled: parsed.enabled ?? true,
        modes: {
          global: oldMode === "global",
          category: oldMode === "category",
          position: oldMode === "position",
          ownAverage: oldMode === "ownAverage",
        },
      }
    }

    // Ensure modes object exists with all required properties
    if (!parsed.modes) {
      return defaultAboveAverageConfig
    }

    // Validate and fill missing mode properties
    return {
      enabled: parsed.enabled ?? true,
      modes: {
        global: parsed.modes.global ?? false,
        category: parsed.modes.category ?? false,
        position: parsed.modes.position ?? false,
        ownAverage: parsed.modes.ownAverage ?? false,
      },
    }
  } catch {
    return defaultAboveAverageConfig
  }
}

export function saveAboveAverageConfig(config: AboveAverageConfig): void {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
}
