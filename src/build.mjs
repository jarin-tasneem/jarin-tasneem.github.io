// Builds the static site into ../site. No dependencies: `node src/build.mjs`.
import { mkdir, writeFile, rm, cp } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, thrusts, papers, news, awards, cv, teachingIntro } from './content.mjs';
import { figures, heroFig } from './figures.mjs';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(SRC, '..', 'site');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ME = 'J. Tasneem';
const STATUS = { published: 'Published', review: 'Under review', preprint: 'Preprint', progress: 'In progress' };
const ORDER = ['published', 'review', 'preprint', 'progress'];
const thrustOf = (id) => thrusts.find((x) => x.id === id);
const paperBySlug = (slug) => papers.find((p) => p.slug === slug);
const built = new Date();
const updated = built.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
const abs = (p) => (site.siteUrl ? site.siteUrl.replace(/\/$/, '') + '/' + p.replace(/^index\.html$/, '') : '');
const ext = (href, label, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}" rel="noopener">${esc(label)}</a>`;

const authors = (list) => list.map((a) => (a === ME ? `<strong>${esc(a)}</strong>` : esc(a))).join(', ');
const tag = (status) => `<span class="tag ${status}">${STATUS[status]}</span>`;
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
  const depth = file.split('/').length - 1;
  const root = '../'.repeat(depth);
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
<meta name="twitter:card" content="${ogImage ? 'summary_large_image' : 'summary'}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0d0e18" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Spectral:ital,wght@0,400;0,500;0,600;1,400&display=swap">
<link rel="stylesheet" href="${root}assets/style.css">
${ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="brand" href="${root}index.html">${esc(site.name)}</a>
    <nav class="nav scroll" aria-label="Primary">${nav}</nav>
  </div>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap">
    <div>
      <p class="foot-name">${esc(site.name)}</p>
      <p>${site.interests.map(esc).join(' · ')}</p>
    </div>
    <ul class="foot-links">
      <li><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>
      <li>${ext(site.scholar, 'Google Scholar')}</li>
      <li>${ext(site.github, 'GitHub')}</li>
    </ul>
    <p class="foot-small">© ${built.getFullYear()} ${esc(site.name)} · Last updated ${esc(updated)}</p>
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
  <div class="pub-meta">${tag(p.status)}<span>${esc(p.year)}</span></div>
  <div>
    <h3><a href="${paperHref(p, root)}">${esc(p.title)}</a></h3>
    <p class="authors">${authors(p.authors)}</p>
    ${p.venue ? `<p class="venue">${esc(p.venue)}${p.venueFull ? `. ${esc(p.venueFull)}` : ''}</p>` : ''}
    <p class="links">${links}</p>
  </div>
</li>`;
}

function resultsBlock(results) {
  return results.map((res) => {
    if (res.type === 'figures') {
      return `<div class="figs wide" style="--cols:${res.items.length % 3 === 0 ? 3 : Math.min(4, res.items.length)}">${res.items.map((it) => `<div><b>${esc(it.value)}</b><span>${esc(it.label)}</span></div>`).join('')}</div>`;
    }
    const groups = res.groups.map((g) => `${g.label ? `<p class="g-label">${esc(g.label)}</p>` : ''}${g.rows.map((row) => `
      <div class="row">
        <span class="lab">${esc(row.label)}</span>
        <span class="track"><span class="fill${row.accent ? ' acc' : ''}" style="width:${Math.min(100, (row.value / res.max) * 100).toFixed(1)}%"></span></span>
        <span class="val">${esc(row.value)}</span>
      </div>`).join('')}`).join('');
    return `<div class="chart"><h3>${esc(res.title)}</h3>${groups}${res.note ? `<p class="note">${esc(res.note)}</p>` : ''}</div>`;
  }).join('');
}

function entries(list, root = '') {
  return list.map((e) => {
    const ps = (e.papers || []).map(paperBySlug).filter(Boolean);
    return `<div class="entry">
    <div class="ehead"><h3>${esc(e.org)}</h3><span class="when">${esc(e.when)}</span></div>
    <div class="ehead sub"><span class="role">${esc(e.role)}</span><span class="muted">${esc(e.where)}</span></div>
    <ul>${e.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    ${ps.length ? `<p class="outputs"><span class="muted">Resulting work</span>${ps.map((p) => `<a href="${paperHref(p, root)}">${esc(p.short)}</a>`).join('')}</p>` : ''}
  </div>`;
  }).join('');
}

const awardList = (cls = '') =>
  `<ul class="awards${cls ? ' ' + cls : ''}">${awards.map((a) => `<li${a.featured ? ' class="featured"' : ''}><span class="yr">${esc(a.year)}</span><span><strong>${esc(a.name)}</strong><span class="muted">${esc(a.detail)}</span></span></li>`).join('')}</ul>`;

const portrait = (root, cls, sizes) => site.photo
  ? `<img class="${cls}" src="${root}assets/${esc(site.photo)}" srcset="${root}assets/${esc(site.photoSmall)} 600w, ${root}assets/${esc(site.photo)} 1000w" sizes="${sizes}" width="1000" height="1229" alt="${esc(site.name)} standing beside a research poster on Byzantine attacks against vertical federated learning">`
  : '';

const newsList = (root) => news.map((n) => {
  let text = esc(n.text);
  if (n.paper) {
    const p = paperBySlug(n.paper);
    const q = esc(`“${p.short}”`);
    text = text.replace(q, `<a href="${paperHref(p, root)}">${q}</a>`);
  }
  return `<li><time>${esc(n.date)}</time><span>${text}</span></li>`;
}).join('');

/* ---------------- pages ---------------- */
function home() {
  const root = '';
  const roles = site.roles.map((r) => `<li><span>${esc(r.title)}</span><span class="muted">${esc(r.org)}</span></li>`).join('');
  const agenda = thrusts.map((th) => {
    const ps = papers.filter((p) => p.thrust === th.id);
    return `<div class="thrust">
      <h3><a href="research.html#${th.id}">${esc(th.title)}</a></h3>
      <p>${esc(th.summary)}</p>
      <ul>${ps.map((p) => `<li><a href="${paperHref(p, root)}">${esc(p.short)}</a> <span class="t-status">${STATUS[p.status]}</span></li>`).join('')}</ul>
    </div>`;
  }).join('');
  const body = `
<section class="hero band">
  <div class="wrap">
    <div class="hero-text">
      <h1>${esc(site.name)}</h1>
      <p class="lede">${esc(site.lede)}</p>
      <p class="interests"><span class="muted">Research interests</span> ${site.interests.map((i) => `<span class="int">${esc(i)}</span>`).join('')}</p>
      ${site.highlight ? `<p class="honor"><b>${esc(site.highlight.title)}</b><span>${esc(site.highlight.text)}</span></p>` : ''}
      <ul class="roles">${roles}</ul>
      <div class="actions">
        <a class="btn" href="research.html">Explore my research</a>
        <a class="btn ghost" href="about.html">About me</a>
        <span class="quick">
          <a href="mailto:${esc(site.email)}">Email</a>
          ${ext(site.scholar, 'Google Scholar')}
          ${ext(site.github, 'GitHub')}
        </span>
      </div>
    </div>
    <figure class="hero-photo">
      ${portrait(root, 'photo', '(min-width: 940px) 520px, 92vw')}
      <figcaption>${esc(site.photoCaption)} <a href="${paperHref(papers[0], root)}">Read about the paper</a>.</figcaption>
    </figure>
  </div>
</section>

<section class="agenda band" aria-labelledby="agenda-h">
  <div class="wrap">
    <h2 id="agenda-h">Research agenda</h2>
    <p class="agenda-intro">${esc(site.statement[0])}</p>
    <div class="thrusts">${agenda}</div>
  </div>
</section>

<section class="band" aria-labelledby="pubs-h">
  <div class="wrap">
    <div class="sh"><h2 id="pubs-h">Publications and manuscripts</h2><a href="publications.html">All publications</a></div>
    <ol class="pubs">${sortedPapers().map((p) => pubItem(p, root)).join('')}</ol>
  </div>
</section>

<section class="band soft" aria-labelledby="about-h">
  <div class="wrap cols">
    <div>
      <h2 id="about-h">About</h2>
      <div class="prose"><p>${esc(site.bio[0])}</p></div>
      <p><a class="more" href="about.html">More about me</a></p>
    </div>
    <div>
      <h2>News</h2>
      <ol class="news">${newsList(root)}</ol>
    </div>
  </div>
</section>

<section class="band" aria-labelledby="hon-h">
  <div class="wrap">
    <div class="sh"><h2 id="hon-h">Honors and awards</h2></div>
    ${awardList()}
  </div>
</section>

<section class="contact band" id="contact" aria-labelledby="contact-h">
  <div class="wrap">
    <h2 id="contact-h">Contact</h2>
    <p>For research questions and collaborations, email is the best way to reach me.</p>
    <p><a class="email" href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    <p class="contact-links">${ext(site.scholar, 'Google Scholar')}${ext(site.github, 'GitHub')}<span class="muted">${esc(site.location)}</span></p>
  </div>
</section>`;
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    ...(site.siteUrl ? { url: site.siteUrl, image: abs(`assets/${site.photo}`) } : {}),
    email: `mailto:${site.email}`,
    jobTitle: 'Predoctoral Research Fellow',
    affiliation: [
      { '@type': 'Organization', name: 'Fatima Fellowship for Global AI Research' },
      { '@type': 'CollegeOrUniversity', name: 'BRAC University' },
    ],
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Bangladesh University of Engineering and Technology' },
    award: awards.map((a) => `${a.name} (${a.year})`),
    knowsAbout: [...site.interests, 'Federated learning', 'Adversarial machine learning', 'LLM agent security'],
    sameAs: [site.scholar, site.github],
  };
  return layout({ file: 'index.html', title: '', body, jsonld,
    search: 'Academic home page of a researcher in security and privacy of systems and trustworthy AI, opening with a photo of the researcher presenting a conference poster and a highlighted Generation Google Scholarship. Includes a research agenda, publications, news, awards and contact details in an editorial white, ink and ultramarine layout.' });
}

function researchPage() {
  const root = '';
  const sections = thrusts.map((th) => {
    const ps = papers.filter((p) => p.thrust === th.id);
    return `<section class="thrust-sec" id="${th.id}" aria-labelledby="${th.id}-h">
  <div class="thrust-head">
    <h2 id="${th.id}-h">${esc(th.title)}</h2>
    <p>${esc(th.summary)}</p>
  </div>
  <ol class="projects">${ps.map((p) => `<li>
    <a class="project" href="${paperHref(p, root)}">
      <span class="pmeta">${tag(p.status)}${p.venue ? `<span class="muted">${esc(p.venue)}</span>` : ''}</span>
      <span class="ptitle">${esc(p.title)}</span>
      <span class="ptldr">${esc(p.tldr)}</span>
      <span class="pmore">Abstract and details</span>
    </a>
  </li>`).join('')}</ol>
</section>`;
  }).join('');
  const body = `
<section class="phead band">
  <div class="wrap split">
    <div>
      <h1>Research</h1>
      <div class="prose lede-block">${site.statement.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      <p class="jump scroll">${thrusts.map((th) => `<a href="#${th.id}">${esc(th.title)}</a>`).join('')}</p>
    </div>
    <figure class="hero-fig">
      ${heroFig()}
      <figcaption>A single malicious party in vertical federated learning, the setting of my <a href="${paperHref(papers[0], root)}">AAAI-26 paper</a>.</figcaption>
    </figure>
  </div>
</section>
<div class="wrap research-body">${sections}</div>`;
  return layout({ file: 'research.html', title: 'Research', current: 'research', body,
    description: `Research by ${site.name}: Byzantine robustness in federated learning, security of LLM agent systems, and reliable reasoning in language models.`,
    search: 'Research overview page with a diagram of vertical federated learning under attack, grouping projects into three thrusts: Byzantine robustness in federated learning, security of LLM agent systems, and reliable reasoning in language models. Each project links to its own page with the abstract.' });
}

function publicationsPage() {
  const root = '';
  const groups = ORDER.map((st) => {
    const ps = papers.filter((p) => p.status === st);
    if (!ps.length) return '';
    const head = { published: 'Peer-reviewed', review: 'Under review', preprint: 'Preprints', progress: 'Work in progress' }[st];
    return `<section class="pub-group" aria-labelledby="g-${st}"><h2 id="g-${st}">${head}</h2><ol class="pubs">${ps.map((p) => pubItem(p, root, { bib: true })).join('')}</ol></section>`;
  }).join('');
  const body = `
<section class="phead band">
  <div class="wrap">
    <h1>Publications</h1>
    <p class="lede">Peer-reviewed papers, submissions under review and ongoing work. My name is in bold. My profile is also on ${ext(site.scholar, 'Google Scholar')}.</p>
  </div>
</section>
<div class="wrap pub-body">${groups}</div>`;
  return layout({ file: 'publications.html', title: 'Publications', current: 'publications', body,
    description: `Publications and manuscripts by ${site.name}.`,
    search: 'Publication list grouped into peer-reviewed papers, papers under review and work in progress, with authors, venues and links to abstracts, DOI and BibTeX.' });
}

function paperPage(p, i) {
  const root = '../';
  const th = thrustOf(p.thrust);
  const prev = papers[i - 1], next = papers[i + 1];
  const fig = figures[p.slug] ? `
<figure class="fig wide" id="figure">
  <div class="scroll fig-box">${figures[p.slug]()}</div>
  <figcaption>${esc(p.caption)}</figcaption>
</figure>` : '';
  const related = papers.filter((q) => q.thrust === p.thrust && q.slug !== p.slug);
  const body = `
<article>
<header class="phead band paper-head">
  <div class="wrap">
    <p class="crumbs"><a href="${root}research.html">Research</a><span aria-hidden="true">/</span><a href="${root}research.html#${th.id}">${esc(th.title)}</a></p>
    <p class="pmeta">${tag(p.status)}${p.venue ? `<span class="muted">${esc(p.venue)}</span>` : ''}</p>
    <h1>${esc(p.title)}</h1>
    <p class="authors big">${authors(p.authors)}</p>
    ${p.links.length || p.bib ? `<div class="actions">${p.links.map((l) => ext(l.href, l.label, 'btn')).join('')}${p.bib ? `<a class="btn ghost" href="#cite">Cite</a>` : ''}</div>` : ''}
  </div>
</header>
<div class="wrap paper">
  <div class="abstract">
    <h2>Abstract</h2>
    ${p.abstract.map((a) => `<p>${esc(a)}</p>`).join('')}
  </div>
  <aside class="notes" aria-label="Paper details">
    <dl>
      <dt>Status</dt><dd>${STATUS[p.status]}</dd>
      ${p.venue ? `<dt>Venue</dt><dd>${esc(p.venue)}${p.venueFull ? `<br><span class="muted">${esc(p.venueFull)}</span>` : ''}</dd>` : ''}
      <dt>Authors</dt><dd>${authors(p.authors)}</dd>
      <dt>Research thrust</dt><dd><a href="${root}research.html#${th.id}">${esc(th.title)}</a></dd>
      ${p.context ? `<dt>Context</dt><dd>${esc(p.context)}</dd>` : ''}
      <dt>Keywords</dt><dd><ul class="kw">${p.keywords.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></dd>
      ${related.length ? `<dt>Related work</dt><dd><ul class="rel">${related.map((q) => `<li><a href="${q.slug}.html">${esc(q.short)}</a></li>`).join('')}</ul></dd>` : ''}
    </dl>
  </aside>
</div>
<div class="wrap after">
  ${fig}
  ${p.results.length ? `<section class="results-sec" aria-labelledby="res-h"><h2 id="res-h">Results at a glance</h2><div class="results">${resultsBlock(p.results)}</div></section>` : ''}
  ${p.bib ? `<section id="cite" aria-labelledby="cite-h"><h2 id="cite-h">Cite</h2>
    <div class="code"><div class="ctop"><span>BibTeX</span><button type="button" class="copy" data-copy="bib">Copy</button></div><pre><code id="bib">${esc(p.bib)}</code></pre></div>
  </section>` : ''}
  <nav class="pager" aria-label="More research">
    ${prev ? `<a class="prev" href="${prev.slug}.html"><small>Previous</small>${esc(prev.short)}</a>` : '<span></span>'}
    ${next ? `<a class="next" href="${next.slug}.html"><small>Next</small>${esc(next.short)}</a>` : `<a class="next" href="${root}research.html"><small>Back to</small>All research</a>`}
  </nav>
</div>
</article>`;
  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: p.title,
    name: p.title,
    author: p.authors.map((a) => ({ '@type': 'Person', name: a === ME ? site.name : a })),
    abstract: p.abstract.join('\n\n'),
    keywords: p.keywords.join(', '),
    ...(p.status === 'published' ? { datePublished: String(p.year), isPartOf: p.venueFull } : {}),
    ...(p.links[0] ? { sameAs: p.links[0].href } : {}),
  };
  return layout({ file: `research/${p.slug}.html`, title: p.short, current: 'research', body, jsonld,
    description: p.tldr,
    search: `Research paper page with the full abstract, a schematic figure, key results and paper details: ${p.title}.` });
}

function experiencePage() {
  const body = `
<section class="phead band">
  <div class="wrap">
    <h1>Research experience</h1>
    <p class="lede">Where my research has been done, with whom, and what came out of it.</p>
  </div>
</section>
<div class="wrap sections">
  <section><h2>Research positions</h2><div>${entries(cv.research)}</div></section>
  <section><h2>Research skills</h2><div><dl class="skills">${cv.skills.map((s) => `<dt>${esc(s.label)}</dt><dd>${s.items.map(esc).join(', ')}</dd>`).join('')}</dl></div></section>
</div>`;
  return layout({ file: 'experience.html', title: 'Research experience', current: 'experience', body,
    description: `Research experience of ${site.name}: Fatima Fellowship, BUET and UIUC.`,
    search: 'Research experience page listing research positions with dates, supervisors, responsibilities and links to the resulting papers, followed by research skills. Classic academic layout with section titles in a left column.' });
}

function teachingPage() {
  const body = `
<section class="phead band">
  <div class="wrap">
    <h1>Teaching and service</h1>
    <p class="lede">${esc(teachingIntro)}</p>
  </div>
</section>
<div class="wrap sections">
  <section><h2>Teaching</h2><div>${entries(cv.teaching)}</div></section>
  <section><h2>Service and leadership</h2><div>${entries(cv.service)}</div></section>
</div>`;
  return layout({ file: 'teaching.html', title: 'Teaching and service', current: 'teaching', body,
    description: `Teaching and service of ${site.name}: Lecturer at BRAC University and United International University; IEEE Computer Society BUET chapter.`,
    search: 'Teaching and service page listing lecturer positions with courses taught, and student leadership in an IEEE Computer Society chapter. Classic academic layout with section titles in a left column.' });
}

function aboutPage() {
  const body = `
<section class="phead band">
  <div class="wrap about-head">
    <div>
      <h1>About</h1>
      <div class="prose lede-block">${site.bio.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
    </div>
    <figure class="about-photo">
      ${portrait('', 'photo', '(min-width: 940px) 380px, 92vw')}
      <figcaption>${esc(site.photoCaption)}</figcaption>
    </figure>
  </div>
</section>
<div class="wrap sections">
  <section><h2>Education</h2><div>${entries(cv.education)}</div></section>
  <section><h2>Honors and awards</h2><div>${awardList('compact')}</div></section>
  <section><h2>News</h2><div><ol class="news">${newsList('')}</ol></div></section>
  <section><h2>Selected coursework</h2><div><p>${cv.coursework.map(esc).join(', ')}.</p></div></section>
  <section id="contact"><h2>Contact</h2><div>
    <p><a class="email" href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    <p class="contact-links">${ext(site.scholar, 'Google Scholar')}${ext(site.github, 'GitHub')}<span class="muted">${esc(site.location)}</span></p>
  </div></section>
</div>`;
  return layout({ file: 'about.html', title: 'About', current: 'about', body,
    description: `About ${site.name}: background, education, honors and contact.`,
    search: 'About page with a biography beside a photo of the researcher presenting her poster, followed by education, honors and awards, news, coursework and contact details.' });
}

function notFound() {
  const body = `<section class="phead band"><div class="wrap"><h1>Page not found</h1><p class="lede">The page you were looking for does not exist or has moved.</p><div class="actions"><a class="btn" href="/">Go to the home page</a><a class="btn ghost" href="/research.html">Research</a></div></div></section>`;
  return layout({ file: '404.html', title: 'Page not found', body, search: 'Page-not-found message with links back to the home page and research.' })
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
