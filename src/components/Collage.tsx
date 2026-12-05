import { useEffect, useState } from 'react'
import { sampleUrl } from '@/data/images'
import type { ImageAsset } from '@/data/types'
import { useApp } from '@/state/AppState'

export function layoutFor(count: number) {
  if (count >= 5) return 'l-five'
  if (count === 4) return 'l-quad'
  if (count === 3) return 'l-left'
  if (count === 2) return 'l-top'
  return 'l-one'
}

export function orderedForCover(images: ImageAsset[]) {
  return [...images].sort((a, b) => Number(b.isCover) - Number(a.isCover) || a.order - b.order)
}

export function useAssetUrls(images: ImageAsset[], full = false) {
  const { repo } = useApp()
  const [urls, setUrls] = useState<string[]>([])
  const key = images.map((image) => `${image.id}:${image.samplePath ?? ''}:${image.blobId ?? ''}`).join('|')
  useEffect(() => {
    let cancel = false
    void Promise.all(
      images.map(async (image) => {
        if (image.samplePath) return sampleUrl(image.samplePath)
        if (!image.blobId) return ''
        return full ? repo.fullUrl(image.blobId) : repo.thumbUrl(image.blobId)
      }),
    ).then((list) => {
      if (!cancel) setUrls(list.filter(Boolean))
    })
    return () => {
      cancel = true
    }
    // key bildet die Bildliste ab, damit nicht bei jedem Render neu geladen wird.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full, key, repo])
  return urls
}

export function Collage({ images }: { images: ImageAsset[] }) {
  const urls = useAssetUrls(orderedForCover(images).slice(0, 5))
  if (urls.length === 0) return null
  return (
    <div className={`collage ${layoutFor(urls.length)}`}>
      {urls.map((url, index) => (
        <img key={`${url}-${index}`} src={url} alt="" />
      ))}
    </div>
  )
}
