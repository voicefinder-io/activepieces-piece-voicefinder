import { createAction } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { voicefinderAuth } from '../common/auth';
import { voicefinderRequest } from '../common/client';

type UserResponse = {
  subscription: { plan: string; status: string; current_period_end: string } | null;
  credits: { characters_remaining: number; characters_reset_at: string | null };
};

export const getBalance = createAction({
  auth: voicefinderAuth,
  name: 'get_balance',
  displayName: 'Get Balance',
  description: 'Returns the characters left in the account and the active plan.',
  audience: 'both',
  aiMetadata: {
    description:
      'Returns the remaining characters, their reset date and the active plan of the Voicefinder account. Read-only and idempotent.',
    idempotent: true,
  },
  props: {},
  async run(context) {
    // The balance comes from GET /user
    const res = await voicefinderRequest<UserResponse>({
      apiKey: context.auth.secret_text,
      method: HttpMethod.GET,
      path: '/user',
    });
    return {
      characters_remaining: res.credits?.characters_remaining ?? 0,
      characters_reset_at: res.credits?.characters_reset_at ?? null,
      subscription: res.subscription,
    };
  },
});
