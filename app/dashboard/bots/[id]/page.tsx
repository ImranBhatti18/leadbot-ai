import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Bot } from 'lucide-react'
import WorkspaceClient from './WorkspaceClient'

export default async function BotWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: bot } = await supabase
    .from('bots')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!bot) notFound()

  const { data: docs } = await supabase
    .from('bot_documents')
    .select('id, file_name, content, created_at')
    .eq('bot_id', bot.id)
    .order('created_at', { ascending: false })

  const { data: leads } = await supabase
    .from('leads')
    .select('*')
    .eq('bot_id', bot.id)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <div className="max-w-6xl mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-indigo-600 rounded-xl">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{bot.name}</h1>
            <p className="text-sm text-zinc-400">{bot.business_name}</p>
          </div>
        </div>

        <WorkspaceClient
          botId={bot.id}
          welcomeMessage={bot.welcome_message}
          initialDocs={docs || []}
          initialLeads={leads || []}
        />
      </div>
    </div>
  )
}