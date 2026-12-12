import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { voicefinderAuth } from '../common/auth';
import { voicefinderRequest } from '../common/client';

export const listVoices = createAction({
  auth: voicefinderAuth,
  name: 'list_voices',
  displayName: 'List Voices',
  description: 'Lists the Voicefinder voice catalog, with optional filters.',
  audience: 'both',
  aiMetadata: {
    description:
      'Lists Voicefinder voices (voice_id, name, language, gender, age, preview URL). Use it to find a voice_id for Text to Speech. Read-only and idempotent.',
    idempotent: true,
  },
  props: {
    search: Property.ShortText({ displayName: 'Search by name', required: false }),
    language: Property.ShortText({ displayName: 'Language', description: 'e.g. en, es, de', required: false }),
    gender: Property.StaticDropdown({
      displayName: 'Gender',
      required: false,
      options: {
        options: [
          { label: 'Female', value: 'female' },
          { label: 'Male', value: 'male' },
          { label: 'Neutral', value: 'neutral' },
        ],
      },
    }),
    page_size: Property.Number({ displayName: 'Page size (1–100)', required: false, defaultValue: 20 }),
    next_page_token: Property.ShortText({
      displayName: 'Next page token',
      description: 'The next_page_token of the previous page',
      required: false,
    }),
  },
  async run(context) {
    const { search, language, gender, page_size, next_page_token } = context.propsValue;
    const queryParams: Record<string, string> = { page_size: String(page_size ?? 20) };
    if (search) queryParams['search'] = search;
    if (language) queryParams['language'] = language;
    if (gender) queryParams['gender'] = gender;
    if (next_page_token) queryParams['next_page_token'] = next_page_token;

    // GET /voices → { voices[], has_more, total_count, next_page_token }
    return voicefinderRequest({
      apiKey: context.auth.secret_text,
      method: HttpMethod.GET,
      path: '/voices',
      queryParams,
    });
  },
});
