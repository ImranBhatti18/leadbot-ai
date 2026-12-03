'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Send, Sparkles, User } from 'lucide-react'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

function formatMessage(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return part
  })
}

const QUICK_PROMPTS = [
  'What are your services & pricing?',
  'What are your timings?',
  'I want to book an appointment',
]

export default function EmbedChatClient({
  botId,
  botName,
  businessName,
  welcomeMessage,
}: {
  botId: string
  botName: string
  businessName: string
  welcomeMessage: string
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: welcomeMessage || 'Hello! How can I help you today?' },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return

    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: text.trim() }]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botId, messages: newMessages }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to reply')

      setMessages([...newMessages, { role: 'assistant', content: data.reply }])
    } catch {
      setMessages([
        ...newMessages,
        { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  return (
    <div className="h-screen w-screen bg-zinc-950 bg-grid-pattern text-zinc-100 flex flex-col overflow-hidden">
      {/* Glassmorphism Gradient Header */}
      <div className="px-4 py-3.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 flex items-center justify-between shadow-lg shadow-indigo-950/50 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative p-2 bg-white/15 backdrop-blur-md rounded-xl border border-white/20">
            <Bot className="w-5 h-5 text-white" />
            <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-indigo-600"></span>
            </span>
          </div>
          <div>
            <h1 className="font-semibold text-sm text-white tracking-tight">{botName}</h1>
            <p className="text-[11px] text-indigo-100/90 flex items-center gap-1">
              <span>{businessName}</span>
              <span>•</span>
              <span className="text-emerald-300 font-medium">Online</span>
            </p>
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-indigo-200/70" />
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5 text-indigo-400" />
                </div>
              )}

              <div
                className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-br-sm'
                    : 'bg-zinc-900/90 backdrop-blur-md border border-zinc-800 text-zinc-200 rounded-bl-sm'
                }`}
              >
                {formatMessage(msg.content)}
              </div>

              {msg.role === 'user' && (
                <div className="w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5 text-zinc-300" />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Quick Reply Chips (only show at start) */}
        {messages.length === 1 && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-2 pl-9 pt-1"
          >
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="text-xs px-3 py-1.5 rounded-full bg-zinc-900/80 hover:bg-indigo-600/20 border border-zinc-800 hover:border-indigo-500/50 text-zinc-300 hover:text-indigo-300 transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </motion.div>
        )}

        {/* Animated 3-dot Typing Indicator */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-end gap-2 justify-start"
          >
            <div className="w-7 h-7 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-zinc-900 border border-zinc-800 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce"></span>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input & Branding Footer */}
      <div className="p-3 border-t border-zinc-800/80 bg-zinc-900/80 backdrop-blur-md shrink-0">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 focus:outline-none text-sm transition"
          />
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 transition cursor-pointer shadow-md shadow-indigo-950/50"
          >
            <Send className="w-4 h-4 text-white" />
          </motion.button>
        </form>
        <p className="text-[10px] text-center text-zinc-500 mt-2">
          Powered by <span className="text-zinc-400 font-medium">LeadBot AI</span>
        </p>
      </div>
    </div>
  )
}