// Liste des pages à référencer. Un nouveau projet s'y ajoute tout seul.
// La version texte n'y est pas : elle renvoie vers le livre, qui a le même contenu.
import type { APIRoute } from 'astro';
import { projectsFor } from '@/data/projects';
import { homePath, projectPath } from '@/i18n/ui';

export const GET: APIRoute = async ({ site }) => {
  const { work, side } = await projectsFor('fr');
  const pages = [
    { fr: homePath('fr'), en: homePath('en') },
    ...[...work, ...side].map(({ slug }) => ({ fr: projectPath('fr', slug), en: projectPath('en', slug) })),
  ];
  const urls = pages.flatMap(({ fr, en }) => [fr, en]).map((href) => `  <url><loc>${new URL(href, site).href}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
