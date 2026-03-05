import { NextResponse } from 'next/server';

const ELEVENLABS_BASE = 'https://api.elevenlabs.io/v1';

export async function GET() {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ELEVENLABS_API_KEY is not configured', configured: false },
        { status: 200 }
      );
    }

    const response = await fetch(`${ELEVENLABS_BASE}/convai/phone-numbers`, {
      headers: {
        'xi-api-key': apiKey,
      },
    });

    if (!response.ok) {
      const errorData = await response.text();
      return NextResponse.json(
        { error: `ElevenLabs API error: ${response.status} - ${errorData}`, configured: true },
        { status: response.status }
      );
    }

    const data = await response.json();
    const phoneNumbers = (Array.isArray(data) ? data : data.phone_numbers || []).map(
      (pn: Record<string, unknown>) => ({
        phone_number_id: pn.phone_number_id,
        phone_number: pn.phone_number,
        label: pn.label || null,
        provider: pn.provider || null,
        agent_id: pn.agent_id || null,
      })
    );

    return NextResponse.json({ phoneNumbers, configured: true });
  } catch (error) {
    console.error('Get phone numbers error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to get phone numbers' },
      { status: 500 }
    );
  }
}
