import { createClient } from '@aws-amplifygen3/backend-client-js';

let client: ReturnType<typeof createClient> | undefined;

export function backend() {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_URL || process.env.AMPLIFY_BACKEND_URL || '',
      process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY || process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY || ''
    );
  }
  return client;
}
