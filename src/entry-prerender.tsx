import { prerenderToNodeStream } from 'react-dom/static';
import App from './App';
import type { AppRoute } from './hooks/useRouter';

export async function prerenderRoute(route: AppRoute): Promise<string> {
  (globalThis as { __SYN_SSR_PATH__?: string }).__SYN_SSR_PATH__ = route;
  const { prelude } = await prerenderToNodeStream(<App />);

  const chunks: Buffer[] = [];
  for await (const chunk of prelude) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}
