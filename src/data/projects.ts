import { getCollection } from 'astro:content';
import { projectPath, type Lang } from '@/i18n/ui';
import { missingProjectFiles } from './project-validation';

/** Les projets d'une langue, triés et rangés par famille, avec leur slug et l'adresse de leur fiche */
export async function projectsFor(lang: Lang) {
  const entries = await getCollection('projects');
  const missing = missingProjectFiles(entries.map((entry) => entry.id));
  if (missing.length) throw new Error(`Projet traduit manquant : ${missing.join(', ')}`);
  const all = entries.filter((entry) => entry.id.startsWith(`${lang}/`)).sort((a, b) => a.data.order - b.data.order)
    .map((entry) => { const slug = entry.id.slice(3); return { slug, href: projectPath(lang, slug), data: entry.data, entry } });
  return { work: all.filter((p) => p.data.kind === 'data'), side: all.filter((p) => p.data.kind === 'perso') };
}

export async function projectPaths(lang: Lang) {
  const { work, side } = await projectsFor(lang);
  return [...work, ...side].map(({ slug, entry }) => ({ params: { slug }, props: { entry } }));
}
