import './game.js';
import ballImages from './ball-images.json' with { type:'json' };

export const game = globalThis.MerryGame;
game.setDefaultBallImages(ballImages);
export const json = (body, status = 200) => Response.json(body, {
  status, headers: { 'cache-control': 'no-store' },
});

class InvalidAction extends Error {}

export function createGameApi({ read, update }, checkSetup = () => null) {
  return async request => {
    const session = request.headers.get('authorization')?.match(/^Bearer ([0-9a-f]{36})$/)?.[1] || '';
    if (request.method === 'GET') return json({ state: game.view(await read(), session) });
    if (request.method !== 'POST') return json({ error: 'Método inválido.' }, 405);
    if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'Formato inválido.' }, 415);

    const decoder = new TextDecoder();
    let raw = '';
    let size = 0;
    for await (const chunk of request.body || []) {
      size += chunk.length;
      if (size > 100000) return json({ error: 'O envio é grande demais.' }, 413);
      raw += decoder.decode(chunk, { stream: true });
    }
    raw += decoder.decode();
    let input;
    try { input = JSON.parse(raw); }
    catch { return json({ error: 'O envio precisa ser JSON.' }, 400); }
    if (!input || typeof input.action !== 'string') return json({ error: 'Informe uma ação.' }, 400);
    if (size > 12000 && !['mailAll','adminBallImage'].includes(input.action)) return json({ error: 'O envio é grande demais.' }, 413);
    if (input.action === 'adminBallImage' && size > 90000) return json({ error: 'A imagem precisa ser reduzida antes do envio.' }, 413);

    if (input.action === 'setup') {
      const denied = checkSetup(input.pin);
      if (denied) return denied;
    }

    try {
      return json(await update(state => {
        let result;
        try { result = game.act(state, session, input); }
        catch (error) { throw new InvalidAction(error.message); }
        return { ...result, state: game.view(state, result.session ?? session) };
      }));
    } catch (error) {
      if (error instanceof InvalidAction) return json({ error: error.message }, 400);
      throw error;
    }
  };
}
