import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export async function downloadExampleFile(filename: string) {
  try {
    const response = await fetch(`/exemples/${filename}`)
    const blob = await response.blob()
    const csvBlob = new Blob([blob], { type: "text/csv;charset=utf-8;" })
    const url = window.URL.createObjectURL(csvBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error("Erreur lors du téléchargement:", error)
    alert("Erreur lors du téléchargement du fichier")
  }
}

export async function downloadReadmeAsPDF() {
  try {
    const response = await fetch("/exemples/README.md")
    const text = await response.text()

    const printWindow = window.open("", "_blank")
    if (!printWindow) {
      alert("Veuillez autoriser les popups pour exporter en PDF")
      return
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Guide d'importation - RCT Evaluation</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
              line-height: 1.6;
            }
            h1, h2, h3 { color: #333; }
            pre { background: #f5f5f5; padding: 10px; border-radius: 4px; }
            code { background: #f5f5f5; padding: 2px 4px; border-radius: 2px; }
          </style>
        </head>
        <body>
          <pre>${text}</pre>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  } catch (error) {
    console.error("Erreur lors de l'export PDF:", error)
    alert("Erreur lors de l'export en PDF")
  }
}
