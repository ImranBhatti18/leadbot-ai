import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Bot, LogOut, Plus, ArrowRight } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: bots } = await supabase
    .from('bots')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  async function signOut() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg">LeadBot AI</span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-400">{user.email}</span>
          <form action={signOut}>
            <button
              type="submit"
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </form>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Your AI Agents</h1>
            <p className="text-sm text-zinc-400">Apne business ke liye AI sales & support bots manage karein.</p>
          </div>
          <Link
            href="/dashboard/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium transition"
          >
            <Plus className="w-4 h-4" />
            Create New Bot
          </Link>
        </div>

        {!bots || bots.length === 0 ? (
          <div className="border border-dashed border-zinc-800 rounded-2xl p-12 text-center">
            <Bot className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
            <h2 className="font-semibold text-lg mb-1">Abhi koi bot nahi bana</h2>
            <p className="text-sm text-zinc-400 mb-5">
              Upar &quot;Create New Bot&quot; button par click karke apna pehla AI agent banayein.
            </p>
            <Link
              href="/dashboard/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium transition"
            >
              <Plus className="w-4 h-4" />
              Create Your First Bot
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bots.map((bot) => (
              <Link
                key={bot.id}
                href={`/dashboard/bots/${bot.id}`}
                className="group p-5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 transition flex items-center justify-between"
              >
                <div>
                  <h3 className="font-semibold text-lg group-hover:text-indigo-400 transition">
                    {bot.name}
                  </h3>
                  <p className="text-sm text-zinc-400">{bot.business_name}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-zinc-500 group-hover:text-indigo-400 transition" />
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}