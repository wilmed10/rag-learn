import { createClient } from '@supabase/supabase-js'

// createClient conecta tu app a Supabase.
// NEXT_PUBLIC_ = visible en el browser (solo la URL, nunca la key secreta).
// SUPABASE_SERVICE_ROLE_KEY = solo en server-side, tiene permisos de escritura.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
