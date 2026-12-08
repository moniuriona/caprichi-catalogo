import { useState } from 'react'
import { Minus, Plus, ImageOff, AlertCircle } from 'lucide-react'
import { imageUrl } from '../lib/supabase'
import { bs } from '../lib/pricing'

export default function ProductCard({ product: p, pricing, available, onAdd }) {
  const [tone, setTone] = useState('')
  const [qty, setQty] = useState(1)
  const [warn, setWarn] = useState('')
  const [imgError, setImgError] = useState(false)
  const [added, setAdded] = useState(false)
  const url = imageUrl(p.photo_path)
  const tonos = p.tonos || []

  const max = Math.max(available, 0)
  const q = Math.min(qty, Math.max(max, 1))

  const add = () => {
    if (p.requiere_tono && !tone.trim()) {
      setWarn(tonos.length ? 'Elige un tono antes de agregar.' : 'Escribe el tono que deseas antes de agregar.')
      return
    }
    if (max <= 0) return
    setWarn('')
    onAdd(p, p.requiere_tono ? tone : '', q, pricing.final)
    setQty(1)
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  const inputCls =
    'w-full border border-mint-100 bg-mint-50 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-mint-500 focus:bg-white'

  return (
    <article className="bg-white rounded-2xl overflow-hidden border border-mint-100 shadow-sm flex flex-col">
      <div className="relative aspect-square bg-mint-50 flex items-center justify-center">
        {url && !imgError ? (
          <img src={url} alt={p.name} loading="lazy" onError={() => setImgError(true)} className="w-full h-full object-cover" />
        ) : (
          <ImageOff className="text-mint-500" size={32} />
        )}
        <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
          {pricing.isPromo && (
            <span className="bg-mint-500 text-white text-[11px] font-medium px-2 py-0.5 rounded-full">
              {pricing.label === 'Promo' ? 'Promo' : `Promo · ${pricing.label}`}
            </span>
          )}
          {p.es_nuevo && (
            <span className="bg-mint-100 text-mint-700 text-[11px] font-medium px-2 py-0.5 rounded-full">
              Nuevo Ingreso
            </span>
          )}
        </div>
      </div>

      <div className="p-3 flex flex-col gap-2 flex-1">
        {p.brand && <p className="text-[11px] uppercase tracking-wider text-gray-500">{p.brand}</p>}
        <h2 className="text-sm font-medium leading-snug">{p.name}</h2>
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-mint-700">{bs(pricing.final)}</span>
          {pricing.hasDiscount && <span className="text-xs text-gray-400 line-through">{bs(pricing.price)}</span>}
        </div>
        <p className="text-[11px] text-gray-500">Stock: {p.stock}</p>

        {p.requiere_tono &&
          (tonos.length > 0 ? (
            <select
              value={tone}
              onChange={(e) => { setTone(e.target.value); setWarn('') }}
              className={inputCls}
            >
              <option value="">Elige un tono</option>
              {tonos.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          ) : (
            <input
              value={tone}
              onChange={(e) => { setTone(e.target.value); setWarn('') }}
              placeholder="Escribe el tono que deseas..."
              className={inputCls}
            />
          ))}

        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center border border-mint-100 rounded-full">
            <button onClick={() => setQty(Math.max(1, q - 1))} className="p-1.5" aria-label="Menos"><Minus size={14} /></button>
            <span className="w-6 text-center text-sm">{q}</span>
            <button onClick={() => setQty(Math.min(max, q + 1))} disabled={q >= max} className="p-1.5 disabled:opacity-30" aria-label="Más"><Plus size={14} /></button>
          </div>
        </div>

        {warn && (
          <p className="flex items-start gap-1 text-xs text-red-700"><AlertCircle size={14} className="mt-0.5 shrink-0" />{warn}</p>
        )}
        <button
          onClick={add}
          disabled={max <= 0}
          className="w-full bg-mint-500 hover:bg-mint-600 text-white text-sm font-medium py-2 rounded-full disabled:opacity-40"
        >
          {max <= 0 ? 'Máximo en carrito' : added ? '¡Agregado!' : 'Agregar al carrito'}
        </button>
      </div>
    </article>
  )
}
