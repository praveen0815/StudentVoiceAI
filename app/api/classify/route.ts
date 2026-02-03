import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  const { text } = await req.json()
  if (!text) {
    return NextResponse.json({ error: "Missing complaint text" }, { status: 400 })
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: "Missing OpenAI API key" }, { status: 500 })
  }

  const prompt = `Classify the following complaint into one of these departments: Electrical, IT, Plumbing, Hostel, Canteen, Transport.\nComplaint: "${text}"\nDepartment:`

  try {
    const response = await fetch("https://api.openai.com/v1/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "text-davinci-003",
        prompt,
        max_tokens: 10,
        temperature: 0,
      }),
    })
    const data = await response.json()
    const department = data.choices?.[0]?.text?.trim() || "General"
    return NextResponse.json({ department })
  } catch (err) {
    return NextResponse.json({ error: "Failed to classify complaint" }, { status: 500 })
  }
}