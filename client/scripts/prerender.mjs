// After `vite build`, write a real HTML file for every route with its own title,
// description, canonical address and crawlable summary, plus a 404.html.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { PAGE_TITLES, PAGE_DESCRIPTIONS } from '../src/data/pageMeta.js';

const SITE = 'https://celestius.in';
const template = readFileSync('dist/index.html', 'utf8');

const summaries = {
  events: ['Celestius events', [
    'LARPER OR CODER, a duo coding competition and workshop, was held on 13 November 2026.',
    'PromptVerse 2.0 is scheduled; its date has not been announced.',
  ]],
  'all-events': ['Events conducted by Celestius', [
    'LARPER OR CODER (13 November 2026), Deadlock, PromptVerse, AI, Transformers, GitHub and UI/UX workshops, Reverse Engineering, Tech Trivia and online technical events.',
  ]],
  team: ['The Celestius team', ['The students who lead Celestius at Chennai Institute of Technology.']],
  recruitment: ['Celestius recruitment', [
    'The 2026 intake has concluded and applications are closed.',
    'Recruitment for 2027 begins after the new first-year students join college. It is expected around September 2027, and in the worst case may be delayed to October 2027.',
  ]],
  'recruitment/apply': ['Celestius application portal', ['Applications are currently closed.']],
  contact: ['Contact Celestius', ['Email celestius.club@gmail.com. Chennai Institute of Technology, Sarathy Nagar, Kundrathur, Chennai 600069.']],
  'not-found': ['Page not found', ['The page you asked for does not exist.']],
};

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Fails loudly if index.html changes shape, so a route never ships with home's tags.
const swap = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`prerender: ${pattern} not found in dist/index.html`);
  return html.replace(pattern, value);
};

for (const [route, [heading, lines]] of Object.entries(summaries)) {
  const title = escape(PAGE_TITLES[route]);
  const description = escape(PAGE_DESCRIPTIONS[route]);
  const url = `${SITE}/${route}`;

  let html = template;
  html = swap(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  for (const key of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    html = swap(html, new RegExp(`(<meta ${key} content=")[^"]*(")`), `$1${description}$2`);
  }
  for (const key of ['property="og:title"', 'name="twitter:title"']) {
    html = swap(html, new RegExp(`(<meta ${key} content=")[^"]*(")`), `$1${title}$2`);
  }
  for (const key of ['property="og:url"', 'name="twitter:url"']) {
    html = swap(html, new RegExp(`(<meta ${key} content=")[^"]*(")`), `$1${url}$2`);
  }
  html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);

  if (route === 'not-found' || route === 'recruitment/apply') {
    html = swap(html, /(<meta name="robots" content=")[^"]*(")/, '$1noindex, follow$2');
  }
  if (route === 'not-found') {
    html = swap(html, /\s*<link rel="canonical"[^>]*>/, '');
    html = swap(html, /\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '');
  }

  const body = `<noscript>
        <main>
          <h1>${heading}</h1>
${lines.map((line) => `          <p>${line}</p>`).join('\n')}
          <p><a href="/">Home</a> | <a href="/events">Events</a> | <a href="/recruitment">Recruitment</a> | <a href="/team">Team</a> | <a href="/contact">Contact</a></p>
        </main>
      </noscript>`;
  html = swap(html, /<noscript>[\s\S]*<\/noscript>/, body);

  const file = route === 'not-found' ? 'dist/404.html' : `dist/${route}/index.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

console.log(`prerendered ${Object.keys(summaries).length} pages`);
