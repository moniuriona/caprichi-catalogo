import { useState } from 'react'
import { X, Minus, Plus, Trash2, Download, MessageCircle, ArrowLeft, ZoomIn } from 'lucide-react'
import { bs } from '../lib/pricing'

const WHATSAPP = '59165332930'
const CITIES = ['Cochabamba', 'Santa Cruz', 'La Paz', 'Tarija', 'Sucre', 'Oruro', 'Potosí', 'Beni', 'Pando']

export default function Cart({ cart, setCart, onClose }) {
  const [step, setStep] = useState('cart')
  const [form, setForm] = useState({ name: '', phone: '', city: '' })
  const [errors, setErrors] = useState({})
  const [zoom, setZoom] = useState(false)

  const total = cart.reduce((a, i) => a + i.unit * i.qty, 0)

  const patch = (key, data) =>
    setCart((c) => c.map((i) => (i.key === key ? { ...i, ...data } : i)))

  const change = (key, delta) =>
    setCart((c) =>
      c.map((i) => {
        if (i.key !== key) return i
        // Validación estricta: el total del producto en carrito nunca supera el stock
        const others = c.filter((x) => x.id === i.id && x.key !== key).reduce((a, x) => a + x.qty, 0)
        const maxQty = i.stock - others
        return { ...i, qty: Math.max(1, Math.min(maxQty, i.qty + delta)) }
      })
    )
  const remove = (key) => setCart((c) => c.filter((i) => i.key !== key))

  const confirm = () => {
    const e = {}
    if (form.name.trim().length < 3) e.name = 'Ingresa tu nombre completo'
    if (!/^[0-9+\s-]{7,15}$/.test(form.phone.trim())) e.phone = 'Ingresa un celular válido'
    if (!form.city) e.city = 'Selecciona tu ciudad'
    const missing = cart.filter((i) => i.requiere_tono && !(i.tone || '').trim())
    if (missing.length) e.tone = `Falta indicar el tono en: ${missing.map((m) => m.name).join(', ')}`
    setErrors(e)
    if (Object.keys(e).length === 0) setStep('qr')
  }

  const sendWhatsApp = () => {
    const lines = cart.map((i, n) => {
      const parts = [`${n + 1}. ${i.name}${i.brand ? ` (${i.brand})` : ''}`]
      if ((i.tone || '').trim()) parts.push(`   Tono: ${i.tone.trim()}`)
      if ((i.note || '').trim()) parts.push(`   Nota: ${i.note.trim()}`)
      parts.push(`   Cantidad: ${i.qty} x ${bs(i.unit)} = ${bs(i.unit * i.qty)}`)
      return parts.join('\n')
    })
    const msg =
      `Hola Caprichi! 💄 Quiero hacer el siguiente pedido:\n\n` +
      `*Datos del cliente*\nNombre: ${form.name.trim()}\nCelular: ${form.phone.trim()}\nCiudad: ${form.city}\n\n` +
      `*Pedido*\n${lines.join('\n\n')}\n\n*Total a pagar: ${bs(total)}*\n\n` +
      `Adjunto mi comprobante de pago. ¡Gracias!`
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  const field =
    'w-full border border-mint-100 rounded-lg px-3 py-2 text-sm bg-mint-50 focus:outline-none focus:border-mint-500 focus:bg-white'
  const small =
    'w-full border border-mint-100 rounded-lg px-2 py-1.5 text-xs bg-mint-50 focus:outline-none focus:border-mint-500 focus:bg-white'

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/40" onClick={onClose}>
      <div className="bg-white w-full max-w-md h-full flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-mint-100">
          {step === 'qr' ? (
            <button onClick={() => setStep('cart')} className="flex items-center gap-1 text-sm"><ArrowLeft size={16} />Volver</button>
          ) : (
            <h2 className="font-serif text-lg text-mint-700">Tu carrito</h2>
          )}
          <button onClick={onClose} aria-label="Cerrar"><X size={22} /></button>
        </div>

        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 && <p className="text-center text-mint-700 py-10">Tu carrito está vacío.</p>}
              {cart.map((i) => {
                const tonos = i.tonos || []
                const options = i.tone && !tonos.includes(i.tone) ? [...tonos, i.tone] : tonos
                return (
                  <div key={i.key} className="bg-white rounded-xl p-3 border border-mint-100 shadow-sm">
                    <div className="flex justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium">{i.name}</p>
                        {i.brand && <p className="text-xs text-gray-500">{i.brand}</p>}
                      </div>
                      <button onClick={() => remove(i.key)} aria-label="Quitar"><Trash2 size={16} className="text-gray-400" /></button>
                    </div>

                    <div className="mt-2 space-y-2">
                      {tonos.length > 0 ? (
                        <select
                          className={small}
                          value={i.tone || ''}
                          onChange={(e) => patch(i.key, { tone: e.target.value })}
                        >
                          <option value="">{i.requiere_tono ? 'Elige un tono (obligatorio)' : 'Elige un tono (opcional)'}</option>
                          {options.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      ) : (
                        i.requiere_tono && (
                          <input
                            className={small}
                            placeholder="Tono (obligatorio)"
                            maxLength={60}
                            value={i.tone || ''}
                            onChange={(e) => patch(i.key, { tone: e.target.value })}
                          />
                        )
                      )}
                      <input
                        className={small}
                        placeholder="Tono / Nota adicional (ej: Tono 02, acabado mate)"
                        maxLength={120}
                        value={i.note || ''}
                        onChange={(e) => patch(i.key, { note: e.target.value })}
                      />
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-mint-100 rounded-full">
                        <button onClick={() => change(i.key, -1)} className="p-1.5" aria-label="Menos"><Minus size={14} /></button>
                        <span className="w-6 text-center text-sm">{i.qty}</span>
                        <button onClick={() => change(i.key, 1)} className="p-1.5" aria-label="Más"><Plus size={14} /></button>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">{bs(i.unit)} c/u</p>
                        <p className="text-sm font-semibold text-mint-700">{bs(i.unit * i.qty)}</p>
                      </div>
                    </div>
                  </div>
                )
              })}

              {cart.length > 0 && (
                <div className="bg-mint-50 rounded-xl p-3 border border-mint-100 space-y-3">
                  <h3 className="text-sm font-medium">Tus datos</h3>
                  <div>
                    <input className={field} placeholder="Nombre completo" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    {errors.name && <p className="text-xs text-red-700 mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <input className={field} placeholder="Celular" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    {errors.phone && <p className="text-xs text-red-700 mt-1">{errors.phone}</p>}
                  </div>
                  <div>
                    <select className={field} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
                      <option value="">Selecciona tu ciudad</option>
                      {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {errors.city && <p className="text-xs text-red-700 mt-1">{errors.city}</p>}
                  </div>
                </div>
              )}
            </div>
            {cart.length > 0 && (
              <div className="p-4 border-t border-mint-100 bg-white">
                {errors.tone && <p className="text-xs text-red-700 mb-2">{errors.tone}</p>}
                <div className="flex justify-between mb-3 font-semibold">
                  <span>Total</span><span className="text-mint-700">{bs(total)}</span>
                </div>
                <button onClick={confirm} className="w-full bg-mint-500 hover:bg-mint-600 text-white py-3 rounded-full text-sm font-medium">
                  Confirmar Pedido y Ver QR de Pago
                </button>
              </div>
            )}
          </>
        )}

        {step === 'qr' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-center">
            <p className="text-sm text-gray-500">Monto exacto a transferir</p>
            <p className="font-serif text-3xl text-mint-700">{bs(total)}</p>
            <button onClick={() => setZoom(true)} className="relative mx-auto block">
              <img src="/qr-caprichi.png" alt="QR de pago Caprichi" className="w-56 h-56 object-contain mx-auto bg-white rounded-xl border border-mint-100 p-2" />
              <span className="absolute bottom-2 right-2 bg-white/90 rounded-full p-1"><ZoomIn size={16} /></span>
            </button>
            <a href="/qr-caprichi.png" download="qr-caprichi.png" className="inline-flex items-center gap-2 text-sm border border-mint-500 text-mint-700 rounded-full px-4 py-2">
              <Download size={16} /> Descargar QR
            </a>
            <p className="text-sm bg-mint-50 border border-mint-100 rounded-xl p-3">
              Realiza el pago con este QR y envíanos tu comprobante por WhatsApp para confirmar tu pedido.
            </p>
            <button onClick={sendWhatsApp} className="w-full bg-[#25D366] text-white py-3 rounded-full text-sm font-medium flex items-center justify-center gap-2">
              <MessageCircle size={18} /> Enviar Pedido por WhatsApp
            </button>
          </div>
        )}
      </div>

      {zoom && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={(e) => { e.stopPropagation(); setZoom(false) }}>
          <img src="/qr-caprichi.png" alt="QR ampliado" className="max-h-full max-w-full bg-white rounded-xl p-3" />
        </div>
      )}
    </div>
  )
}
