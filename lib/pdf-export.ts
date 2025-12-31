import type { PlayerEvaluation } from "@/lib/types"
import React from "react"
import { createRoot } from "react-dom/client"
import { EvaluationDisplayForPDF } from "@/components/evaluation-display-pdf"

function preprocessHtmlForPdf(element: HTMLElement): HTMLElement {
  const clone = element.cloneNode(true) as HTMLElement

  // Fonction pour remplacer récursivement les styles
  function replaceColors(el: HTMLElement) {
    // Remplacer les couleurs dans les attributs SVG
    if (
      el.tagName === "circle" ||
      el.tagName === "line" ||
      el.tagName === "path" ||
      el.tagName === "text" ||
      el.tagName === "tspan"
    ) {
      const fill = el.getAttribute("fill")
      const stroke = el.getAttribute("stroke")

      if (fill && fill.includes("var(")) {
        if (fill.includes("--primary")) {
          el.setAttribute("fill", "#242424")
        } else if (fill.includes("--foreground")) {
          el.setAttribute("fill", "#252525")
        }
      }

      if (stroke && stroke.includes("var(")) {
        if (stroke.includes("--primary")) {
          el.setAttribute("stroke", "#242424")
        }
      }
    }

    // Appliquer des styles inline pour tous les éléments
    const computedStyle = window.getComputedStyle(el)
    const backgroundColor = computedStyle.backgroundColor
    const color = computedStyle.color
    const borderColor = computedStyle.borderColor

    // Remplacer les couleurs par des valeurs RGB solides
    if (backgroundColor && backgroundColor !== "rgba(0, 0, 0, 0)") {
      el.style.backgroundColor = backgroundColor
    } else {
      el.style.backgroundColor = "rgb(255, 255, 255)"
    }

    if (color) {
      el.style.color = color
    }

    if (borderColor) {
      el.style.borderColor = borderColor
    }

    // Traiter récursivement tous les enfants
    Array.from(el.children).forEach((child) => {
      if (child instanceof HTMLElement) {
        replaceColors(child)
      }
    })
  }

  replaceColors(clone)

  return clone
}

async function waitForImagesToLoad(container: HTMLElement): Promise<void> {
  const images = container.querySelectorAll("img")
  console.log(`[v0] Found ${images.length} images to load`)

  const imagePromises = Array.from(images).map((img, index) => {
    if (img.complete) {
      console.log(`[v0] Image ${index + 1} already loaded: ${img.src}`)
      return Promise.resolve()
    }
    return new Promise<void>((resolve) => {
      const timeout = setTimeout(() => {
        console.log(`[v0] Image ${index + 1} timeout: ${img.src}`)
        resolve()
      }, 3000) // Réduire timeout à 3 secondes

      img.onload = () => {
        clearTimeout(timeout)
        console.log(`[v0] Image ${index + 1} loaded: ${img.src}`)
        resolve()
      }
      img.onerror = () => {
        clearTimeout(timeout)
        console.log(`[v0] Image ${index + 1} failed to load: ${img.src}`)
        resolve() // Résoudre quand même pour ne pas bloquer
      }
    })
  })

  await Promise.race([
    Promise.all(imagePromises),
    new Promise<void>((resolve) =>
      setTimeout(() => {
        console.log("[v0] Global timeout reached, proceeding with print")
        resolve()
      }, 10000),
    ),
  ])
}

export function exportEvaluationToPDF(elementId: string, filename: string): void {
  const element = document.getElementById(elementId)
  if (!element) {
    console.error(`Element with id "${elementId}" not found`)
    return
  }

  // Ouvrir la boîte de dialogue d'impression native du navigateur
  window.print()
}

export async function exportMultipleEvaluationsToPDF(
  evaluations: PlayerEvaluation[],
  categoryName: string,
): Promise<void> {
  console.log(`[v0] Starting PDF export for ${evaluations.length} evaluations`)

  // Créer un conteneur temporaire pour les évaluations
  const printContainer = document.createElement("div")
  printContainer.id = "pdf-print-container"
  printContainer.className = "pdf-export-view"

  // Créer le contenu pour chaque évaluation
  const root = createRoot(printContainer)
  root.render(
    React.createElement(
      "div",
      { className: "space-y-0" },
      evaluations.map((evaluation, index) =>
        React.createElement(
          "div",
          {
            key: evaluation.id,
            className: "pdf-page-break",
            style: { pageBreakAfter: index < evaluations.length - 1 ? "always" : "auto" },
          },
          React.createElement(EvaluationDisplayForPDF, { evaluation, allEvaluations: evaluations }),
        ),
      ),
    ),
  )

  // Ajouter au DOM temporairement
  document.body.appendChild(printContainer)
  console.log("[v0] Container added to DOM, waiting for render...")

  await new Promise((resolve) => setTimeout(resolve, 2000))

  console.log("[v0] Waiting for images to load...")
  await waitForImagesToLoad(printContainer)
  console.log("[v0] All images loaded (or timeout), launching print dialog")

  // Lancer l'impression
  window.print()

  const cleanup = () => {
    console.log("[v0] Cleaning up PDF export container")
    if (document.body.contains(printContainer)) {
      document.body.removeChild(printContainer)
      root.unmount()
    }
  }

  // Nettoyer après 2 secondes (le dialogue d'impression garde le contenu visible)
  setTimeout(cleanup, 2000)
}
