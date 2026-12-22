import { createHash, timingSafeEqual } from 'node:crypto';
import { createGameApi, game, json } from '../game-api.mjs';
import quoteDeck from '../quote-deck.json' with { type:'json' };
import ballImages from '../ball-images.json' with { type:'json' };

game.setDefaultBallImages(Object.fromEntries(Object.keys(ballImages).map(id => [id,`/balls/${id}.webp`])));

const endpoint = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const stateKey = `merry-off-2026:${process.env.VERCEL_ENV || 'development'}`;
const setupPin = process.env.MERRY_OFF_SETUP_PIN?.trim();
const hash = value => createHash('sha256').update(value).digest();
const compareAndSet = `
local current = redis.call('GET', KEYS[1]) or ''
if current ~= ARGV[1] then return 0 end
redis.call('SET', KEYS[1], ARGV[2])
return 1
`;

async function redis(command) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Redis returned HTTP ${response.status}`);
  const { result, error } = await response.json();
  if (error) throw new Error('Redis rejected the command');
  return result;
}

const readRaw = () => redis(['GET', stateKey]);
const parseState = raw => game.prepare(raw === null ? game.create() : JSON.parse(raw),quoteDeck);

async function update(apply) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const raw = await readRaw();
    const state = parseState(raw);
    const result = apply(state);
    const saved = await redis(['EVAL', compareAndSet, 1, stateKey, raw ?? '', JSON.stringify(state)]);
    if (saved === 1) return result;
  }
  throw new Error('The festival state changed during five consecutive write attempts');
}

const handle = createGameApi({ read: async () => parseState(await readRaw()), update }, pin => {
  if (!setupPin || setupPin.length < 6 || setupPin.length > 80) {
    return json({ error: 'A senha inicial da organização ainda precisa ser configurada no servidor.' }, 503);
  }
  if (typeof pin !== 'string' || !timingSafeEqual(hash(pin.trim()), hash(setupPin))) {
    return json({ error: 'Senha inicial da organização inválida.' }, 403);
  }
  return null;
});

export default {
  async fetch(request) {
    if (!endpoint || !token) return json({ error: 'O armazenamento da festa ainda precisa ser conectado.' }, 503);
    try { return await handle(request); }
    catch (error) {
      console.error('Falha no armazenamento da festa:', error.message);
      return json({ error: 'A central está temporariamente indisponível. Tente de novo.' }, 503);
    }
  },
};
