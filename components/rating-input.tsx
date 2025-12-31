"use client"

import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

interface RatingInputProps {
  label: string
  description?: string
  value?: number
  onChange: (value: number) => void
}

export function RatingInput({ label, description, value, onChange }: RatingInputProps) {
  const getLogoImage = (rating: number) => {
    switch (rating) {
      case 1:
        return "/images/rct-rouge.png"
      case 2:
        return "/images/rct-gris.jpeg" // Updated to use new high-quality jpeg logo
      case 3:
        return "/images/rct-jaune.png"
      case 4:
        return "/images/rct-vert.png"
      case 5:
        return "/images/rct-bleu.png"
      default:
        return "/images/rct-gris.jpeg" // Updated default to use new jpeg logo
    }
  }

  const handleClick = () => {
    const currentValue = value || 0
    const nextValue = currentValue === 5 ? 0 : currentValue + 1
    onChange(nextValue)
  }

  return (
    <div className="space-y-2">
      <div>
        <Label className="text-sm font-medium">{label}</Label>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleClick}
          className="relative w-16 h-16 p-1 hover:scale-105 transition-transform bg-white"
        >
          <img src={getLogoImage(value || 0)} alt={`Note ${value || 0}`} className="w-full h-full object-contain" />
        </Button>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold">{value || 0}</span>
          <span className="text-xs text-muted-foreground">/ 5</span>
        </div>
      </div>
    </div>
  )
}
