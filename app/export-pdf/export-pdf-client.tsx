"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import type { PlayerEvaluation } from "@/lib/types"
import EvaluationDisplayForPDF from "@/components/evaluation-display-pdf"

export default function ExportPDFClient() {
  const searchParams = useSearchParams()
  const category = searchParams.get("category")
  const [evaluations, setEvaluations] = useState<PlayerEvaluation[]>([])

  useEffect(() => {
    const stored = localStorage.getItem("rct_evaluations")
    if (stored) {
      const allEvaluations = JSON.parse(stored) as PlayerEvaluation[]
      const filtered =
        category && category !== "all" ? allEvaluations.filter((e) => e.category === category) : allEvaluations
      setEvaluations(filtered)
    }
  }, [category])

  return (
    <div className="export-pdf-container">
      <style jsx global>{`
        @page {
          size: A4;
          margin: 5mm;
        }
        
        body {
          margin: 0;
          padding: 0;
        }
        
        .export-pdf-container {
          width: 100%;
          background: white;
        }
        
        .pdf-page-container {
          width: 210mm;
          min-height: 297mm;
          max-height: 297mm;
          margin: 0 auto 10mm;
          padding: 8mm;
          background: white;
          box-sizing: border-box;
          page-break-after: always;
          overflow: hidden;
        }
        
        .pdf-page-container:last-child {
          page-break-after: auto;
        }
        
        /* Ligne 1: Nom + Evaluateur + Date + Eva Globale */
        .pdf-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6mm;
          padding-bottom: 3mm;
          border-bottom: 2px solid #333;
        }
        
        .pdf-header-left {
          display: flex;
          gap: 15mm;
          flex: 1;
        }
        
        .pdf-header-item strong {
          font-size: 10pt;
          font-weight: bold;
        }
        
        .pdf-header-item span {
          font-size: 10pt;
        }
        
        .pdf-global-rating {
          display: flex;
          align-items: center;
          gap: 3mm;
        }
        
        .pdf-global-rating img {
          width: 25mm;
          height: auto;
        }
        
        /* Ligne 2: Cible + Photo + Super Pouvoir + Moyenne */
        .pdf-top-row {
          display: grid;
          grid-template-columns: 1fr auto 2fr;
          gap: 5mm;
          margin-bottom: 6mm;
          align-items: start;
        }
        
        .pdf-radar-container {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        
        .pdf-radar-container h3 {
          font-size: 11pt;
          font-weight: bold;
          margin: 0 0 2mm 0;
          text-align: center;
        }
        
        .pdf-photo-container {
          width: 30mm;
          height: 40mm;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        
        .pdf-photo-container img {
          max-width: 100%;
          max-height: 100%;
          object-fit: cover;
        }
        
        .pdf-summary {
          display: flex;
          flex-direction: column;
          gap: 3mm;
        }
        
        .pdf-summary-item {
          padding: 2mm;
          background: #f5f5f5;
          border-radius: 2mm;
        }
        
        .pdf-summary-item strong {
          font-size: 10pt;
          display: block;
          margin-bottom: 1mm;
        }
        
        .pdf-summary-item p {
          font-size: 9pt;
          margin: 0;
          min-height: 15mm;
        }
        
        .pdf-summary-moyenne {
          font-size: 11pt;
          font-weight: bold;
          text-align: center;
          padding: 2mm;
          background: #e3f2fd;
          border-radius: 2mm;
        }
        
        /* Lignes 3-5: Grille 2x3 des compétences */
        .pdf-competences-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4mm;
        }
        
        .pdf-competence-section {
          border-radius: 2mm;
          padding: 3mm;
          background: white;
        }
        
        .pdf-competence-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2mm;
          padding-bottom: 2mm;
          border-bottom: 1px solid #ddd;
        }
        
        .pdf-competence-header h3 {
          font-size: 10pt;
          font-weight: bold;
          margin: 0;
        }
        
        .pdf-competence-logo {
          width: 12mm;
          height: auto;
        }
        
        .pdf-subskills {
          margin-bottom: 2mm;
        }
        
        .pdf-subskill-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1mm 0;
          font-size: 8pt;
          border-bottom: 1px dotted #eee;
        }
        
        .pdf-subskill-item:last-child {
          border-bottom: none;
        }
        
        .pdf-subskill-name {
          flex: 1;
        }
        
        .pdf-subskill-rating {
          font-weight: bold;
          color: #2196F3;
          min-width: 8mm;
          text-align: right;
        }
        
        .pdf-observation {
          margin-top: 2mm;
          padding: 2mm;
          background: #f9f9f9;
          border-radius: 1mm;
          min-height: 12mm;
        }
        
        .pdf-observation strong {
          font-size: 8pt;
          display: block;
          margin-bottom: 1mm;
        }
        
        .pdf-observation-text {
          font-size: 7pt;
          color: #666;
          min-height: 8mm;
        }
        
        .screen-only {
          display: none !important;
        }
        
        @media print {
          .export-pdf-container {
            width: 100%;
          }
          
          .pdf-page-container {
            margin: 0;
            box-shadow: none;
          }
          
          .pdf-competence-section,
          .pdf-photo-container {
            border: none !important;
          }
        }
      `}</style>

      <div className="p-4 bg-gray-100 print:hidden">
        <h1 className="text-2xl font-bold mb-4">Export PDF - {category === "all" ? "Toutes catégories" : category}</h1>
        <p className="mb-4">Utilisez Ctrl+P (ou Cmd+P sur Mac) pour imprimer ou sauvegarder en PDF</p>
        <button onClick={() => window.print()} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Imprimer / Sauvegarder en PDF
        </button>
      </div>

      {evaluations.map((evaluation) => (
        <EvaluationDisplayForPDF key={evaluation.id} evaluation={evaluation} />
      ))}

      {evaluations.length === 0 && (
        <div className="text-center py-8">
          <p>Aucune évaluation à afficher</p>
        </div>
      )}
    </div>
  )
}
