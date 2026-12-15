// Builds the static site into ../site. No dependencies: `node src/build.mjs`.
import { mkdir, writeFile, rm, cp } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, thrusts, papers, news, awards, cv, teachingIntro } from './content.mjs';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(SRC, '..', 'site');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ME = 'J. Tasneem';
const ORDER = ['published', 'review', 'preprint', 'progress'];
const GROUP = { published: 'Peer-reviewed', review: 'Under review', preprint: 'Preprints', progress: 'Work in progress' };
const thrustOf = (id) => thrusts.find((x) => x.id === id);
const paperBySlug = (slug) => papers.find((p) => p.slug === slug);
const built = new Date();
const updated = built.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
const abs = (p) => (site.siteUrl ? site.siteUrl.replace(/\/$/, '') + '/' + p.replace(/^index\.html$/, '') : '');
const ext = (href, label) => `<a href="${esc(href)}" rel="noopener">${esc(label)}</a>`;
const authors = (list) => list.map((a) => (a === ME ? `<strong>${esc(a)}</strong>` : esc(a))).join(', ');
const venueText = (p) => (p.venue ? p.venue + (p.venueFull ? `. ${p.venueFull}` : '') : 'In progress');
const paperHref = (p, root) => `${root}research/${p.slug}.html`;
const sortedPapers = () => [...papers].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));

/* ---------------- layout ---------------- */
const NAV = [
  ['research.html', 'Research', 'research'],
  ['publications.html', 'Publications', 'publications'],
  ['experience.html', 'Experience', 'experience'],
  ['teaching.html', 'Teaching', 'teaching'],
  ['about.html', 'About', 'about'],
];

