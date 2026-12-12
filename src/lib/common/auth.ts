import { PieceAuth } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { voicefinderRequest } from './client';

export const voicefinderAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description:
    'Your Voicefinder API key (starts with vf_). Create it at https://voicefinder.io/en/developers.',
  required: true,
  // GET /v1/user answers 200 with a valid key and 401 otherwise
  validate: async ({ auth }) => {
    try {
      await voicefinderRequest({ apiKey: auth as string, method: HttpMethod.GET, path: '/user' });
      return { valid: true };
    } catch (e) {
      return { valid: false, error: 'Invalid API key.' };
    }
  },
});
