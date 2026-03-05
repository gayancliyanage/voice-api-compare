import { NextResponse } from 'next/server';

const ELEVENLABS_BASE = 'https://api.elevenlabs.io/v1';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ callId: string }> }
) {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ELEVENLABS_API_KEY is not configured' },
        { status: 500 }
      );
    }

    const { callId } = await params;

    const response = await fetch(
      `${ELEVENLABS_BASE}/convai/conversations/${callId}`,
      {
        headers: {
          'xi-api-key': apiKey,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error('[calls/GET] ElevenLabs error for', callId, ':', response.status, errorData);
      return NextResponse.json(
        { error: `ElevenLabs API error: ${response.status} - ${errorData}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    console.log('[calls/GET] Conversation', callId, 'status:', data.status,
      'termination:', data.metadata?.termination_reason || 'n/a',
      'duration:', data.metadata?.call_duration_secs || 0, 's');

    // Normalize transcript to a single string
    let transcriptText = '';
    if (Array.isArray(data.transcript)) {
      transcriptText = data.transcript
        .map(
          (t: { role: string; message: string }) =>
            `${t.role === 'agent' ? 'Agent' : 'Customer'}: ${t.message}`
        )
        .join('\n');
    }

    return NextResponse.json({
      conversationId: data.conversation_id,
      status: data.status,
      transcript: transcriptText || null,
      summary: data.analysis?.transcript_summary || null,
      callSuccessful: data.analysis?.call_successful || null,
      duration: data.metadata?.call_duration_secs || null,
      cost: data.metadata?.cost || null,
      terminationReason: data.metadata?.termination_reason || null,
      evaluationResults: data.analysis?.evaluation_criteria_results || null,
      dataCollectionResults: data.analysis?.data_collection_results || null,
    });
  } catch (error) {
    console.error('[calls/GET] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to get conversation details' },
      { status: 500 }
    );
  }
}
