export const languages = { fr: 'Français', en: 'English' } as const;
export type Lang = keyof typeof languages;

export const ui = {
  fr: {
    'meta.title': 'Titouan Conte-Devolx · Ingénieur data et IA',
    'meta.description': "Portfolio de Titouan Conte-Devolx, ingénieur data et IA diplômé d'ESIEE Paris : data engineering (dbt, Dagster), machine learning, RAG.",
    'nav.work': 'Travaux',
    'nav.about': 'À propos',
    'nav.path': 'Parcours',
    'nav.contact': 'Contact',
    'nav.switch': 'English',
    'nav.menu': 'Ouvrir le menu',
    'hero.title': ['Mesurer deux fois,', 'déployer une fois.'],
    'hero.lead': "Ingénieur data et IA, diplômé d'ESIEE Paris. Le même soin pour un modèle que pour un meuble : on prend les mesures, on assemble, on vérifie que ça tient.",
    'hero.status': 'Disponible début janvier 2027 · mobile partout en France',
    'hero.cta': 'Voir les projets',
    'work.title': "Sur l'établi",
    'work.lead': 'Les projets data et IA, du plus récent au plus ancien. Chaque fiche dit le problème, ce que j’ai fait et ce qui a changé.',
    'side.title': 'À côté de la data',
    'side.lead': 'Des projets perso où je mesure, je modélise et je vérifie avant de construire.',
    'project.back': 'Tous les projets',
    'project.code': 'Voir le code',
    'project.demo': 'Voir en action',
    'project.stack': 'Outils',
    'project.context': 'Cadre',
    'about.title': 'À propos',
    'path.title': 'Parcours',
    'skills.title': 'Compétences',
    'contact.title': 'On en parle ?',
    'contact.lead': "Je cherche un CDI en data science, data engineering, IA générative ou conseil data, disponible début janvier 2027 et mobile partout en France. Le plus simple est de m'écrire.",
    'contact.email': 'M’écrire',
    'contact.cv': 'Télécharger mon CV',
    'contact.copy': 'Copier l’adresse',
    'contact.copied': 'Adresse copiée',
    'footer': 'Site fait main avec Astro, hébergé sur GitHub Pages.',
  },
  en: {
    'meta.title': 'Titouan Conte-Devolx · Data and AI engineer',
    'meta.description': 'Portfolio of Titouan Conte-Devolx, data and AI engineer from ESIEE Paris: data engineering (dbt, Dagster), machine learning, RAG.',
    'nav.work': 'Work',
    'nav.about': 'About',
    'nav.path': 'Background',
    'nav.contact': 'Contact',
    'nav.switch': 'Français',
    'nav.menu': 'Open menu',
    'hero.title': ['Measure twice,', 'deploy once.'],
    'hero.lead': 'Data and AI engineer, ESIEE Paris graduate. I treat a model the way I treat a piece of furniture: take the measurements, put it together, check that it holds.',
    'hero.status': 'Available from early January 2027 · open to any location in France',
    'hero.cta': 'See the projects',
    'work.title': 'On the workbench',
    'work.lead': 'Data and AI projects, most recent first. Each one says the problem, what I did and what changed.',
    'side.title': 'Beside the data',
    'side.lead': 'Personal projects where I measure, model and check before I build.',
    'project.back': 'All projects',
    'project.code': 'View the code',
    'project.demo': 'See it live',
    'project.stack': 'Tools',
    'project.context': 'Context',
    'about.title': 'About',
    'path.title': 'Background',
    'skills.title': 'Skills',
    'contact.title': "Let's talk",
    'contact.lead': "I'm looking for a permanent role in data science, data engineering, generative AI or data consulting, available from early January 2027 and open to any location in France. The easiest way is to email me.",
    'contact.email': 'Email me',
    'contact.cv': 'Download my CV',
    'contact.copy': 'Copy address',
    'contact.copied': 'Copied',
    'footer': 'Hand-built with Astro, hosted on GitHub Pages.',
  },
} as const;

export function t(lang: Lang) {
  return <K extends keyof (typeof ui)['fr']>(key: K) => ui[lang][key];
}

export const projectPath = (lang: Lang, slug: string) =>
  lang === 'fr' ? `/projets/${slug}/` : `/en/projects/${slug}/`;
export const homePath = (lang: Lang) => (lang === 'fr' ? '/' : '/en/');
