"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { migrateLocalStorageToSupabase } from "@/scripts/migrate-localstorage-to-supabase"

export default function MigratePage() {
  const [migrating, setMigrating] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleMigrate = async () => {
    setMigrating(true)
    setError(null)

    try {
      await migrateLocalStorageToSupabase()
      setCompleted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue")
    } finally {
      setMigrating(false)
    }
  }

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <Card className="p-8">
        <h1 className="text-3xl font-bold mb-4">Migration vers Supabase</h1>

        <div className="space-y-4 mb-6">
          <p>Cette page permet de migrer vos données actuelles du localStorage vers la base de données Supabase.</p>

          <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
            <p className="font-semibold">⚠️ Important :</p>
            <ul className="list-disc ml-6 mt-2 space-y-1">
              <li>
                Cette migration doit être effectuée <strong>une seule fois</strong>
              </li>
              <li>Vos données localStorage seront copiées vers Supabase</li>
              <li>Les données localStorage ne seront pas supprimées automatiquement</li>
              <li>Après migration, l'application utilisera Supabase</li>
            </ul>
          </div>

          {completed && (
            <div className="bg-green-50 border border-green-200 rounded p-4">
              <p className="font-semibold text-green-800">✅ Migration terminée !</p>
              <p className="mt-2">Vos données ont été transférées vers Supabase.</p>
              <p className="mt-2">Vous pouvez maintenant retourner à l'application.</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded p-4">
              <p className="font-semibold text-red-800">❌ Erreur</p>
              <p className="mt-2">{error}</p>
            </div>
          )}
        </div>

        <Button onClick={handleMigrate} disabled={migrating || completed} size="lg" className="w-full">
          {migrating ? "Migration en cours..." : completed ? "Migration terminée" : "Lancer la migration"}
        </Button>

        {completed && (
          <Button onClick={() => (window.location.href = "/")} variant="outline" size="lg" className="w-full mt-4">
            Retour à l'application
          </Button>
        )}
      </Card>
    </div>
  )
}
