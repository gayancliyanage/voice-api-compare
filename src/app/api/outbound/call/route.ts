import { NextResponse } from 'next/server';
import type { CreateCallRequest } from '@/types/outbound';

const ELEVENLABS_BASE = 'https://api.elevenlabs.io/v1';

export async function POST(req: Request) {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ELEVENLABS_API_KEY is not configured' },
        { status: 500 }
      );
    }

    const body: CreateCallRequest = await req.json();
    const { phoneNumber, name, agentId, phoneNumberId } = body;

    if (!phoneNumber || !agentId || !phoneNumberId) {
      return NextResponse.json(
        { error: 'phoneNumber, agentId, and phoneNumberId are required' },
        { status: 400 }
      );
    }

    const payload = {
      agent_id: agentId,
      agent_phone_number_id: phoneNumberId,
      to_number: phoneNumber,
      conversation_initiation_client_data: {
        dynamic_variables: {
          customer_name: name || 'there',
        },
      },
    };

    console.log('[call/POST] Initiating outbound call:', JSON.stringify(payload, null, 2));

    const response = await fetch(`${ELEVENLABS_BASE}/convai/twilio/outbound-call`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    console.log('[call/POST] Response:', response.status, responseText);

    if (!response.ok) {
      return NextResponse.json(
        {
          error: `ElevenLabs outbound call failed (${response.status}): ${responseText}`,
          details: responseText,
        },
        { status: response.status }
      );
    }

    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        { error: `Invalid JSON from ElevenLabs: ${responseText}` },
        { status: 500 }
      );
    }

    console.log('[call/POST] Full ElevenLabs response:', JSON.stringify(data, null, 2));

    // Check for missing conversation_id even on 200
    if (!data.conversation_id) {
      const hint = phoneNumber.startsWith('+94')
        ? ' (Sri Lanka may not be enabled in Twilio Geo Permissions)'
        : phoneNumber.startsWith('+65')
          ? ' (Singapore may not be enabled in Twilio Geo Permissions)'
          : ' (check Twilio Geo Permissions and Verified Caller IDs)';
      return NextResponse.json(
        {
          error: `Call was not placed - no conversation ID returned.${hint} Full response: ${responseText}`,
        },
        { status: 422 }
      );
    }

    console.log('[call/POST] Call initiated - conversationId:', data.conversation_id, 'callSid:', data.callSid);

    return NextResponse.json({
      conversationId: data.conversation_id,
      callSid: data.callSid || null,
    });
  } catch (error) {
    console.error('[call/POST] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to initiate call' },
      { status: 500 }
    );
  }
}
