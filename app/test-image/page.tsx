export default function TestImagePage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-2xl">
        <h1 className="text-2xl font-bold mb-4 text-center">Image SVG de la cible seule</h1>
        <div className="border-2 border-primary p-4">
          <svg viewBox="0 0 400 400" className="w-full h-full">
            <g transform="translate(200, 200)">
             <circle cx="0" cy="0" r="200" fill="#3b82f6" />
              <circle cx="0" cy="0" r="160" fill="#22c55e" />
              <circle cx="0" cy="0" r="120" fill="#FFFF00" />
              <circle cx="0" cy="0" r="80" fill="#FFFFFF" />
              <circle cx="0" cy="0" r="40" fill="#ef4444" />
            </g>
          </svg>
        </div>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Zones (du centre vers l'extérieur) : Rouge (0-1.5), Blanc (1.5-2.5), Jaune (2.5-3.5), Vert (3.5-4.5), Bleu
          (4.5-5.5)
        </p>
      </div>
    </div>
  )
}
