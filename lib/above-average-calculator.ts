import type { PlayerEvaluation, AboveAverageConfig } from "./types"

export function calculateAboveAverage(
  evaluation: PlayerEvaluation,
  allEvaluations: PlayerEvaluation[],
  config: AboveAverageConfig,
): boolean {
  if (!config || !config.modes) return false
  if (!config.enabled) return false

  const currentRating = evaluation.globalRating
  if (currentRating === undefined || currentRating === null) return false

  const results: boolean[] = []

  if (config.modes.global) {
    results.push(isAboveGlobalAverage(currentRating, allEvaluations))
  }

  if (config.modes.category) {
    results.push(isAboveCategoryAverage(currentRating, evaluation.category, allEvaluations))
  }

  if (config.modes.position) {
    results.push(isAbovePositionAverage(currentRating, evaluation.position, allEvaluations))
  }

  if (config.modes.ownAverage) {
    results.push(isAboveOwnAverage(evaluation))
  }

  // Si aucun mode n'est activé, retourner false
  if (results.length === 0) return false

  // Tous les modes activés doivent être satisfaits (ET logique)
  return results.every((result) => result === true)
}

function isAboveGlobalAverage(rating: number, allEvaluations: PlayerEvaluation[]): boolean {
  const validRatings = allEvaluations
    .filter((e) => e.globalRating !== undefined && e.globalRating !== null)
    .map((e) => e.globalRating as number)

  if (validRatings.length === 0) return false
  const average = validRatings.reduce((a, b) => a + b, 0) / validRatings.length
  return rating > average
}

function isAboveCategoryAverage(rating: number, category: string, allEvaluations: PlayerEvaluation[]): boolean {
  const categoryEvaluations = allEvaluations.filter((e) => e.category === category)
  const validRatings = categoryEvaluations
    .filter((e) => e.globalRating !== undefined && e.globalRating !== null)
    .map((e) => e.globalRating as number)

  if (validRatings.length === 0) return false
  const average = validRatings.reduce((a, b) => a + b, 0) / validRatings.length
  return rating > average
}

function isAbovePositionAverage(
  rating: number,
  position: string | undefined,
  allEvaluations: PlayerEvaluation[],
): boolean {
  if (!position) return false

  const positionEvaluations = allEvaluations.filter((e) => e.position === position)
  const validRatings = positionEvaluations
    .filter((e) => e.globalRating !== undefined && e.globalRating !== null)
    .map((e) => e.globalRating as number)

  if (validRatings.length === 0) return false
  const average = validRatings.reduce((a, b) => a + b, 0) / validRatings.length
  return rating > average
}

function isAboveOwnAverage(evaluation: PlayerEvaluation): boolean {
  // Moyenne des 5 catégories principales
  const ratings = [
    evaluation.evalJeu,
    evaluation.evalManipulation,
    evaluation.evalDuel,
    evaluation.evalDefense,
    evaluation.evalEtatEsprit,
  ].filter((r) => r !== undefined && r !== null) as number[]

  if (ratings.length === 0) return false
  const average = ratings.reduce((a, b) => a + b, 0) / ratings.length

  const globalRating = evaluation.globalRating
  if (globalRating === undefined || globalRating === null) return false

  return globalRating > average
}
