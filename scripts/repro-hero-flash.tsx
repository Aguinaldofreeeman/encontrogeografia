// Reprodução pontual (sem framework de testes): o primeiro HTML renderizado não deve
// conter o título padrão "Cartografia, Ambiente e Sociedade em Memória" antes de o
// settings remoto carregar.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

// Supabase realtime exige WebSocket ao criar o client; SSR não abre conexão.
class StubWebSocket {
  addEventListener() {}
  removeEventListener() {}
  send() {}
  close() {}
}
(globalThis as Record<string, unknown>).WebSocket = StubWebSocket;
process.env.VITE_SUPABASE_URL = 'https://example.supabase.co';
process.env.VITE_SUPABASE_ANON_KEY = 'dummy-anon-key';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx');
  const html = renderToString(createElement(App));
  const leakedDefault = html.includes('Cartografia, Ambiente e Sociedade em Memória');
  console.log(leakedDefault ? 'FAIL: default hero title is rendered on first paint' : 'PASS: default hero title is not rendered on first paint');
  if (leakedDefault) process.exit(1);
} finally {
  await vite.close();
}
