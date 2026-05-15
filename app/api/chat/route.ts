import { createOpenAI } from '@ai-sdk/openai'
import { convertToModelMessages, streamText, UIMessage } from 'ai'
import { embed } from '@/lib/embed'
import { supabase } from '@/lib/supabase'

const ollama = createOpenAI({
  baseURL: 'http://localhost:11434/v1',
  apiKey: 'ollama',
})

export async function POST(request: Request) {
  // ai v6: el cuerpo incluye id + messages como UIMessage[] (con parts, no content string)
  const { messages }: { messages: UIMessage[] } = await request.json()

  // extraemos el texto del último mensaje del usuario desde sus parts
  const lastMessage = messages.at(-1)
  const userText = lastMessage?.parts.find((p) => p.type === 'text')?.text ?? ''

  // PASO 1: convertir la pregunta en vector
  const queryEmbedding = await embed(userText)

  // PASO 2: buscar chunks similares en Supabase
  const { data: documents, error } = await supabase.rpc('match_documents', {
    query_embedding: queryEmbedding,
    match_count: 5,
  })

  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }

  const context =
    documents?.map((doc: { content: string }) => doc.content).join('\n\n---\n\n') ??
    'No hay documentos en la base de datos.'

  // convertToModelMessages es async — hay que awaitar antes de pasarla a streamText
  const modelMessages = await convertToModelMessages(messages)

  // PASO 3: generar respuesta con contexto
  const result = streamText({
    model: ollama.chat('llama3.2'),
    system: `Eres un asistente. Responde ÚNICAMENTE usando la información del contexto.
Si la respuesta no está en el contexto, responde: "No tengo información sobre eso en los documentos."

CONTEXTO:
${context}`,
    messages: modelMessages,
  })

  // ai v6: toUIMessageStreamResponse reemplaza al toDataStreamResponse de versiones anteriores
  return result.toUIMessageStreamResponse()
}
