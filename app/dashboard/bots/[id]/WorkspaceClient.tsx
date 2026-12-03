'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText,
  Upload,
  Loader2,
  Users,
  CheckCircle2,
  MessageSquare,
  Send,
  Code2,
  Copy,
  Download,
  RotateCcw,
  Sparkles,
  Bot,
  User,
} from 'lucide-react'

interface DocumentItem {
  id: string
  file_name: string
  content: string
  created_at: string
}

interface LeadItem {
  id: string
  customer_name: string | null
  customer_phone: string | null
  customer_email: string | null
  inquiry: string | null
  created_at: string
}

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

export default function WorkspaceClient({
  botId,
  welcomeMessage,
  initialDocs,
  initialLeads,
}: {
  botId: string
  welcomeMessage: string
  initialDocs: DocumentItem[]
  initialLeads: LeadItem[]
}) {
  // Knowledge Base state
  const [fileName, setFileName] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<string | null>(null)

  // Live Chat state
  const initialGreeting: ChatMessage = {
    role: 'assistant',
    content: welcomeMessage || 'Hello! How can I help you today?',
  }
  const [messages, setMessages] = useState<ChatMessage[]>([initialGreeting])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatBottomRef = useRef<HTMLDivElement>(null)

  // Embed Code state
  const [copied, setCopied] = useState(false)
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
  const embedCode = `<iframe src="${origin}/embed/${botId}" width="380" height="550" style="border:none;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,0.3);" allow="clipboard-write"></iframe>`

  const router = useRouter()

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, chatLoading])

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleExportCSV = () => {
    if (initialLeads.length === 0) return
    const headers = ['Name', 'Phone', 'Email', 'Inquiry', 'Captured At']
    const rows = initialLeads.map((l) => [
      `"${(l.customer_name || '').replace(/"/g, '""')}"`,
      `"${(l.customer_phone || '').replace(/"/g, '""')}"`,
      `"${(l.customer_email || '').replace(/"/g, '""')}"`,
      `"${(l.inquiry || '').replace(/"/g, '""')}"`,
      `"${new Date(l.created_at).toLocaleString()}"`,
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `leads-${botId.slice(0, 8)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botId, fileName, content }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')

      setStatus(`Saved successfully! (${data.chunksCount} vector chunks created)`)
      setFileName('')
      setContent('')
      router.refresh()
    } catch (err: unknown) {
      setStatus(err instanceof Error ? err.message : 'Error uploading document')
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim() || chatLoading) return

    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: chatInput.trim() }]
    setMessages(newMessages)
    setChatInput('')
    setChatLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botId, messages: newMessages }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Chat failed')

      setMessages([...newMessages, { role: 'assistant', content: data.reply }])
      if (data.leadCaptured) {
        router.refresh()
      }
    } catch (err: unknown) {
      setMessages([
        ...newMessages,
        { role: 'assistant', content: `Error: ${err instanceof Error ? err.message : 'Failed to reply'}` },
      ])
    } finally {
      setChatLoading(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left Column: Pro Live AI Chat Playground */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-6 flex flex-col h-[680px] shadow-2xl shadow-black/40"
      >
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-600/20 border border-indigo-500/30">
              <MessageSquare className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold">Live AI Playground</h2>
              <p className="text-[11px] text-emerald-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Agent Ready
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMessages([initialGreeting])}
            title="Reset conversation"
            className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.2 }}
                className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-indigo-400" />
                  </div>
                )}

                <div
                  className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-br-sm shadow-md shadow-indigo-950/40'
                      : 'bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-bl-sm'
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

          {chatLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-end gap-2 justify-start"
            >
              <div className="w-7 h-7 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-zinc-950 border border-zinc-800 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce"></span>
              </div>
            </motion.div>
          )}
          <div ref={chatBottomRef} />
        </div>

        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask about services, timings, or book an appointment..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 focus:outline-none text-sm transition"
          />
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="submit"
            disabled={chatLoading || !chatInput.trim()}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 transition cursor-pointer shadow-md shadow-indigo-950/50"
          >
            <Send className="w-4 h-4 text-white" />
          </motion.button>
        </form>
      </motion.div>

      {/* Right Column: Leads + Embed + Knowledge Base */}
      <div className="space-y-6">
        {/* Captured Leads with CSV Export */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800/80 hover:border-emerald-500/30 transition rounded-2xl p-6 shadow-xl shadow-black/30"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30">
                <Users className="w-4 h-4 text-emerald-400" />
              </div>
              <h2 className="text-base font-semibold">Captured Leads ({initialLeads.length})</h2>
            </div>

            {initialLeads.length > 0 && (
              <button
                type="button"
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            )}
          </div>

          {initialLeads.length === 0 ? (
            <p className="text-xs text-zinc-500">
              No leads captured yet. Try sharing a Name and Phone number in the chat!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {initialLeads.map((lead) => (
                <div
                  key={lead.id}
                  className="p-3.5 rounded-xl bg-zinc-950/90 border border-zinc-800/80 hover:border-emerald-500/30 transition"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm text-zinc-100">
                      {lead.customer_name || 'Unknown'}
                    </span>
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      {lead.customer_phone || lead.customer_email}
                    </span>
                  </div>
                  {lead.inquiry && <p className="text-xs text-zinc-400">{lead.inquiry}</p>}
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Embed on Website */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.16 }}
          className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800/80 hover:border-indigo-500/30 transition rounded-2xl p-6 shadow-xl shadow-black/30"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-indigo-500/15 border border-indigo-500/30">
                <Code2 className="w-4 h-4 text-indigo-400" />
              </div>
              <h2 className="text-base font-semibold">Embed on Website</h2>
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={handleCopyEmbed}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white transition cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Copy Code'}
            </motion.button>
          </div>
          <p className="text-xs text-zinc-400 mb-3">
            Paste this HTML snippet into any website to embed your live AI agent.
          </p>
          <pre className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-indigo-300 overflow-x-auto font-mono">
            {embedCode}
          </pre>
        </motion.div>

        {/* Add Knowledge Base */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.24 }}
          className="bg-zinc-900/80 backdrop-blur-xl border border-zinc-800/80 hover:border-indigo-500/30 transition rounded-2xl p-6 shadow-xl shadow-black/30"
        >
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 rounded-lg bg-indigo-500/15 border border-indigo-500/30">
              <Upload className="w-4 h-4 text-indigo-400" />
            </div>
            <h2 className="text-base font-semibold">Add Knowledge Base</h2>
          </div>

          {status && (
            <div className="mb-4 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {status}
            </div>
          )}

          <form onSubmit={handleUpload} className="space-y-3">
            <input
              required
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="Document Title (e.g. Services & Pricing)"
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm transition"
            />
            <textarea
              required
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste business services, pricing, timings, or FAQs..."
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm transition"
            />
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 font-medium text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-md shadow-indigo-950/40"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Generating Embeddings...' : 'Train AI Agent'}
            </motion.button>
          </form>

          <div className="mt-5 pt-4 border-t border-zinc-800/80">
            <h3 className="text-xs font-medium text-zinc-400 mb-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Indexed Knowledge Chunks ({initialDocs.length})
            </h3>
            <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
              {initialDocs.map((doc) => (
                <div key={doc.id} className="p-2.5 rounded-xl bg-zinc-950 border border-zinc-800/80">
                  <p className="text-xs font-semibold text-indigo-400">{doc.file_name}</p>
                  <p className="text-xs text-zinc-400 line-clamp-1">{doc.content}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}