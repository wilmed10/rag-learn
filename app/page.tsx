'use client'

import { useChat } from '@ai-sdk/react'
import { isTextUIPart } from 'ai'
import { useEffect, useRef, useState } from 'react'

export default function ChatPage() {
  // ai v6: useChat ya no maneja el input ni el submit
  // devuelve sendMessage() para enviar y status en vez de isLoading
  const { messages, sendMessage, status } = useChat({ api: '/api/chat' })

  const [input, setInput] = useState('')
  const isLoading = status === 'submitted' || status === 'streaming'

  const formRef = useRef<HTMLFormElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  function submit() {
    const text = input.trim()
    if (!text || isLoading) return
    sendMessage({ text })  // ai v6: sendMessage recibe { text } en vez de un form event
    setInput('')
  }

  return (
    <div className="flex flex-col h-screen bg-white">

      <header className="border-b border-zinc-100 px-6 py-4 flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-zinc-800" />
        <span className="text-sm font-medium tracking-wide text-zinc-700">Docs</span>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-2xl mx-auto space-y-8">

          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <p className="text-zinc-300 text-sm">Sin conversación aún</p>
              <p className="text-zinc-400 text-xs">
                Corre{' '}
                <code className="font-mono bg-zinc-50 px-1.5 py-0.5 rounded text-zinc-500">
                  npm run seed
                </code>{' '}
                para poblar los documentos
              </p>
            </div>
          )}

          {messages.map((message) => {
            // ai v6: los mensajes usan parts[] en vez de un string content
            // isTextUIPart filtra solo las partes de texto
            const textParts = message.parts.filter(isTextUIPart)
            if (textParts.length === 0) return null

            return (
              <div
                key={message.id}
                className={`flex gap-4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium mt-0.5 ${
                  message.role === 'user'
                    ? 'bg-zinc-800 text-white'
                    : 'bg-zinc-100 text-zinc-500'
                }`}>
                  {message.role === 'user' ? 'T' : '·'}
                </div>

                <div className={`max-w-[85%] flex flex-col gap-1 ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <p className={`text-xs font-medium tracking-wide ${
                    message.role === 'user' ? 'text-zinc-400' : 'text-zinc-300'
                  }`}>
                    {message.role === 'user' ? 'Tú' : 'Docs'}
                  </p>
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    message.role === 'user'
                      ? 'bg-zinc-800 text-white rounded-tr-sm'
                      : 'bg-zinc-50 text-zinc-700 rounded-tl-sm border border-zinc-100'
                  }`}>
                    {textParts.map((part, i) => (
                      <p key={i} className="whitespace-pre-wrap">{part.text}</p>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}

          {isLoading && (
            <div className="flex gap-4">
              <div className="shrink-0 w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center text-xs text-zinc-400 mt-0.5">·</div>
              <div className="bg-zinc-50 border border-zinc-100 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      <div className="border-t border-zinc-100 px-6 py-4">
        <form
          ref={formRef}
          onSubmit={(e) => { e.preventDefault(); submit() }}
          className="max-w-2xl mx-auto flex gap-3 items-end"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submit()
              }
            }}
            placeholder="Pregunta algo..."
            disabled={isLoading}
            rows={1}
            className="flex-1 resize-none border-0 bg-zinc-50 rounded-xl px-4 py-3 text-sm text-zinc-800 placeholder:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-zinc-200 disabled:opacity-40 leading-relaxed"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="shrink-0 w-10 h-10 rounded-xl bg-zinc-800 text-white flex items-center justify-center disabled:opacity-30 hover:bg-zinc-700 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L13 7L7 13M13 7H1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </form>
        <p className="max-w-2xl mx-auto mt-2 text-xs text-zinc-300 text-center">
          Enter para enviar · Shift+Enter para nueva línea
        </p>
      </div>

    </div>
  )
}
