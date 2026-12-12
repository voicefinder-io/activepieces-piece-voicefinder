import { createAction, Property } from '@activepieces/pieces-framework';
import { httpClient, HttpMethod } from '@activepieces/pieces-common';
import { voicefinderAuth } from '../common/auth';
import { BASE_URL, voicefinderRequest } from '../common/client';

type VoicesPage = {
  voices: { voice_id: string; name: string; language: string | null }[];
  has_more: boolean;
  next_page_token?: string;
};

export const textToSpeech = createAction({
  auth: voicefinderAuth,
  name: 'text_to_speech',
  displayName: 'Text to Speech',
  description: 'Converts text into an MP3 or WAV file with a Voicefinder voice.',
  audience: 'both',
  aiMetadata: {
    description:
      'Generates spoken audio from text with a Voicefinder voice (Voyager 1). Requires the text and a voice ID (use List Voices to find one). Returns an audio file. Spends characters from the account; each call creates a new take and is not idempotent.',
    idempotent: false,
  },
  props: {
    voice_id: Property.Dropdown({
      auth: voicefinderAuth,
      displayName: 'Voice',
      required: true,
      refreshers: [],
      options: async ({ auth }) => {
        if (!auth) return { disabled: true, options: [], placeholder: 'Connect your account first' };
        // The dropdown receives the connection value ({ secret_text }), not the raw key
        const apiKey = typeof auth === 'string' ? auth : (auth as { secret_text: string }).secret_text;
        const options: { label: string; value: string }[] = [];
        let token: string | undefined;
        for (let page = 0; page < 20; page++) {
          const res = await voicefinderRequest<VoicesPage>({
            apiKey,
            method: HttpMethod.GET,
            path: '/voices',
            queryParams: { page_size: '100', ...(token ? { next_page_token: token } : {}) },
          });
          for (const v of res.voices) options.push({ label: `${v.name} (${v.language ?? ''})`, value: v.voice_id });
          if (!res.has_more || !res.next_page_token) break;
          token = res.next_page_token;
        }
        return { disabled: false, options };
      },
    }),
    text: Property.LongText({
      displayName: 'Text',
      description: 'Up to 10,000 characters. Supports tags like [cheerful] or [pause:0.5].',
      required: true,
    }),
    output_format: Property.StaticDropdown({
      displayName: 'Output Format',
      required: false,
      defaultValue: 'mp3',
      options: {
        options: [
          { label: 'MP3', value: 'mp3' },
          { label: 'WAV', value: 'wav' },
        ],
      },
    }),
    language: Property.ShortText({
      displayName: 'Language',
      description: 'ISO 639-1 code of the text (en, es, pt-BR…). Auto-detected when empty.',
      required: false,
    }),
    speed: Property.Number({
      displayName: 'Speed',
      description: 'Between 0.85 and 1.25 (default 1).',
      required: false,
    }),
    direction: Property.ShortText({
      displayName: 'Direction',
      description: 'Natural-language direction for the read, e.g. "warm customer-service read, unhurried".',
      required: false,
    }),
  },
  async run(context) {
    const { voice_id, text, output_format, language, speed, direction } = context.propsValue;
    const body: Record<string, unknown> = { text, output_format: output_format ?? 'mp3' };
    if (language) body['language'] = language;
    if (speed) body['voice_settings'] = { speed };
    if (direction) body['direction'] = direction;

    // POST /text-to-speech/{voice_id} returns the audio as binary
    const res = await httpClient.sendRequest<ArrayBuffer>({
      method: HttpMethod.POST,
      url: `${BASE_URL}/text-to-speech/${encodeURIComponent(voice_id)}`,
      headers: { 'x-api-key': context.auth.secret_text, 'Content-Type': 'application/json' },
      body,
      responseType: 'arraybuffer',
    });

    // If the MP3 conversion fails the API returns WAV: trust the Content-Type
    const contentType = String(res.headers?.['content-type'] ?? '');
    const ext = contentType.includes('mpeg') ? 'mp3' : 'wav';
    const file = await context.files.write({
      fileName: `voicefinder-${voice_id}.${ext}`,
      data: Buffer.from(res.body),
    });

    return {
      file,
      generation_id: res.headers?.['x-request-id'] ?? null,
      content_type: contentType,
    };
  },
});
