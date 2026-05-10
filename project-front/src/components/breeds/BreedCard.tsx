import { useState } from 'react'
import type { NormalizedBreedItem } from '../../types/breeds'

type BreedCardProps = {
  breed: NormalizedBreedItem
  onOpen: (breed: NormalizedBreedItem) => void
}

export function BreedCard({ breed, onOpen }: BreedCardProps) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <article className="breed-card">
      <button onClick={() => onOpen(breed)} type="button">
        {breed.imageUrl && !imageFailed ? (
          <img
            alt={breed.displayName}
            loading="lazy"
            onError={() => setImageFailed(true)}
            src={breed.imageUrl}
          />
        ) : (
          <span className="image-placeholder">No image</span>
        )}
        <span>
          <strong>{breed.displayName}</strong>
          <small>{breed.kind === 'dog' ? '강아지' : '고양이'}</small>
        </span>
      </button>
    </article>
  )
}
