// Script para ingestar texto de prueba en Supabase.
// Ejecutar con: npm run seed

// IMPORTANTE: dotenv.config() debe correr ANTES de que supabase.ts se evalúe.
// Los `import` estáticos se "hoistan" (se ejecutan primero sin importar el orden
// en que están escritos), por eso usamos import() dinámico después de cargar el env.
import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

// Texto con contenido a consultar.
// Desde el chat se podrá preguntar sobre este tema.
const textoDeEjemplo = `
RAG (Retrieval-Augmented Generation) es una técnica de IA que combina búsqueda semántica
con generación de texto para reducir alucinaciones en los modelos de lenguaje.

El pipeline de RAG tiene 4 pasos:
1. Chunking: dividir documentos en trozos pequeños de texto.
2. Embedding: convertir cada chunk en un vector numérico usando un modelo de embeddings.
3. Vector search: cuando el usuario hace una pregunta, se embeddea y se buscan los chunks
   más similares en la base de datos vectorial.
4. Generation: se le pasan los chunks encontrados como contexto al LLM para que genere
   una respuesta precisa basada en esa información.

Los embeddings son representaciones numéricas del significado semántico del texto.
Dos oraciones con significado similar tendrán vectores cercanos en el espacio vectorial,
aunque usen palabras completamente diferentes.

Supabase con pgvector es una buena opción para almacenar embeddings en proyectos pequeños
porque combina base de datos SQL con búsqueda vectorial en un solo servicio en la nube.

Ollama es una herramienta para correr modelos de lenguaje localmente sin costo.
Permite usar modelos como llama3.2 para generación y nomic-embed-text para embeddings.

Vercel AI SDK simplifica la integración de LLMs en aplicaciones Next.js.
El hook useChat maneja automáticamente el estado del chat, el envío de mensajes,
y el streaming de respuestas desde el servidor al cliente.
`

async function main() {
  // import() dinámico: se ejecuta en este punto del código, después de dotenv.config()
  // así supabase.ts ya ve las variables de entorno cuando se evalúa
  const { ingestText } = await import('../lib/ingest')

  await ingestText(textoDeEjemplo, { source: 'seed', topic: 'rag-conceptos' })

  console.log('\nListo. Ve al chat en http://localhost:3000 y pregunta, por ejemplo:')
  console.log('  "¿Qué es RAG y cuáles son sus pasos?"')
  console.log('  "¿Para qué sirven los embeddings?"')
  console.log('  "¿Qué es Ollama?"')
}

main().catch((err: Error) => {
  console.error('Error:', err.message)
  process.exit(1)
})
