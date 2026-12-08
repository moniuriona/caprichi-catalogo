import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

const BUCKET = import.meta.env.VITE_STORAGE_BUCKET || 'product-photos'

// Devuelve URL pública de la imagen o null (fallback limpio en la UI).
export function imageUrl(path) {
  if (!path) return null
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
