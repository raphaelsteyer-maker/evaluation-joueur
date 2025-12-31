import { Suspense } from "react"
import ExportPDFClient from "./export-pdf-client"

export default function ExportPDFPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <ExportPDFClient />
    </Suspense>
  )
}
