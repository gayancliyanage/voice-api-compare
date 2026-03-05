import { NextResponse } from 'next/server';

const ELEVENLABS_BASE = 'https://api.elevenlabs.io/v1';

function getHeaders() {
  return {
    'Content-Type': 'application/json',
    'xi-api-key': process.env.ELEVENLABS_API_KEY || '',
  };
}

export async function GET() {
  try {
    if (!process.env.ELEVENLABS_API_KEY) {
      return NextResponse.json(
        { error: 'ELEVENLABS_API_KEY is not configured', configured: false },
        { status: 200 }
      );
    }

    const response = await fetch(`${ELEVENLABS_BASE}/convai/agents`, {
      headers: getHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('[agents/GET] ElevenLabs error:', response.status, errorData);
      return NextResponse.json(
        { error: `ElevenLabs API error: ${response.status} - ${errorData}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const agents = (data.agents || data || []).map(
      (a: Record<string, unknown>) => ({
        agent_id: a.agent_id,
        name: a.name || 'Unnamed Agent',
      })
    );

    return NextResponse.json({ agents, configured: true });
  } catch (error) {
    console.error('[agents/GET] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to list agents' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    if (!process.env.ELEVENLABS_API_KEY) {
      return NextResponse.json(
        { error: 'ELEVENLABS_API_KEY is not configured' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { name, systemPrompt, firstMessage, voiceId, model, language, maxDurationMinutes } = body;

    const agentPayload = {
      name: name || 'VENTAZ AI Sales Agent',
      conversation_config: {
        agent: {
          prompt: {
            prompt: systemPrompt,
            llm: model || 'gpt-4o',
            temperature: 0.7,
            max_tokens: 1024,
          },
          first_message: firstMessage,
          language: language || 'en',
          max_duration_seconds: (maxDurationMinutes || 10) * 60,
        },
        tts: {
          model_id: 'eleven_turbo_v2',
          voice_id: voiceId || 'JBFqnCBsd6RMkjVDRZzb',
          optimize_streaming_latency: 3,
        },
        asr: {
          quality: 'high',
          provider: 'elevenlabs',
        },
        turn: {
          mode: 'turn',
        },
      },
    };

    console.log('[agents/POST] Creating agent with payload:', JSON.stringify(agentPayload, null, 2));

    const response = await fetch(`${ELEVENLABS_BASE}/convai/agents/create`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(agentPayload),
    });

    const responseText = await response.text();
    console.log('[agents/POST] Response:', response.status, responseText);

    if (!response.ok) {
      return NextResponse.json(
        { error: `ElevenLabs API error: ${response.status} - ${responseText}` },
        { status: response.status }
      );
    }

    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        { error: `Invalid JSON response from ElevenLabs: ${responseText}` },
        { status: 500 }
      );
    }

    if (!data.agent_id) {
      return NextResponse.json(
        { error: `Agent created but no agent_id returned: ${responseText}` },
        { status: 500 }
      );
    }

    console.log('[agents/POST] Agent created successfully:', data.agent_id);
    return NextResponse.json(data);
  } catch (error) {
    console.error('[agents/POST] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create agent' },
      { status: 500 }
    );
  }
}
