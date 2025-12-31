/**
 * Formate une date au format jj/mm/aaaa de manière sûre
 * @param timestamp - Timestamp de l'évaluation (format: "jj/mm/aaaa hh:mm:ss" ou ISO string)
 * @returns Date formatée "jj/mm/aaaa" ou la chaîne originale si invalide
 */
export function formatDateSafe(timestamp: string | undefined): string {
  if (!timestamp) {
    return "Date inconnue"
  }

  try {
    // Si le timestamp est déjà au format "jj/mm/aaaa hh:mm:ss"
    const parts = timestamp.split(" ")
    if (parts.length >= 1) {
      const datePart = parts[0]
      const dateComponents = datePart.split("/")

      // Vérifier que c'est bien au format jj/mm/aaaa
      if (dateComponents.length === 3) {
        const [day, month, year] = dateComponents
        // Valider les composants
        if (day && month && year && year.length === 4) {
          return datePart // Retourner juste la partie date
        }
      }
    }

    // Sinon, essayer de parser comme une date ISO
    const date = new Date(timestamp)
    if (!isNaN(date.getTime())) {
      const day = String(date.getDate()).padStart(2, "0")
      const month = String(date.getMonth() + 1).padStart(2, "0")
      const year = date.getFullYear()
      return `${day}/${month}/${year}`
    }

    // Si aucune conversion ne fonctionne, retourner le timestamp tel quel
    return timestamp
  } catch (error) {
    console.error("[v0] Erreur lors du formatage de la date:", error)
    return "Date invalide"
  }
}
