export function convertGoogleDriveUrl(url: string): string {
  // Détecte et convertit les liens Google Drive en URLs directes
  const driveRegex = /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/
  const match = url.match(driveRegex)

  if (match && match[1]) {
    const fileId = match[1]
    return `https://drive.google.com/uc?export=view&id=${fileId}`
  }

  // Si ce n'est pas un lien Google Drive, retourne l'URL telle quelle
  return url
}

export function validatePhotoUrl(url: string): { valid: boolean; convertedUrl?: string; error?: string } {
  if (!url || url.trim() === "") {
    return { valid: false, error: "URL vide" }
  }

  try {
    new URL(url)
    const convertedUrl = convertGoogleDriveUrl(url)
    return { valid: true, convertedUrl }
  } catch {
    return { valid: false, error: "URL invalide" }
  }
}
