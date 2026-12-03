import dns from 'node:dns'
dns.setDefaultResultOrder('ipv4first')

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { botId, messages } = await req.json()

    if (!botId || !messages || messages.length === 0) {
      return NextResponse.json({ error: 'Missing botId or messages' }, { status: 400 })
    }

    // 1. Fetch bot details
    const { data: bot, error: botError } = await supabase
      .from('bots')
      .select('*')
      .eq('id', botId)
      .single()

    if (botError || !bot) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404 })
    }

    // 2. Fetch saved Knowledge Base chunks directly from Supabase (fast & no timeout)
    const { data: docs } = await supabase
      .from('bot_documents')
      .select('content')
      .eq('bot_id', botId)
      .limit(10)

    const contextText =
      docs && docs.length > 0
        ? docs.map((d) => d.content).join('\n\n---\n\n')
        : 'No knowledge base provided yet.'

    // 3. System Prompt + Knowledge Base + Lead Extraction Rule
    const systemInstruction = `
${bot.system_prompt}

Business Name: ${bot.business_name}

Knowledge Base:
${contextText}

IMPORTANT LEAD CAPTURE RULE:
If the customer provides their Name AND (Phone number OR Email) in the conversation, include a hidden JSON tag at the very end of your reply in this exact format:
[[LEAD:{"customer_name":"...","customer_phone":"...","customer_email":"...","inquiry":"short summary of what they want"}]]
Only include this tag ONCE when you have their contact info. Keep your visible reply polite, helpful, and natural.
`.trim()

    // 4. Call OpenRouter API (free model router)
    const openRouterRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'LeadBot AI',
      },
      body: JSON.stringify({
        model: 'openrouter/free',
        messages: [
          { role: 'system', content: systemInstruction },
          ...messages.map((m: { role: string; content: string }) => ({
            role: m.role,
            content: m.content,
          })),
        ],
      }),
    })

    if (!openRouterRes.ok) {
      throw new Error(`OpenRouter error: ${await openRouterRes.text()}`)
    }

    const aiData = await openRouterRes.json()
    let reply =
      aiData.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.'

    // 5. Extract and save lead to Supabase if detected
    let leadCaptured = false
    const leadMatch = reply.match(/\[\[LEAD:([\s\S]*?)\]\]/)
    if (leadMatch) {
      try {
        const leadJson = JSON.parse(leadMatch[1])
        await supabase.from('leads').insert({
          bot_id: botId,
          customer_name: leadJson.customer_name || null,
          customer_phone: leadJson.customer_phone || null,
          customer_email: leadJson.customer_email || null,
          inquiry: leadJson.inquiry || null,
        })
        leadCaptured = true
      } catch (e) {
        console.error('Lead parse error:', e)
      }
      reply = reply.replace(/\[\[LEAD:[\s\S]*?\]\]/, '').trim()
    }

    return NextResponse.json({ reply, leadCaptured })
  } catch (error: unknown) {
    console.error('Chat API Error:', error)
    const err = error as { message?: string; cause?: { message?: string; code?: string } }
    const detailedMessage =
      err?.cause?.message || err?.cause?.code || err?.message || 'Something went wrong'
    return NextResponse.json({ error: detailedMessage }, { status: 500 })
  }
}