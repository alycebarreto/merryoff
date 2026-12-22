import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import quoteDeck from './quote-deck.json' with { type:'json' };
import ballImages from './ball-images.json' with { type:'json' };

const url = name => new URL(name, import.meta.url);
const rootDir = dirname(fileURLToPath(import.meta.url));
const files = ['page.html', 'style.css', 'theme.css', 'game.js', 'client.js'];
const [page, css, theme, game, client] = await Promise.all(files.map(name => readFile(url(name), 'utf8')));
const reactBuild = await build({
  entryPoints: [join(rootDir, 'react-shell.jsx')],
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: true,
});
const reactShell = reactBuild.outputFiles[0].text;
const portraits = (await readdir(url('portraits/'))).filter(name => /^[a-z]+\.(jpg|png)$/.test(name));
const withPortraits = entries => client.replace('/* PORTRAITS */ {}', () => JSON.stringify(Object.fromEntries(entries)));

if (process.argv.includes('--vercel')) {
  const html = page.replace('data-runtime="standalone"', 'data-runtime="server"')
    .replace('<style>/* STYLE */</style>', '<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/theme.css">')
    .replace('<script>/* GAME */</script>', '<script src="/game.js"></script>')
    .replace('<script>/* REACT */</script>', '<script src="/react-shell.js"></script>')
    .replace('<script>/* CLIENT */</script>', '<script src="/client.js"></script>');
  await mkdir(url('dist/portraits/'), { recursive: true });
  await mkdir(url('dist/balls/'), { recursive: true });
  await Promise.all([
    writeFile(url('dist/index.html'), html),
    writeFile(url('dist/style.css'), css),
    writeFile(url('dist/theme.css'), theme),
    writeFile(url('dist/game.js'), game),
    writeFile(url('dist/react-shell.js'), reactShell),
    writeFile(url('dist/client.js'), withPortraits(portraits.map(name => [name.slice(0, -4), `/portraits/${name}`]))),
    ...portraits.map(name => copyFile(url(`portraits/${name}`), url(`dist/portraits/${name}`))),
    ...Object.entries(ballImages).map(([id,image]) =>
      writeFile(url(`dist/balls/${id}.webp`), Buffer.from(image.slice('data:image/webp;base64,'.length),'base64'))),
  ]);
} else {
  const embedded = await Promise.all(portraits.map(async name => {
    const file = await readFile(url(`portraits/${name}`));
    const type = name.endsWith('.png') ? 'png' : 'jpeg';
    return [name.slice(0, -4), `data:image/${type};base64,${file.toString('base64')}`];
  }));
  const safeDeck = JSON.stringify(quoteDeck).replaceAll('<','\\u003c');
  const offlineClient = withPortraits(embedded).replace('/* OFFLINE_QUOTES_START */ [] /* OFFLINE_QUOTES_END */',
    () => `/* OFFLINE_QUOTES_START */ ${safeDeck} /* OFFLINE_QUOTES_END */`);
  const offlineGame = game.replace('/* DEFAULT_BALL_IMAGES */ {}', () => JSON.stringify(ballImages));
  const html = page.replace('<style>/* STYLE */</style>', () => `<style>${css}</style><style>${theme}</style>`)
    .replace('/* GAME */', () => offlineGame).replace('/* REACT */', () => reactShell)
    .replace('/* CLIENT */', () => offlineClient);
  const output = process.argv.includes('--preview') ? '.preview/Merry-OFF-Preview.html' : 'Merry-OFF-Christmas-2026.html';
  if (process.argv.includes('--preview')) await mkdir(url('.preview/'), { recursive: true });
  await writeFile(url(output), html);
}
