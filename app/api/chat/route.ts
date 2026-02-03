import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json()
    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Missing message" }, { status: 400 })
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "Missing OpenAI API key" }, { status: 500 })
    }

    // Simple system prompt geared for general helpful assistant in campus/complaint context
    const systemPrompt = `You are a friendly campus assistant. You can answer general questions, small talk, and guide students on reporting complaints. If a user seems to be describing an issue that should be a complaint, ask clarifying questions like category and location. Keep answers concise.`

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        temperature: 0.3,
        max_tokens: 256,
      }),
    })

    if (!response.ok) {
      const err = await response.text()
      return NextResponse.json({ error: "Chat API error", detail: err }, { status: 500 })
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content?.trim()
    return NextResponse.json({ reply: content || "" })
  } catch (e) {
    return NextResponse.json({ error: "Failed to process message" }, { status: 500 })
  }
}





