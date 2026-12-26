import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const dist = 'dist';
const siteUrl = (process.env.VITE_SITE_URL || '').replace(/\\/$/, '');
const noindex = (process.env.VITE_NOINDEX || 'true').toLowerCase() === 'true';
const imageUrl = siteUrl ? siteUrl + '/og-cover.svg' : '/og-cover.svg';

const pages = [
  { path:'/', title:'Un Random | Studio de production créative', description:'Studio de production indépendant : audiovisuel, design graphique, événementiel et création de contenu. Un interlocuteur pour concevoir et produire vos projets.', heading:'Produire mieux. Créer ensemble.', body:'Un Random réunit les talents, les idées et les moyens de production pour donner vie aux projets audiovisuels, visuels et événementiels.' },
  { path:'/services', title:'Nos expertises | Un Random', description:'Découvrez les expertises Un Random : production audiovisuelle, identité visuelle, graphisme, événementiel, marketing, streaming et création de contenu.', heading:'Nos expertises', body:'Des expertises complémentaires, réunies autour de la production. Du cadrage du besoin à la livraison, les compétences sont réunies autour d’un interlocuteur.' },
  { path:'/audiovisuel', title:'Production audiovisuelle | Un Random', description:'Production audiovisuelle pour marques, entreprises et événements : captation, réalisation, photographie, montage et post-production.', heading:'Production audiovisuelle', body:'De la préparation à la post-production, nous construisons des formats vidéo et photo adaptés à votre message, votre public et vos contraintes.' },
  { path:'/graphisme', title:'Graphisme & identité visuelle | Un Random', description:'Graphisme et identité visuelle : direction artistique, branding, supports digitaux et print, motion design et contenus de marque.', heading:'Graphisme & design', body:'Une identité visuelle doit être reconnaissable, cohérente et utilisable. Nous concevons des systèmes graphiques qui vivent sur vos supports.' },
  { path:'/evenementiel', title:'Production événementielle | Un Random', description:'Production événementielle : préparation, coordination, couverture photo et vidéo, activation et contenus après événement.', heading:'Production événementielle', body:'Un événement demande une préparation claire et une exécution maîtrisée. Nous réunissons les compétences utiles autour de votre production.' },
  { path:'/marketing', title:'Marketing & communication | Un Random', description:'Marketing et communication : stratégie de contenu, réseaux sociaux, campagnes créatives et accompagnement de visibilité.', heading:'Marketing & communication', body:'La communication relie votre stratégie à des contenus concrets. Nous travaillons les messages, les formats et leur diffusion.' },
  { path:'/creation', title:'Création de contenu | Un Random', description:'Création de contenu pour marques et créateurs : formats courts, UGC, photographie, vidéo et déclinaisons pour les plateformes.', heading:'Création de contenu', body:'Des contenus pensés pour le format, la plateforme et la personne qui les regarde. Du brief à la livraison des déclinaisons.' },
  { path:'/streaming', title:'Streaming & live | Un Random', description:'Streaming et live : réalisation multicaméra, captation, diffusion en direct, régie et contenus de replay.', heading:'Streaming & live', body:'Une diffusion en direct repose sur une chaîne technique fiable et une réalisation lisible. Le dispositif est dimensionné selon votre format.' },
  { path:'/portfolio', title:'Réalisations & portfolio | Un Random', description:'Découvrez une sélection de projets, de productions audiovisuelles, de créations graphiques et de collaborations signées Un Random.', heading:'Projets sélectionnés', body:'Une sélection de productions, de collaborations et de projets. Les réalisations publiées sont alimentées depuis le réseau Un Random.' },
  { path:'/collaborateurs', title:'Collaborateurs & talents | Un Random', description:'Découvrez le réseau Un Random : créateurs, photographes, vidéastes, designers, techniciens et partenaires de production.', heading:'Un réseau, plusieurs savoir-faire.', body:'Créateurs, techniciens et partenaires réunis dans un même réseau. Les profils et liens publics sont gérés depuis le système interne.' },
  { path:'/evenements', title:'Événements | Un Random', description:'Retrouvez les événements couverts ou annoncés par Un Random et proposez une prochaine date au réseau.', heading:'Sur le terrain', body:'Nos prochaines dates et les événements couverts par le réseau. Les informations publiées sont alimentées depuis GPT-CRM.' },
  { path:'/contact', title:'Contact & demande de devis | Un Random', description:'Présentez votre projet à Un Random : demande de devis, contact professionnel, candidature ou suggestion événementielle.', heading:'Parlons de votre projet.', body:'Un brief, une idée ou un besoin précis : le premier échange commence ici. Décrivez le périmètre, le calendrier et les livrables attendus.' }
];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const setMeta = (html, attr, key, value) => {
  const pattern = new RegExp('<meta\\s+' + attr + '="' + key.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&') + '"\\s+content="[^"]*"\\s*\\/? >'.replace('\\/? ', '\\/?'));
  const tag = '<meta ' + attr + '="' + key + '" content="' + escapeHtml(value) + '" />';
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace('</head>', '    ' + tag + '\\n  </head>');
};
const staticIndex = await readFile(join(dist, 'index.html'), 'utf8');

for (const page of pages) {
  let html = staticIndex;
  html = html.replace(/<title>[^<]*<\\/title>/, '<title>' + escapeHtml(page.title) + '</title>');
  html = setMeta(html, 'name', 'description', page.description);
  html = setMeta(html, 'name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');
  html = setMeta(html, 'property', 'og:title', page.title);
  html = setMeta(html, 'property', 'og:description', page.description);
  html = setMeta(html, 'property', 'og:image', imageUrl);
  html = setMeta(html, 'name', 'twitter:title', page.title);
  html = setMeta(html, 'name', 'twitter:description', page.description);
  html = setMeta(html, 'name', 'twitter:image', imageUrl);

  if (siteUrl) {
    const canonical = '<link rel="canonical" href="' + escapeHtml(siteUrl + page.path) + '" />';
    if (/<link\\s+rel="canonical"/.test(html)) html = html.replace(/<link\\s+rel="canonical"[^>]*\\/? >/,'    ' + canonical);
    else html = html.replace('</head>', '    ' + canonical + '\\n  </head>');
  }

  const jsonLd = {
    '@context':'https://schema.org',
    '@type':'WebPage',
    name:page.title,
    description:page.description,
    inLanguage:'fr-FR',
    ...(siteUrl ? {url:siteUrl + page.path} : {}),
    isPartOf:{'@type':'WebSite',name:'Un Random',...(siteUrl?{url:siteUrl}:{})}
  };
  const ldTag = '<script id="unrandom-prerender-jsonld" type="application/ld+json">' + JSON.stringify(jsonLd).replace(/</g,'\\u003c') + '</script>';
  if (html.includes('id="unrandom-jsonld"')) html = html.replace(/<script id="unrandom-jsonld"[^>]*>[\\s\\S]*?<\\/script>/, ldTag);
  else html = html.replace('</head>', '    ' + ldTag + '\\n  </head>');

  const fallback = '<main id="seo-fallback" class="seo-fallback"><p>UN RANDOM / STUDIO DE PRODUCTION</p><h1>' + escapeHtml(page.heading) + '</h1><p>' + escapeHtml(page.body) + '</p><p><a href="/contact">Présenter un projet</a></p></main>';
  html = html.replace('<div id="root"></div>', '<div id="root">' + fallback + '</div>');

  const file = page.path === '/' ? join(dist, 'index.html') : join(dist, page.path.slice(1), 'index.html');
  await mkdir(dirname(file), {recursive:true});
  await writeFile(file, html, 'utf8');
}

const robots = noindex
  ? 'User-agent: *\\nDisallow: /\\n'
  : 'User-agent: *\\nAllow: /\\n\\nSitemap: ' + (siteUrl || 'https://unrandom.fr') + '/sitemap.xml\\n';
await writeFile(join(dist, 'robots.txt'), robots, 'utf8');

if (!noindex && siteUrl) {
  const entries = pages.map((p) => '  <url><loc>' + escapeHtml(siteUrl + p.path) + '</loc></url>').join('\\n');
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n' + entries + '\\n</urlset>\\n';
  await writeFile(join(dist, 'sitemap.xml'), sitemap, 'utf8');
}

console.log('Prerendered ' + pages.length + ' routes (' + (noindex ? 'noindex' : 'index') + ').');
