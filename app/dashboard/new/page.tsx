import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Bot } from 'lucide-react'

export default async function NewBotPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  async function createBot(formData: FormData) {
    'use server'
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const name = formData.get('name') as string
    const business_name = formData.get('business_name') as string
    const welcome_message = formData.get('welcome_message') as string
    const system_prompt = formData.get('system_prompt') as string

    const { data, error } = await supabase
      .from('bots')
      .insert({
        user_id: user.id,
        name,
        business_name,
        welcome_message,
        system_prompt,
      })
      .select()
      .single()

    if (error) {
      throw new Error(error.message)
    }

    redirect(`/dashboard/bots/${data.id}`)
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <div className="max-w-2xl mx-auto">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-200 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-indigo-600 rounded-xl">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Create New AI Agent</h1>
              <p className="text-xs text-zinc-400">
                Set up a dedicated AI sales and support assistant for your business.
              </p>
            </div>
          </div>

          <form action={createBot} className="space-y-5">
            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Bot Name</label>
              <input
                name="name"
                required
                placeholder="e.g. Dental Clinic Assistant"
                className="w-full px-4 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Business Name</label>
              <input
                name="business_name"
                required
                placeholder="e.g. SmileCare Dental Clinic"
                className="w-full px-4 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">Welcome Message</label>
              <input
                name="welcome_message"
                required
                defaultValue="Hello! How can I help you today?"
                className="w-full px-4 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-400 mb-1.5">AI Instructions (System Prompt)</label>
              <textarea
                name="system_prompt"
                rows={4}
                required
                defaultValue="You are a friendly and professional sales & support assistant. Answer customer questions strictly based on the provided business knowledge base. If a customer asks about pricing, booking, or wants a callback, politely ask for their Name and Phone/Email."
                className="w-full px-4 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:outline-none text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-medium text-sm transition cursor-pointer"
            >
              Create AI Agent
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}