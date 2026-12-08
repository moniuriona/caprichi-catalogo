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
    setErrors(e)
    if (Object.keys(e).length === 0) setStep('qr')
  }

  const sendWhatsApp = () => {
    const lines = cart.map(
      (i, n) =>
        `${n + 1}. ${i.name}${i.brand ? ` (${i.brand})` : ''}${i.tone ? ` - Tono: ${i.tone}` : ''}\n   Cantidad: ${i.qty} x ${bs(i.unit)} = ${bs(i.unit * i.qty)}`
    )
    const msg =
      `Hola Caprichi! 💄 Quiero hacer el siguiente pedido:\n\n` +
      `*Datos del cliente*\nNombre: ${form.name.trim()}\nCelular: ${form.phone.trim()}\nCiudad: ${form.city}\n\n` +
      `*Pedido*\n${lines.join('\n')}\n\n*Total a pagar: ${bs(total)}*\n\n` +
      `Adjunto mi comprobante de pago. ¡Gracias!`
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  const field = 'w-full border border-nude-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-nude-400'

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/40" onClick={onClose}>
      <div className="bg-nude-50 w-full max-w-md h-full flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-nude-200">
          {step === 'qr' ? (
            <button onClick={() => setStep('cart')} className="flex items-center gap-1 text-sm"><ArrowLeft size={16} />Volver</button>
          ) : (
            <h2 className="font-serif text-lg">Tu carrito</h2>
          )}
          <button onClick={onClose} aria-label="Cerrar"><X size={22} /></button>
        </div>

        {step === 'cart' && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 && <p className="text-center text-nude-600 py-10">Tu carrito está vacío.</p>}
              {cart.map((i) => (
                <div key={i.key} className="bg-white rounded-xl p-3 border border-nude-100">
                  <div className="flex justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{i.name}</p>
                      {i.brand && <p className="text-xs text-nude-400">{i.brand}</p>}
                      {i.tone && <p className="text-xs text-nude-600">Tono: {i.tone}</p>}
                    </div>
                    <button onClick={() => remove(i.key)} aria-label="Quitar"><Trash2 size={16} className="text-nude-400" /></button>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border border-nude-200 rounded-full">
                      <button onClick={() => change(i.key, -1)} className="p-1.5"><Minus size={14} /></button>
                      <span className="w-6 text-center text-sm">{i.qty}</span>
                      <button onClick={() => change(i.key, 1)} className="p-1.5"><Plus size={14} /></button>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-nude-400">{bs(i.unit)} c/u</p>
                      <p className="text-sm font-semibold">{bs(i.unit * i.qty)}</p>
                    </div>
                  </div>
                </div>
              ))}

              {cart.length > 0 && (
                <div className="bg-white rounded-xl p-3 border border-nude-100 space-y-3">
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
              <div className="p-4 border-t border-nude-200 bg-white">
                <div className="flex justify-between mb-3 font-semibold">
                  <span>Total</span><span>{bs(total)}</span>
                </div>
                <button onClick={confirm} className="w-full bg-nude-600 text-white py-3 rounded-full text-sm font-medium">
                  Confirmar Pedido y Ver QR de Pago
                </button>
              </div>
            )}
          </>
        )}

        {step === 'qr' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-center">
            <p className="text-sm text-nude-600">Monto exacto a transferir</p>
            <p className="font-serif text-3xl text-nude-600">{bs(total)}</p>
            <button onClick={() => setZoom(true)} className="relative mx-auto block">
              <img src="/qr-caprichi.png" alt="QR de pago Caprichi" className="w-56 h-56 object-contain mx-auto bg-white rounded-xl border border-nude-200 p-2" />
              <span className="absolute bottom-2 right-2 bg-white/90 rounded-full p-1"><ZoomIn size={16} /></span>
            </button>
            <a href="/qr-caprichi.png" download="qr-caprichi.png" className="inline-flex items-center gap-2 text-sm border border-nude-400 rounded-full px-4 py-2">
              <Download size={16} /> Descargar QR
            </a>
            <p className="text-sm bg-white border border-nude-100 rounded-xl p-3">
              Realiza el pago con este QR y envíanos tu comprobante por WhatsApp para confirmar tu pedido.
            </p>
            <button onClick={sendWhatsApp} className="w-full bg-green-600 text-white py-3 rounded-full text-sm font-medium flex items-center justify-center gap-2">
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
