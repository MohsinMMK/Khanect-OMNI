import { streamText } from 'ai'
import { createOpenAICompatible } from '@ai-sdk/openai-compatible'

// Create a compatible client for your Genkit backend
// This assumes your Go backend exposes an OpenAI-compatible endpoint
const genkitClient = createOpenAICompatible({
  name: 'genkit',
  baseURL: process.env.GENKIT_API_URL || 'http://localhost:8080/api/ai',
  headers: {
    'Authorization': `Bearer ${process.env.GENKIT_API_KEY || ''}`,
  },
})

export async function POST(req: Request) {
  try {
    const { messages } = await req.json()

    // Stream the response from your Genkit backend
    const result = streamText({
      model: genkitClient.chatModel('default'),
      messages,
      system: `You are a helpful AI assistant for Khanect Omni Health, a hospital management system.
You help healthcare staff with:
- Patient inquiries and records
- Scheduling and appointments
- Billing and insurance questions
- Hospital operations and workflows
- General healthcare administrative tasks

Always prioritize patient privacy and compliance with healthcare regulations.
If you're unsure about sensitive medical advice, direct users to consult with qualified medical professionals.`,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error('AI chat error:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Failed to process chat request',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  }
}
