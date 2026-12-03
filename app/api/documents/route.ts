import dns from 'node:dns'
dns.setDefaultResultOrder('ipv4first')
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function chunkText(text: string, chunkSize = 800, overlap = 100): string[] {
  const chunks: string[] = []
  let start = 0
  while (start < text.length) {
    const end = start + chunkSize
    chunks.push(text.slice(start, end).trim())
    start += chunkSize - overlap
  }
  return chunks.filter((c) => c.length > 0)
}

async function getEmbedding(text: string): Promise<number[]> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'models/gemini-embedding-001',
        content: { parts: [{ text }] },
        outputDimensionality: 768,
      }),
    }
  )

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Gemini Embedding error: ${err}`)
  }

  const data = await res.json()
  return data.embedding.values
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { botId, fileName, content } = await req.json()

    if (!botId || !fileName || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify bot belongs to logged-in user
    const { data: bot } = await supabase
      .from('bots')
      .select('id')
      .eq('id', botId)
      .eq('user_id', user.id)
      .single()

    if (!bot) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404 })
    }

    const chunks = chunkText(content)

    for (const chunk of chunks) {
      const embedding = await getEmbedding(chunk)
      const { error } = await supabase.from('bot_documents').insert({
        bot_id: botId,
        file_name: fileName,
        content: chunk,
        embedding,
      })

      if (error) throw new Error(error.message)
    }

    return NextResponse.json({ success: true, chunksCount: chunks.length })
  }  catch (error: unknown) {
    console.error('Documents API Error:', error)
    const err = error as { message?: string; cause?: { message?: string; code?: string } }
    const detailedMessage = err?.cause?.message || err?.cause?.code || err?.message || 'Something went wrong'
    return NextResponse.json({ error: detailedMessage }, { status: 500 })
  }
}