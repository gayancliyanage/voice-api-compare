export interface PhoneContact {
  id: string;
  phoneNumber: string;
  name: string;
  status: 'pending' | 'queued' | 'initiated' | 'in-progress' | 'processing' | 'completed' | 'failed' | 'no-answer';
  conversationId?: string;
  duration?: number;
  summary?: string;
  transcript?: string;
  endedReason?: string;
  cost?: number;
}

export interface CampaignConfig {
  systemPrompt: string;
  firstMessage: string;
  voiceId: string;
  model: string;
  language: string;
  maxDurationMinutes: number;
  phoneNumberId: string;
  agentId?: string;
}

export interface CreateCallRequest {
  phoneNumber: string;
  name: string;
  agentId: string;
  phoneNumberId: string;
}

export interface ElevenLabsPhoneNumber {
  phone_number_id: string;
  phone_number: string;
  label?: string;
  provider?: string;
  agent_id?: string;
}

export interface ElevenLabsAgent {
  agent_id: string;
  name?: string;
}

export interface ElevenLabsConversation {
  conversation_id: string;
  agent_id: string;
  status: 'initiated' | 'in-progress' | 'processing' | 'done' | 'failed';
  transcript?: Array<{
    role: string;
    message: string;
    time_in_call_secs: number;
  }>;
  metadata?: {
    start_time_unix_secs?: number;
    call_duration_secs?: number;
    cost?: number;
    termination_reason?: string;
  };
  analysis?: {
    call_successful?: string;
    transcript_summary?: string;
    evaluation_criteria_results?: Record<string, { result: string }>;
    data_collection_results?: Record<string, { value: string }>;
  };
}

export const DEFAULT_VENTAZ_PITCH = `You are Alex, a professional and friendly sales representative for VENTAZ AI. VENTAZ AI is a cutting-edge artificial intelligence platform that helps businesses automate their operations, improve customer engagement, and drive revenue growth.

Your key talking points:
1. VENTAZ AI offers AI-powered automation for customer service, sales outreach, and data analytics
2. Our platform reduces operational costs by up to 60% while improving response times
3. We serve businesses of all sizes, from startups to enterprise
4. Easy integration with existing tools and workflows
5. 24/7 AI support that never sleeps

Your approach:
- Be warm, professional, and conversational
- Listen actively and respond to the customer's specific needs
- Don't be pushy - focus on understanding their pain points
- If they're interested, offer to schedule a personalized demo
- If they're not interested, thank them politely and end the call gracefully
- Keep the conversation under 5 minutes

Handle objections gracefully:
- If they say they're busy: "I completely understand. Would it be better if I called back at a specific time?"
- If they say they're not interested: "No problem at all! If you ever need help with AI automation, feel free to reach out."
- If they ask about pricing: "Our pricing is flexible based on your needs. I'd love to set up a quick demo so we can show you exactly what you'd get."`;

export const DEFAULT_FIRST_MESSAGE = "Hi {{customer_name}}, this is Alex from VENTAZ AI. How are you doing today? I'm reaching out because I'd love to share how our AI platform can help streamline your business operations.";
