import { useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { MAX_IMAGES } from '@/content/catalog'
import { de } from '@/content/de'
import { moveId } from '@/data/order'
import { compressImage } from '@/data/images'
import type { ImageAsset } from '@/data/types'
import { errorText } from '@/lib/errors'
import { useApp } from '@/state/AppState'
import { Collage, useAssetUrls } from '@/components/Collage'
import { CloseIcon } from '@/components/Icons'
import { NavBar, useTitle } from '@/components/ui'

export function Moodboard() {
  const { key } = useParams()
  const { snap, repo, notify } = useApp()
  const category = snap.categories.find((item) => item.key === key)
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  useTitle(category ? `${de.images.title} · ${category.title}` : de.images.title)
  if (!category) return <Navigate to="/mosaik" replace />
  const area = category
  const images = snap.images.filter((image) => image.categoryId === area.id)
  const active = images.find((image) => image.id === open) ?? null

  async function onFiles(list: FileList | null) {
    if (!list?.length) return
    setError(null)
    setBusy(true)
    try {
      for (const file of list) {
        const encoded = await compressImage(file)
        await repo.addImage(area.id, encoded)
      }
    } catch (caught) {
      setError(errorText(caught))
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function reorder(id: string, direction: -1 | 1) {
    const next = moveId(images.map((image) => image.id), id, direction)
    if (!next) return
    await repo.reorder('images', area.id, next)
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <NavBar backTo={`/mosaik/${area.key}`} backLabel={area.title} title={de.images.title} />
      <div className="scroll-area min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-8">
        <p className="text-sm text-mute">{images.length} / {MAX_IMAGES}. {de.images.limit}</p>
        <button className="btn btn-primary btn-block mt-3" type="button" disabled={busy || images.length >= MAX_IMAGES} onClick={() => inputRef.current?.click()}>
          {busy ? de.saving : de.images.add}
        </button>
        <input ref={inputRef} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" multiple onChange={(event) => void onFiles(event.target.files)} />
        {error && <p className="mt-3 text-sm text-[#8a3d32]" role="alert">{error}</p>}
        {images.length === 0 && <p className="mt-4 text-sm text-soft">{de.images.empty}</p>}
        <ul className="mt-4 grid grid-cols-2 gap-3">
          {images.map((image) => (
            <li key={image.id} className="card overflow-hidden">
              <button type="button" className="relative block aspect-square w-full" aria-label={de.images.fullscreen} onClick={() => setOpen(image.id)}>
                <Collage images={[image]} />
                {image.isCover && <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-ink">{de.images.cover}</span>}
              </button>
              <div className="space-y-2 p-2">
                <label className="sr-only" htmlFor={`cap-${image.id}`}>{de.images.caption}</label>
                <input id={`cap-${image.id}`} className="field py-2 text-sm" placeholder={de.images.caption} defaultValue={image.caption} onBlur={(event) => void repo.updateImage(image.id, { caption: event.target.value })} />
                <div className="flex flex-wrap gap-1">
                  {!image.isCover && <button type="button" className="btn btn-ghost min-h-10 px-2 text-xs" onClick={() => void repo.setCover(image.id)}>{de.images.makeCover}</button>}
                  <button type="button" className="btn btn-ghost min-h-10 px-2 text-xs" aria-label={de.editor.moveUp} onClick={() => void reorder(image.id, -1)}>↑</button>
                  <button type="button" className="btn btn-ghost min-h-10 px-2 text-xs" aria-label={de.editor.moveDown} onClick={() => void reorder(image.id, 1)}>↓</button>
                  <button
                    type="button"
                    className="btn btn-quiet min-h-10 px-2 text-xs"
                    onClick={() => {
                      void repo.softDelete('images', image.id)
                      notify(de.images.removed, () => void repo.restore('images', image.id))
                      window.setTimeout(() => void repo.purgeBlobIfUnused(image.blobId), 5200)
                    }}
                  >
                    {de.delete}
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {active && <Lightbox image={active} images={images} onClose={() => setOpen(null)} onPick={setOpen} />}
    </div>
  )
}

function Lightbox({ image, images, onClose, onPick }: { image: ImageAsset; images: ImageAsset[]; onClose: () => void; onPick: (id: string) => void }) {
  const urls = useAssetUrls([image], true)
  const index = images.findIndex((item) => item.id === image.id)
  return (
    <div className="absolute inset-0 z-40 flex flex-col bg-black text-white" role="dialog" aria-modal="true" aria-label={image.caption || de.images.fullscreen}>
      <div className="flex items-center justify-between px-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <button type="button" className="grid h-11 w-11 place-items-center" aria-label={de.close} onClick={onClose}><CloseIcon /></button>
        <p className="text-sm">{index + 1} / {images.length}</p>
        <span className="w-11" />
      </div>
      <div className="grid min-h-0 flex-1 place-items-center p-3">
        {urls[0] && <img src={urls[0]} alt={image.caption || ''} className="max-h-full max-w-full object-contain" />}
      </div>
      {image.caption && <p className="px-4 pb-2 text-center text-sm">{image.caption}</p>}
      <div className="flex justify-between px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button type="button" className="btn btn-quiet text-white" disabled={index <= 0} onClick={() => images[index - 1] && onPick(images[index - 1]!.id)}>{de.back}</button>
        <button type="button" className="btn btn-quiet text-white" disabled={index >= images.length - 1} onClick={() => images[index + 1] && onPick(images[index + 1]!.id)}>{de.next}</button>
      </div>
    </div>
  )
}
