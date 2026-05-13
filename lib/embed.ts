// Convierte un texto en un vector numérico (embedding) usando Ollama.
// Un embedding es un array de ~768 números que representa el "significado" del texto.
// Textos con significados similares producen vectores cercanos en el espacio vectorial.
export async function embed(text: string): Promise<number[]> {
  const response = await fetch('http://localhost:11434/api/embeddings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'nomic-embed-text', // modelo especializado solo en embeddings (274MB)
      prompt: text,
    }),
  })

  if (!response.ok) {
    throw new Error(
      `Ollama embeddings falló: ${response.status} ${response.statusText}. ¿Está Ollama corriendo? Ejecuta: ollama serve`
    )
  }

  const data = await response.json()
  // data.embedding es el array de 768 números
  return data.embedding
}
