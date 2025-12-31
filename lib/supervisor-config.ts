import { updateSupervisorConfig } from "./auth"

export function toggleEvaluatorSelection(currentSelections: string[], evaluatorName: string): string[] {
  if (currentSelections.includes(evaluatorName)) {
    return currentSelections.filter((name) => name !== evaluatorName)
  } else {
    return [...currentSelections, evaluatorName]
  }
}

export function handleSaveSupervisorConfig(supervisorLogin: string, selectedEvaluators: string[]): boolean {
  try {
    updateSupervisorConfig(supervisorLogin, selectedEvaluators)
    return true
  } catch (error) {
    console.error("[v0] Error saving supervisor config:", error)
    return false
  }
}
