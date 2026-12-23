export function missingProjectFiles(ids: string[]) {
  return ids.flatMap((id) => {
    const [lang, slug] = id.split('/');
    const otherLang = lang === 'fr' ? 'en' : 'fr';
    return ids.includes(`${otherLang}/${slug}`) ? [] : [`src/content/projects/${otherLang}/${slug}.md`];
  }).filter((path, index, paths) => paths.indexOf(path) === index);
}
