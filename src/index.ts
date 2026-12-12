import { createPiece } from '@activepieces/pieces-framework';
import { PieceCategory } from '@activepieces/shared';
import { createCustomApiCallAction } from '@activepieces/pieces-common';
import { voicefinderAuth } from './lib/common/auth';
import { BASE_URL } from './lib/common/client';
import { textToSpeech } from './lib/actions/text-to-speech';
import { listVoices } from './lib/actions/list-voices';
import { getBalance } from './lib/actions/get-balance';

export const voicefinder = createPiece({
  displayName: 'Voicefinder',
  description:
    'Realistic AI text to speech with Voyager 1: 800+ voices in 55+ languages, emotion tags and studio-quality audio.',
  auth: voicefinderAuth,
  minimumSupportedRelease: '0.36.1',
  logoUrl: 'https://voicefinder.io/vf-icon.png',
  authors: ['voicefinder-io'],
  categories: [PieceCategory.ARTIFICIAL_INTELLIGENCE],
  actions: [
    textToSpeech,
    listVoices,
    getBalance,
    createCustomApiCallAction({
      auth: voicefinderAuth,
      baseUrl: () => BASE_URL,
      authMapping: async (auth) => ({
        'x-api-key': auth.secret_text,
      }),
    }),
  ],
  triggers: [],
});
