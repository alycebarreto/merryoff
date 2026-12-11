import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import quoteDeck from './quote-deck.json' with { type:'json' };

const url = name => new URL(name, import.meta.url);
const files = ['page.html', 'style.css', 'game.js', 'client.js'];
const [page, css, game, client] = await Promise.all(files.map(name => readFile(url(name), 'utf8')));
const portraits = (await readdir(url('portraits/'))).filter(name => /^[a-z]+\.(jpg|png)$/.test(name));
const withPortraits = entries => client.replace('/* PORTRAITS */ {}', () => JSON.stringify(Object.fromEntries(entries)));

if (process.argv.includes('--vercel')) {
  const html = page.replace('data-runtime="standalone"', 'data-runtime="server"')
    .replace('<style>/* STYLE */</style>', '<link rel="stylesheet" href="/style.css">')
    .replace('<script>/* GAME */</script>', '<script src="/game.js"></script>')
    .replace('<script>/* CLIENT */</script>', '<script src="/client.js"></script>');
  await mkdir(url('dist/portraits/'), { recursive: true });
  await Promise.all([
    writeFile(url('dist/index.html'), html),
    writeFile(url('dist/style.css'), css),
    writeFile(url('dist/game.js'), game),
    writeFile(url('dist/client.js'), withPortraits(portraits.map(name => [name.slice(0, -4), `/portraits/${name}`]))),
    ...portraits.map(name => copyFile(url(`portraits/${name}`), url(`dist/portraits/${name}`))),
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
  const html = page.replace('/* STYLE */', () => css).replace('/* GAME */', () => game)
    .replace('/* CLIENT */', () => offlineClient);
  await writeFile(url('Merry-OFF-Christmas-2026.html'), html);
}
