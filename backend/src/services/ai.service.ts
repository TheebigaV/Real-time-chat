import OpenAI from 'openai';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

const SYSTEM_PROMPT =
  process.env.AI_SYSTEM_PROMPT ||
  'You are a helpful, friendly assistant. Answer clearly and concisely.';

export class AIService {
  private client: OpenAI;
  private model: string;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.warn('⚠️  OPENAI_API_KEY is missing. AI features will be disabled.');
    }
    this.client = new OpenAI({
      apiKey: apiKey || 'missing-key',
    });
    this.model = process.env.AI_MODEL || 'gpt-4o-mini';
  }

  // Single (non-streaming) response
  async chat(history: Message[]): Promise<string> {
    if (this.client.apiKey === 'missing-key') {
      return "I'm sorry, I'm currently unable to process your request as my AI services are not fully configured. Please check the backend configuration.";
    }

    try {
      const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...history,
      ];

      const response = await this.client.chat.completions.create({
        model: this.model,
        messages,
        max_tokens: 1024,
        temperature: 0.7,
      });

      return response.choices[0]?.message?.content || '';
    } catch (error: any) {
      console.error('[AIService] OpenAI error:', error.message);
      return "I encountered an error while trying to process your request. Please try again later.";
    }
  }

  // Streaming response — calls onChunk for every delta
  async streamChat(
    history: Message[],
    onChunk: (chunk: string) => void
  ): Promise<void> {
    const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history,
    ];

    const stream = await this.client.chat.completions.create({
      model: this.model,
      messages,
      max_tokens: 1024,
      temperature: 0.7,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        onChunk(delta);
      }
    }
  }
}