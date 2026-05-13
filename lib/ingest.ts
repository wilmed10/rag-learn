import { embed } from './embed'
import { supabase } from './supabase'

// Divide el texto en trozos pequeños para que el LLM pueda procesarlos.
// chunkSize = tamaño máximo de cada trozo en caracteres.
// overlap = cuántos caracteres se repiten entre chunks para no perder contexto
//           en los bordes (ej: una oración que queda partida entre dos chunks).
function chunkText(text: string, chunkSize = 500, overlap = 50): string[] {
  const chunks: string[] = []
  let start = 0

  while (start < text.length) {
    chunks.push(text.slice(start, start + chunkSize))
    start += chunkSize - overlap // avanzamos menos que chunkSize para crear el overlap
  }

  return chunks
}

// metadata es info adicional que guardas junto al chunk (de dónde viene, tema, etc.)
// Útil para filtrar búsquedas después o para mostrar la fuente en la respuesta.
export async function ingestText(
  text: string,
  metadata: Record<string, unknown> = {}
) {
  const chunks = chunkText(text)
  console.log(`Dividido en ${chunks.length} chunks. Procesando...`)

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i]

    // cada chunk se convierte en vector y se guarda en Supabase junto al texto original
    // guardamos el texto porque después necesitamos devolverlo al LLM como contexto
    const embedding = await embed(chunk)

    const { error } = await supabase.from('documents').insert({
      content: chunk,
      embedding,   // el vector de 768 números
      metadata,    // info adicional (fuente, fecha, etc.)
    })

    if (error) throw new Error(`Error al guardar chunk ${i}: ${error.message}`)
    console.log(`  ✓ Chunk ${i + 1}/${chunks.length}`)
  }

  console.log('Ingest completado.')
}
