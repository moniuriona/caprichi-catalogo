import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search, ShoppingBag, RefreshCw } from 'lucide-react'
import { supabase } from './lib/supabase'
import { getPricing } from './lib/pricing'
import ProductCard from './components/ProductCard'
import Cart from './components/Cart'

const PRODUCT_COLS =
  'id,name,brand,photo_path,price,stock,visible_catalogo,requiere_tono,es_nuevo,es_promo,precio_promo,created_at'
const PROMO_COLS = 'id,name,product_id,type,value,starts_on,ends_on,active'
const TABS = [
  ['todos', 'Todos'],
  ['nuevos', 'Nuevos Ingresos'],
  ['promos', 'Promociones'],
]

export default function App() {
  const [products, setProducts] = useState([])
  const [promos, setPromos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [brand, setBrand] = useState('')
  const [tab, setTab] = useState('todos')
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('caprichi_cart')) || [] } catch { return [] }
  })
  const [cartOpen, setCartOpen] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    const [p, pr] = await Promise.all([
      supabase.from('products').select(PRODUCT_COLS).eq('visible_catalogo', true).gt('stock', 0).order('name'),
      supabase.from('promotions').select(PROMO_COLS).eq('active', true),
    ])
    if (p.error) setError('No pudimos cargar el catálogo. Intenta de nuevo.')
    else setProducts(p.data || [])
    // Filtro de vigencia también en cliente (RLS ya lo aplica en servidor)
    const today = new Date().toISOString().slice(0, 10)
    setPromos(
      (pr.data || []).filter(
        (x) => (!x.starts_on || x.starts_on <= today) && (!x.ends_on || x.ends_on >= today)
      )
    )
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  // Recarga automática al volver a la pestaña
  useEffect(() => {
    const onVis = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [load])

  useEffect(() => {
    localStorage.setItem('caprichi_cart', JSON.stringify(cart))
  }, [cart])

  // Ajusta el carrito si el stock bajó o el producto ya no está disponible
  useEffect(() => {
    if (!products.length) return
    setCart((c) =>
      c
        .map((i) => {
          const p = products.find((x) => x.id === i.id)
          if (!p) return null
          const pricing = getPricing(p, promos)
          return { ...i, stock: p.stock, unit: pricing.final, qty: Math.min(i.qty, p.stock) }
        })
        .filter(Boolean)
    )
  }, [products, promos])

  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean))].sort(),
    [products]
  )

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return products.filter((p) => {
      if (s && !`${p.name} ${p.brand || ''}`.toLowerCase().includes(s)) return false
      if (brand && p.brand !== brand) return false
      if (tab === 'nuevos' && !p.es_nuevo) return false
      if (tab === 'promos' && !getPricing(p, promos).isPromo) return false
      return true
    })
  }, [products, promos, q, brand, tab])

  const inCartQty = (id) => cart.filter((i) => i.id === id).reduce((a, i) => a + i.qty, 0)

  const addToCart = (p, tone, qty, unit) => {
    const key = `${p.id}|${tone.trim().toLowerCase()}`
    setCart((c) => {
      const ex = c.find((i) => i.key === key)
      if (ex) return c.map((i) => (i.key === key ? { ...i, qty: i.qty + qty, unit } : i))
      return [...c, { key, id: p.id, name: p.name, brand: p.brand, tone: tone.trim(), qty, unit, stock: p.stock }]
    })
  }

  const count = cart.reduce((a, i) => a + i.qty, 0)

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 bg-nude-50/95 backdrop-blur border-b border-nude-200">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="font-serif text-2xl tracking-widest text-nude-600">CAPRICHI</h1>
            <button onClick={load} aria-label="Actualizar" className="p-2 rounded-full hover:bg-nude-100">
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
          <div className="mt-3 flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-nude-400" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar por nombre o marca"
                className="w-full pl-9 pr-3 py-2 rounded-full border border-nude-200 bg-white text-sm focus:outline-none focus:border-nude-400"
              />
            </div>
            <select
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="rounded-full border border-nude-200 bg-white text-sm px-3 max-w-[40%]"
            >
              <option value="">Todas las marcas</option>
              {brands.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {TABS.map(([k, label]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm border transition ${
                  tab === k ? 'bg-nude-600 text-white border-nude-600' : 'bg-white border-nude-200 text-nude-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5">
        {error && <p className="text-center text-red-700 text-sm mb-4">{error}</p>}
        {loading && !products.length ? (
          <p className="text-center text-nude-600 py-16">Cargando catálogo…</p>
        ) : filtered.length === 0 ? (
          <p className="text-center text-nude-600 py-16">No hay productos disponibles con estos filtros.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
            {filtered.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                pricing={getPricing(p, promos)}
                available={p.stock - inCartQty(p.id)}
                onAdd={addToCart}
              />
            ))}
          </div>
        )}
      </main>

      <button
        onClick={() => setCartOpen(true)}
        className="fixed bottom-5 right-5 z-30 bg-nude-600 text-white rounded-full p-4 shadow-lg"
        aria-label="Abrir carrito"
      >
        <ShoppingBag size={24} />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 bg-white text-nude-600 border border-nude-600 text-xs font-bold rounded-full min-w-[22px] h-[22px] flex items-center justify-center">
            {count}
          </span>
        )}
      </button>

      {cartOpen && <Cart cart={cart} setCart={setCart} onClose={() => setCartOpen(false)} />}
    </div>
  )
}
