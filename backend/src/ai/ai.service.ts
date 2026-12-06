
import {
  BadGatewayException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ParsedTask } from './interfaces/parsed-task.interface';

const GROQ_API_URL =
  'https://api.groq.com/openai/v1/chat/completions';

interface GroqChatResponse {
  choices?: {
    message?: {
      content?: string;
    };
  }[];
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly apiKey: string | undefined;
  private readonly model: string;

  constructor(private readonly config: ConfigService) {
    this.apiKey = this.config.get<string>('GROQ_API_KEY');
    this.model =
      this.config.get<string>('GROQ_MODEL') ??
      'openai/gpt-oss-120b';
  }

  async parseTask(text: string): Promise<ParsedTask> {
    if (!this.apiKey) {
      throw new BadGatewayException(
        'GROQ_API_KEY belum diset di server',
      );
    }

    const today = new Date().toISOString().slice(0, 10);

    const systemPrompt = `
Kamu adalah asisten yang mengubah kalimat bahasa Indonesia
menjadi data task terstruktur.

Tanggal hari ini: ${today}.

Balas HANYA dengan JSON:
{
  "title": "string",
  "description": "string atau null",
  "dueDate": "YYYY-MM-DD atau null",
  "priority": "low atau medium atau high"
}
`;

    let response: Response;

    try {
      response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: text },
          ],
          response_format: { type: 'json_object' },
          temperature: 0,
        }),
      });
    } catch (error) {
      this.logger.error('Gagal menghubungi Groq API', error);
      throw new BadGatewayException(
        'Gagal menghubungi layanan AI',
      );
    }

    if (!response.ok) {
      this.logger.error(
        `Groq API status: ${response.status}`,
      );
      throw new BadGatewayException(
        'Layanan AI sedang bermasalah',
      );
    }

    const body =
      (await response.json()) as GroqChatResponse;

    const rawContent =
      body.choices?.[0]?.message?.content;

    if (!rawContent) {
      throw new BadGatewayException(
        'Layanan AI tidak mengembalikan hasil',
      );
    }

    return this.normalize(rawContent, text);
  }

  private normalize(
    rawContent: string,
    fallbackTitle: string,
  ): ParsedTask {
    let parsed: Record<string, unknown>;

    try {
      parsed = JSON.parse(rawContent);
    } catch {
      throw new BadGatewayException(
        'Format respons AI tidak valid',
      );
    }

    const title =
      typeof parsed.title === 'string' &&
      parsed.title.trim().length > 0
        ? parsed.title.trim().slice(0, 200)
        : fallbackTitle.slice(0, 200);

    const description =
      typeof parsed.description === 'string' &&
      parsed.description.trim().length > 0
        ? parsed.description.trim().slice(0, 1000)
        : undefined;

    const dueDate =
      typeof parsed.dueDate === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(parsed.dueDate) &&
      !Number.isNaN(Date.parse(parsed.dueDate))
        ? parsed.dueDate
        : undefined;

    const validPriorities = ['low', 'medium', 'high'];

    const priority = validPriorities.includes(
      parsed.priority as string,
    )
      ? (parsed.priority as 'low' | 'medium' | 'high')
      : 'medium';

    return {
      title,
      description,
      dueDate,
      priority,
    };
  }
}
