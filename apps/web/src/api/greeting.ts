import { request } from '@/lib/api';
import { Greeting } from '@repo/shared-types';

export async function fetchGreeting(params: { name?: string }): Promise<Greeting> {
  const { data } = await request('greeting', {
    query: params,
  });

  return data;
}
