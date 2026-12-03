import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import EmbedChatClient from './EmbedChatClient'

async function EmbedBotLoader({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: bot } = await supabase
    .from('bots')
    .select('id, name, business_name, welcome_message')
    .eq('id', id)
    .single()

  if (!bot) notFound()

  return (
    <EmbedChatClient
      botId={bot.id}
      botName={bot.name}
      businessName={bot.business_name}
      welcomeMessage={bot.welcome_message}
    />
  )
}

export default function EmbedPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-screen bg-zinc-950 text-zinc-400 flex items-center justify-center text-sm">
          Loading AI Agent...
        </div>
      }
    >
      <EmbedBotLoader params={params} />
    </Suspense>
  )
}