import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { resolve } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createGameApi, game } from './game-api.mjs';
import quoteDeck from './quote-deck.json' with { type:'json' };

export async function openGame(directory) {
  await mkdir(directory,{ recursive:true });
  const statePath = resolve(directory,'festival.json');
  const tempPath = resolve(directory,'festival.tmp');
  const standalone = await readFile(new URL('Merry-OFF-Christmas-2026.html',import.meta.url),'utf8');
  const html = standalone.replace(/\r\n?/g, '\n').replace('data-runtime="standalone"','data-runtime="server"')
    .replace(/\/\* OFFLINE_QUOTES_START \*\/[^\n]*\/\* OFFLINE_QUOTES_END \*\//, '[]');
  const scriptHashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .map(match => "'sha256-"+createHash('sha256').update(match[1]).digest('base64')+"'").join(' ');
  let state;
  try { state = JSON.parse(await readFile(statePath,'utf8')); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    state = game.create();
  }
  game.prepare(state,quoteDeck);
  let pending = Promise.resolve();
  const update = apply => {
    const work = pending.then(async () => {
      const next = structuredClone(state);
      const result = apply(next);
      await writeFile(tempPath,JSON.stringify(next),{ mode:0o600 });
      await rename(tempPath,statePath);
      state = next;
      return result;
    });
    pending = work.catch(() => {});
    return work;
  };
  const handleApi = createGameApi({ read: () => state, update });
  return async request => {
    const path = new URL(request.url).pathname;
    if (request.method === 'GET' && path === '/') {
      return new Response(html,{ headers:{
        'content-type':'text/html; charset=utf-8',
        'cache-control':'no-cache',
        'content-security-policy':"default-src 'none'; script-src "+scriptHashes+"; style-src 'unsafe-inline'; img-src data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
        'x-content-type-options':'nosniff',
      } });
    }
    if (path === '/api') return handleApi(request);
    return new Response('Página inexistente.',{ status:404 });
  };
}

async function start() {
  const args = process.argv.slice(2);
  const lan = args.includes('--lan');
  const port = Number(args.find(arg => arg.startsWith('--port='))?.slice(7) || 8788);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Informe uma porta de 1 a 65535.');
  const directory = process.env.MERRY_OFF_DATA_DIR || fileURLToPath(new URL('dados/',import.meta.url));
  const handle = await openGame(directory);
  const server = createServer(async (input,output) => {
    try {
      const url = new URL(input.url,'http://127.0.0.1:'+port);
      const hasBody = !['GET','HEAD'].includes(input.method);
      const request = new Request(url,{ method:input.method, headers:input.headers,
        ...(hasBody ? { body:Readable.toWeb(input), duplex:'half' } : {}) });
      const response = await handle(request);
      output.writeHead(response.status,Object.fromEntries(response.headers));
      if (response.body) Readable.fromWeb(response.body).pipe(output);
      else output.end();
    } catch (error) {
      console.error(error.message);
      if (!output.headersSent) output.writeHead(500,{ 'content-type':'application/json' });
      output.end(JSON.stringify({ error:'Erro na central. Confira a janela do servidor.' }));
    }
  });
  server.on('error',error => {
    console.error(error.code === 'EADDRINUSE'
      ? 'A porta '+port+' já está ocupada. Abra a central que já estiver rodando ou use --port=8790.'
      : error.message);
    process.exitCode = 1;
  });
  server.listen(port,lan ? '0.0.0.0' : '127.0.0.1',() => {
    const local = 'http://127.0.0.1:'+port;
    console.log('Merry OFF Christmas 2026 — '+local);
    if (lan) {
      for (const address of Object.values(networkInterfaces()).flat()) {
        if (address.family === 'IPv4' && !address.internal) console.log('Rede local: http://'+address.address+':'+port);
      }
    }
    if (args.includes('--open') && process.platform === 'win32') {
      const browser = spawn('rundll32.exe',['url.dll,FileProtocolHandler',local],{ detached:true, stdio:'ignore' });
      browser.on('error',error => console.error('Abra '+local+' no navegador. '+error.message));
      browser.unref();
    }
  });
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await start();
}
