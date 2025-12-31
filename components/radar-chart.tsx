"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { PlayerEvaluation } from "@/lib/types"
import { useEffect } from "react"

interface RadarChartComponentProps {
  evaluation: PlayerEvaluation
  compact?: boolean
}

export function RadarChartComponent({ evaluation, compact = false }: RadarChartComponentProps) {
  const intelligenceJeu = evaluation.evalJeu || 0
  const manipulation = evaluation.evalManipulation || 0
  const duelOffensif = evaluation.evalDuel || 0
  const defense = evaluation.evalDefense || 0
  const poste = evaluation.evalPoste || 0

  const centerX = 200
  const centerY = 200

  const noteToRadius = (note: number): number => {
    if (note <= 1) return 20
    if (note <= 2) return 60
    if (note <= 3) return 100
    if (note <= 4) return 140
    return 180 // note 5
  }

  const points = [
    { label: ["Intelligence", "de jeu"], value: intelligenceJeu, angle: 0 },
    { label: ["Manip"], value: manipulation, angle: 72 },
    { label: ["Duel", "Offensif"], value: duelOffensif, angle: 144 },
    { label: ["Défense"], value: defense, angle: 216 },
    { label: ["Poste"], value: poste, angle: 288 },
  ]

  const polarToCartesian = (angle: number, radius: number) => {
    const angleInRadians = ((angle - 90) * Math.PI) / 180
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    }
  }

  const dataPoints = points.map((point) => {
    const radius = noteToRadius(point.value)
    const coords = polarToCartesian(point.angle, radius)
    return { ...point, ...coords, radius }
  })

  const pathData = dataPoints.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x},${point.y}`).join(" ") + " Z"

  const redPathPoints = [
    dataPoints[0], // Intelligence de jeu
    dataPoints[1], // Manipulation
    dataPoints[2], // Duel Offensif
    dataPoints[3], // Défense
    dataPoints[4], // Poste
  ]

  const redPathData =
    redPathPoints.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x},${point.y}`).join(" ") + " Z"

  const labels = points.map((point) => {
    let labelAngle = point.angle
    let labelRadius = 220

    if (point.label[0] === "Manip") {
      labelAngle = point.angle - 10
      labelRadius = 180
    } else if (point.label[0] === "Poste") {
      labelAngle = point.angle + 10
      labelRadius = 180
    }

    const coords = polarToCartesian(labelAngle, labelRadius)
    return { ...point, ...coords }
  })

  useEffect(() => {
    const resizeObserverErrorHandler = (e: ErrorEvent) => {
      if (
        e.message === "ResizeObserver loop completed with undelivered notifications." ||
        e.message === "ResizeObserver loop limit exceeded"
      ) {
        e.stopImmediatePropagation()
        e.preventDefault()
      }
    }

    window.addEventListener("error", resizeObserverErrorHandler)

    const originalConsoleError = console.error
    console.error = (...args: any[]) => {
      if (
        typeof args[0] === "string" &&
        (args[0].includes("ResizeObserver") || args[0].includes("loop") || args[0].includes("NaN"))
      ) {
        return
      }
      originalConsoleError.apply(console, args)
    }

    return () => {
      window.removeEventListener("error", resizeObserverErrorHandler)
      console.error = originalConsoleError
    }
  }, [])

  if (compact) {
    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <svg viewBox="0 0 400 400" className="w-full h-full">
          {/* Image de fond avec les zones de couleur */}
          <g transform="translate(200, 200)">
            <circle cx="0" cy="0" r="200" fill="#3b82f6" />
            <circle cx="0" cy="0" r="160" fill="#22c55e" />
            <circle cx="0" cy="0" r="120" fill="#FFFF00" />
            <circle cx="0" cy="0" r="80" fill="#FFFFFF" />
            <circle cx="0" cy="0" r="40" fill="#ef4444" />
          </g>

          {/* Chemin rouge des données */}
          <path d={redPathData} fill="transparent" stroke="#ef4444" strokeWidth={3} />

          {/* Points de données */}
          {dataPoints.map((point, index) => (
            <g key={index}>
              <circle cx={point.x} cy={point.y} r={5} fill="#000000" stroke="#ffffff" strokeWidth={2} />
              <text x={point.x} y={point.y - 12} textAnchor="middle" fill="#000000" fontSize={14} fontWeight="bold">
                {Math.round(point.value)}
              </text>
            </g>
          ))}

          {/* Labels des compétences */}
          {labels.map((label, index) => (
            <text key={index} x={label.x} y={label.y} textAnchor="middle" fill="#000000" fontSize={11} fontWeight="500">
              {label.label.map((line, lineIndex) => (
                <tspan key={lineIndex} x={label.x} dy={lineIndex === 0 ? 0 : 12}>
                  {line}
                </tspan>
              ))}
            </text>
          ))}
        </svg>
      </div>
    )
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-0 pt-2 px-2">
        <CardTitle className="text-sm">Profil de compétences</CardTitle>
        <CardDescription className="text-xs">Graphique radar des 5 catégories d'évaluation</CardDescription>
      </CardHeader>
      <CardContent className="px-0 py-0">
        <div className="relative h-[380px] sm:h-[400px] w-full flex items-center justify-center">
          <svg viewBox="0 0 400 400" className="w-full h-full">
            {/* Image de fond avec les zones de couleur */}
            <g transform="translate(200, 200)">
              <circle cx="0" cy="0" r="200" fill="#3b82f6" />
              <circle cx="0" cy="0" r="160" fill="#22c55e" />
              <circle cx="0" cy="0" r="120" fill="#FFFF00" />
              <circle cx="0" cy="0" r="80" fill="#FFFFFF" />
              <circle cx="0" cy="0" r="40" fill="#ef4444" />
            </g>

            {/* Grille du radar (cercles concentriques) - masquée à l'impression */}
            {[20, 60, 100, 140, 180].map((radius) => (
              <circle
                key={radius}
                cx={centerX}
                cy={centerY}
                r={radius}
                fill="none"
                stroke="rgba(0,0,0,0.1)"
                strokeWidth={1}
                className="screen-only"
              />
            ))}

            {/* Lignes depuis le centre vers chaque axe - masquées à l'impression */}
            {points.map((point, index) => {
              const coords = polarToCartesian(point.angle, 200)
              return (
                <line
                  key={index}
                  x1={centerX}
                  y1={centerY}
                  x2={coords.x}
                  y2={coords.y}
                  stroke="rgba(0,0,0,0.1)"
                  strokeWidth={1}
                  className="screen-only"
                />
              )
            })}

            {/* Chemin rouge des données */}
            <path d={redPathData} fill="transparent" stroke="#ef4444" strokeWidth={3} />

            {/* Points de données */}
            {dataPoints.map((point, index) => (
              <g key={index}>
                <circle cx={point.x} cy={point.y} r={5} fill="#1a1a1a" stroke="white" strokeWidth={2} />
                <text x={point.x} y={point.y - 12} textAnchor="middle" fill="#1a1a1a" fontSize={14} fontWeight="bold">
                  {Math.round(point.value)}
                </text>
              </g>
            ))}

            {/* Labels des compétences */}
            {labels.map((label, index) => (
              <text
                key={index}
                x={label.x}
                y={label.y}
                textAnchor="middle"
                fill="#1a1a1a"
                fontSize={13}
                fontWeight="500"
              >
                {label.label.map((line, lineIndex) => (
                  <tspan key={lineIndex} x={label.x} dy={lineIndex === 0 ? 0 : 14}>
                    {line}
                  </tspan>
                ))}
              </text>
            ))}
          </svg>
        </div>
      </CardContent>
    </Card>
  )
}