function layout({ file, title, description, body, current = '', jsonld = null, search }) {
  const root = '../'.repeat(file.split('/').length - 1);
  const fullTitle = title ? `${title} · ${site.name}` : `${site.name}`;
  const canonical = abs(file);
  const ogImage = site.siteUrl && site.photo ? abs(`assets/${site.photo}`) : '';
  const nav = NAV.map(([href, label, key]) =>
    `<a href="${root}${href}"${key === current ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const ld = jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="claude:search" content="${esc(search)}">
<meta name="description" content="${esc(description || site.description)}">
<meta name="author" content="${esc(site.name)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n<meta property="og:url" content="${esc(canonical)}">\n` : ''}${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">\n` : ''}<meta property="og:type" content="${jsonld?.['@type'] === 'ScholarlyArticle' ? 'article' : 'website'}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description || site.description)}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121316" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Spectral:ital,wght@0,400;0,500;1,400&display=swap">
<link rel="stylesheet" href="${root}assets/style.css">
${ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="${root}index.html">${esc(site.name)}</a>
    <nav class="nav" aria-label="Primary">${nav}</nav>
  </div>
</header>
<main id="main" class="wrap">
${body}
</main>
<footer class="foot">
  <div class="wrap">
    <p>© ${built.getFullYear()} ${esc(site.name)} · Last updated ${esc(updated)}</p>
    <p class="fl"><a href="mailto:${esc(site.email)}">Email</a>${ext(site.scholar, 'Google Scholar')}${ext(site.github, 'GitHub')}</p>
  </div>
</footer>
<script src="${root}assets/site.js" defer></script>
</body>
</html>
`;
}

/* ---------------- shared blocks ---------------- */
function pubItem(p, root, { bib = false } = {}) {
  const links = [
    `<a href="${paperHref(p, root)}">Abstract</a>`,
    ...p.links.map((l) => ext(l.href, l.label)),
    bib && p.bib ? `<a href="${paperHref(p, root)}#cite">BibTeX</a>` : '',
  ].filter(Boolean).join('');
  return `<li class="pub">
    <h3><a href="${paperHref(p, root)}">${esc(p.title)}</a></h3>
    <p class="authors">${authors(p.authors)}</p>
    <p class="venue">${esc(venueText(p))}</p>
    <p class="plinks">${links}</p>
  </li>`;
}

function entries(list, root = '') {
  return list.map((e) => {
    const ps = (e.papers || []).map(paperBySlug).filter(Boolean);
    return `<div class="entry">
    <div class="ehead"><h3>${esc(e.org)}</h3><span class="when">${esc(e.when)}</span></div>
    <div class="ehead sub"><span class="erole">${esc(e.role)}</span><span class="muted">${esc(e.where)}</span></div>
    <ul>${e.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    ${ps.length ? `<p class="outputs">Resulting work:${ps.map((p) => `<a href="${paperHref(p, root)}">${esc(p.short)}</a>`).join('')}</p>` : ''}
  </div>`;
  }).join('');
}

const awardList = () => `<ul class="dated">${awards.map((a) =>
  `<li><span class="d">${esc(a.year)}</span><span><strong>${esc(a.name)}</strong> <span class="note">· ${esc(a.detail)}</span></span></li>`).join('')}</ul>`;

const newsList = (root) => `<ul class="dated">${news.map((n) => {
  let text = esc(n.text);
  if (n.paper) {
    const p = paperBySlug(n.paper);
    const q = esc(`“${p.short}”`);
    text = text.replace(q, `<a href="${paperHref(p, root)}">${q}</a>`);
  }
  return `<li><span class="d">${esc(n.date)}</span><span>${text}</span></li>`;
}).join('')}</ul>`;

/* ---------------- pages ---------------- */
function home() {
  const root = '';
  const research = thrusts.map((th) => `<div class="thrust">
      <h3>${esc(th.title)}</h3>
      <p>${esc(th.summary)}</p>
      <ul>${papers.filter((p) => p.thrust === th.id).map((p) => `<li><a href="${paperHref(p, root)}">${esc(p.short)}</a></li>`).join('')}</ul>
    </div>`).join('');
  const body = `
<section class="intro">
  ${site.photo ? `<img class="portrait" src="assets/${esc(site.photo)}" width="480" height="560" alt="Portrait of ${esc(site.name)}">` : ''}
  <div>
    <h1>${esc(site.name)}</h1>
    <p class="role">${esc(site.title)}</p>
    <p class="interests">Research interests: ${site.interests.map(esc).join(' · ')}</p>
    <div class="prose">${site.bio.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
    <p class="links"><a href="mailto:${esc(site.email)}">${esc(site.email)}</a>${ext(site.scholar, 'Google Scholar')}${ext(site.github, 'GitHub')}</p>
    ${site.highlight ? `<p class="honor"><strong>${esc(site.highlight.title)}.</strong> ${esc(site.highlight.text)}</p>` : ''}
  </div>
</section>

<section class="sec" aria-labelledby="res-h">
  <div class="sec-head"><h2 id="res-h">Research</h2><a href="research.html">All research</a></div>
  <div class="thrusts">${research}</div>
</section>

<section class="sec" aria-labelledby="pubs-h">
  <div class="sec-head"><h2 id="pubs-h">Publications</h2><a href="publications.html">By status</a></div>
  <ol class="pubs">${sortedPapers().map((p) => pubItem(p, root)).join('')}</ol>
</section>

<section class="sec" aria-labelledby="news-h">
  <h2 id="news-h">News</h2>
  ${newsList(root)}
</section>

<section class="sec" aria-labelledby="hon-h">
  <h2 id="hon-h">Honors and awards</h2>
  ${awardList()}
</section>`;
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    ...(site.siteUrl ? { url: site.siteUrl, image: abs(`assets/${site.photo}`) } : {}),
    email: `mailto:${site.email}`,
    jobTitle: 'Lecturer',
    worksFor: { '@type': 'CollegeOrUniversity', name: 'BRAC University' },
    affiliation: { '@type': 'Organization', name: 'Fatima Fellowship for Global AI Research' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Bangladesh University of Engineering and Technology' },
    award: awards.map((a) => `${a.name} (${a.year})`),
    knowsAbout: [...site.interests, 'Federated learning', 'Adversarial machine learning', 'LLM agent security'],
    sameAs: [site.scholar, site.github],
  };
  return layout({ file: 'index.html', title: '', body, jsonld,
    search: 'Minimal academic home page of a PhD aspirant and lecturer researching security and privacy of systems and trustworthy AI: small portrait, biography, research areas, publications, news and awards on a plain white page.' });
}

function researchPage() {
  const root = '';
  const sections = thrusts.map((th) => `<section class="thrust-sec" id="${th.id}" aria-labelledby="${th.id}-h">
  <h2 id="${th.id}-h">${esc(th.title)}</h2>
  <p>${esc(th.summary)}</p>
  ${papers.filter((p) => p.thrust === th.id).map((p) => `<div class="project">
    <h3><a href="${paperHref(p, root)}">${esc(p.title)}</a></h3>
    <p class="authors">${authors(p.authors)} · <em>${esc(venueText(p))}</em></p>
    <p class="tldr">${esc(p.tldr)}</p>
  </div>`).join('')}
</section>`).join('');
  const body = `
<section class="phead">
  <h1>Research</h1>
  <div class="prose lede">${site.statement.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
</section>
${sections}`;
  return layout({ file: 'research.html', title: 'Research', current: 'research', body,
    description: `Research by ${site.name}: Byzantine robustness in federated learning, security of LLM agent systems, and reliable reasoning in language models.`,
    search: 'Research overview grouping projects into three areas: Byzantine robustness in federated learning, security of LLM agent systems, and reliable reasoning in language models, each with a one-line summary and a link to its abstract.' });
}

function publicationsPage() {
  const root = '';
  const groups = ORDER.map((st) => {
    const ps = papers.filter((p) => p.status === st);
    return ps.length ? `<section class="pub-group" aria-labelledby="g-${st}"><div class="sec-head"><h2 id="g-${st}">${GROUP[st]}</h2></div><ol class="pubs">${ps.map((p) => pubItem(p, root, { bib: true })).join('')}</ol></section>` : '';
  }).join('');
  const body = `
<section class="phead">
  <h1>Publications</h1>
  <p class="lede">My name is in bold. See also ${ext(site.scholar, 'Google Scholar')}.</p>
</section>
${groups}`;
  return layout({ file: 'publications.html', title: 'Publications', current: 'publications', body,
    description: `Publications and manuscripts by ${site.name}.`,
    search: 'Publication list grouped into peer-reviewed papers, papers under review and work in progress, with authors, venues and links to abstracts, DOI and BibTeX.' });
}

function paperPage(p, i) {
  const root = '../';
  const th = thrustOf(p.thrust);
  const prev = papers[i - 1], next = papers[i + 1];
  const related = papers.filter((q) => q.thrust === p.thrust && q.slug !== p.slug);
  const links = [...p.links.map((l) => ext(l.href, l.label)), p.bib ? '<a href="#cite">Cite</a>' : ''].filter(Boolean).join('');
  const body = `
<article>
<header class="phead paper-head">
  <p class="crumbs"><a href="${root}research.html">Research</a> / <a href="${root}research.html#${th.id}">${esc(th.title)}</a></p>
  <h1>${esc(p.title)}</h1>
  <p class="authors">${authors(p.authors)}</p>
  <p class="venue">${esc(venueText(p))}</p>
  ${links ? `<p class="plinks">${links}</p>` : ''}
</header>
<section class="abstract" aria-labelledby="abs-h">
  <h2 id="abs-h">Abstract</h2>
  ${p.abstract.map((a) => `<p>${esc(a)}</p>`).join('')}
</section>
<section class="sec" aria-labelledby="det-h">
  <h2 id="det-h">Details</h2>
  <dl class="details">
    <dt>Research area</dt><dd><a href="${root}research.html#${th.id}">${esc(th.title)}</a></dd>
    ${p.context ? `<dt>Context</dt><dd>${esc(p.context)}</dd>` : ''}
    <dt>Keywords</dt><dd>${p.keywords.map(esc).join(', ')}</dd>
    ${related.length ? `<dt>Related work</dt><dd>${related.map((q) => `<a href="${q.slug}.html">${esc(q.short)}</a>`).join(', ')}</dd>` : ''}
  </dl>
</section>
${p.bib ? `<section class="sec" id="cite" aria-labelledby="cite-h">
  <h2 id="cite-h">Cite</h2>
  <div class="code"><div class="ctop"><span>BibTeX</span><button type="button" class="copy" data-copy="bib">Copy</button></div><pre><code id="bib">${esc(p.bib)}</code></pre></div>
</section>` : ''}
<nav class="pager" aria-label="More research">
  ${prev ? `<a class="prev" href="${prev.slug}.html"><small>Previous</small>${esc(prev.short)}</a>` : ''}
  ${next ? `<a class="next" href="${next.slug}.html"><small>Next</small>${esc(next.short)}</a>` : `<a class="next" href="${root}research.html"><small>Back to</small>All research</a>`}
</nav>
</article>`;
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: p.title,
    author: p.authors.map((a) => ({ '@type': 'Person', name: a === ME ? site.name : a })),
    abstract: p.abstract.join('\n\n'),
    keywords: p.keywords.join(', '),
    ...(p.status === 'published' ? { datePublished: String(p.year), isPartOf: p.venueFull } : {}),
    ...(p.links[0] ? { sameAs: p.links[0].href } : {}),
  };
  return layout({ file: `research/${p.slug}.html`, title: p.short, current: 'research', body, jsonld,
    description: p.tldr,
    search: `Paper page with the full abstract, authors, venue and details: ${p.title}.` });
}

function experiencePage() {
  const body = `
<section class="phead"><h1>Research experience</h1></section>
<section class="sec" aria-labelledby="pos-h"><h2 id="pos-h">Positions</h2>${entries(cv.research)}</section>
<section class="sec" aria-labelledby="sk-h"><h2 id="sk-h">Skills</h2><dl class="skills">${cv.skills.map((s) => `<dt>${esc(s.label)}</dt><dd>${s.items.map(esc).join(', ')}</dd>`).join('')}</dl></section>`;
  return layout({ file: 'experience.html', title: 'Research experience', current: 'experience', body,
    description: `Research experience of ${site.name}: Fatima Fellowship, BUET and UIUC.`,
    search: 'Research experience page listing research positions with dates, supervisors, responsibilities and resulting papers, followed by skills.' });
}

function teachingPage() {
  const body = `
<section class="phead"><h1>Teaching and service</h1><p class="lede">${esc(teachingIntro)}</p></section>
<section class="sec" aria-labelledby="t-h"><h2 id="t-h">Teaching</h2>${entries(cv.teaching)}</section>
<section class="sec" aria-labelledby="s-h"><h2 id="s-h">Service and leadership</h2>${entries(cv.service)}</section>`;
  return layout({ file: 'teaching.html', title: 'Teaching and service', current: 'teaching', body,
    description: `Teaching and service of ${site.name}: Lecturer at BRAC University and United International University; IEEE Computer Society BUET chapter.`,
    search: 'Teaching and service page listing lecturer positions with courses taught, and student leadership in an IEEE Computer Society chapter.' });
}

function aboutPage() {
  const body = `
<section class="phead"><h1>About</h1><p class="lede">${esc(site.title)}. ${esc(site.location)}.</p></section>
<section class="sec" aria-labelledby="e-h"><h2 id="e-h">Education</h2>${entries(cv.education)}</section>
<section class="sec" aria-labelledby="h-h"><h2 id="h-h">Honors and awards</h2>${awardList()}</section>
<section class="sec" aria-labelledby="c-h"><h2 id="c-h">Selected coursework</h2><p class="prose">${cv.coursework.map(esc).join(', ')}.</p></section>
<section class="sec" id="contact" aria-labelledby="ct-h"><h2 id="ct-h">Contact</h2>
  <p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
  <p class="links">${ext(site.scholar, 'Google Scholar')}${ext(site.github, 'GitHub')}</p>
</section>`;
  return layout({ file: 'about.html', title: 'About', current: 'about', body,
    description: `About ${site.name}: education, honors and contact.`,
    search: 'About page with education, honors and awards, coursework and contact details.' });
}

function notFound() {
  const body = `<section class="phead"><h1>Page not found</h1><p class="lede">The page you were looking for does not exist or has moved. <a href="/">Go to the home page</a>.</p></section>`;
  return layout({ file: '404.html', title: 'Page not found', body, search: 'Page-not-found message with a link back to the home page.' })
    .replace(/(href|src)="assets\//g, '$1="/assets/')
    .replace(/href="(index|research|publications|experience|teaching|about)\.html/g, 'href="/$1.html');
}

/* ---------------- write ---------------- */
async function main() {
  await rm(OUT, { recursive: true, force: true });
  await mkdir(path.join(OUT, 'research'), { recursive: true });
  await cp(path.join(SRC, 'static'), path.join(OUT, 'assets'), { recursive: true });
  const pages = [
    ['index.html', home()],
    ['research.html', researchPage()],
    ['publications.html', publicationsPage()],
    ['experience.html', experiencePage()],
    ['teaching.html', teachingPage()],
    ['about.html', aboutPage()],
    ['404.html', notFound()],
    ...papers.map((p, i) => [`research/${p.slug}.html`, paperPage(p, i)]),
  ];
  for (const [file, html] of pages) await writeFile(path.join(OUT, file), html);
  await writeFile(path.join(OUT, '.nojekyll'), '');
  if (site.siteUrl) {
    const urls = pages.filter(([f]) => f !== '404.html').map(([f]) => `  <url><loc>${esc(abs(f))}</loc></url>`).join('\n');
    await writeFile(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
    await writeFile(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${abs('sitemap.xml')}\n`);
  } else {
    await writeFile(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  }
  console.log(`Built ${pages.length} pages into ${path.relative(process.cwd(), OUT) || OUT}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
