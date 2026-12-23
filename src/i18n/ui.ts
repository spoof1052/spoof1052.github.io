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
    'hero.title': ["Ce que j'ai construit", "jusqu'ici"],
    'hero.lead': "Ingénieur diplômé d'ESIEE Paris, je travaille sur des pipelines de données, du machine learning et de l'IA générative. Je rentre de dix mois en Australie et je cherche un CDI en France.",
    'hero.status': 'Disponible début janvier 2027 · mobile partout en France',
    'hero.cta': 'Voir les projets',
    'work.title': "Sur l'établi",
    'work.lead': "Mes projets data et IA, du plus récent au plus ancien : le problème de départ, ce que j'ai fait et ce que ça a donné.",
    'side.title': 'À côté de la data',
    'side.lead': "Mes projets perso : un serveur, des meubles et de la guitare.",
    'project.back': 'Tous les projets',
    'project.code': 'Voir le code',
    'project.demo': 'Voir en action',
    'project.stack': 'Outils',
    'project.context': 'Cadre',
    'about.title': 'À propos',
    'path.title': 'Parcours',
    'skills.title': 'Compétences',
    'contact.title': 'On en parle ?',
    'contact.lead': "Je cherche un CDI en data science, data engineering, IA générative ou conseil data. Je suis disponible début janvier 2027, partout en France. Le plus simple, c'est de m'envoyer un mail.",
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
    'hero.title': ["What I've built", 'so far'],
    'hero.lead': "I'm an engineer from ESIEE Paris, working on data pipelines, machine learning and generative AI. I'm just back from ten months in Australia and looking for a permanent job in France.",
    'hero.status': 'Available from early January 2027 · open to any location in France',
    'hero.cta': 'See the projects',
    'work.title': 'On the workbench',
    'work.lead': "My data and AI projects, newest first: the problem, what I did and how it turned out.",
    'side.title': 'Beside the data',
    'side.lead': "My personal projects: a server, some furniture and a bit of guitar.",
    'project.back': 'All projects',
    'project.code': 'View the code',
    'project.demo': 'See it live',
    'project.stack': 'Tools',
    'project.context': 'Context',
    'about.title': 'About',
    'path.title': 'Background',
    'skills.title': 'Skills',
    'contact.title': "Let's talk",
    'contact.lead': "I'm looking for a permanent job in data science, data engineering, generative AI or data consulting. I'm available from early January 2027, anywhere in France. The easiest way to reach me is by email.",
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

// Textes du livre 3D de la page d'accueil
export const bookText = {
  fr: {
    cover: 'Couverture', coverKicker: 'Portfolio · Data et IA', coverRole: "Ingénieur data et IA, diplômé d'ESIEE Paris.",
    open: 'Ouvrir le livre', toc: 'Sommaire', about: ui.fr['about.title'], aboutTitle: 'Moi, en quelques lignes', work: ui.fr['work.title'], side: ui.fr['side.title'],
    projectShort: 'Projet', path: ui.fr['path.title'], skills: ui.fr['skills.title'], cvKicker: 'CV', contact: 'Contact', contactTitle: ui.fr['contact.title'],
    read: 'Lire la fiche', code: 'Code', demo: 'Démo', email: ui.fr['contact.email'], cv: 'CV (PDF)', notes: 'Notes', end: 'Fin',
    thanks: "Merci d'avoir feuilleté.", tabWork: 'Projets', tabSide: 'Perso', tabCv: 'CV', tabContact: 'Contact',
    classic: 'Version texte', classicNote: 'Tout le portfolio existe aussi en version texte, plus simple à lire sur petit écran →',
    prev: 'Page précédente', next: 'Page suivante', loading: 'Ouverture du livre…',
    hint: 'Glisse les pages, clique sur un marque-page ou utilise les flèches du clavier.',
    stage: 'Portfolio en forme de livre : flèches gauche et droite pour tourner les pages',
  },
  en: {
    cover: 'Cover', coverKicker: 'Portfolio · Data and AI', coverRole: 'Data and AI engineer, ESIEE Paris graduate.',
    open: 'Open the book', toc: 'Contents', about: ui.en['about.title'], aboutTitle: 'A few lines about me', work: ui.en['work.title'], side: ui.en['side.title'],
    projectShort: 'Project', path: ui.en['path.title'], skills: ui.en['skills.title'], cvKicker: 'CV', contact: 'Contact', contactTitle: ui.en['contact.title'],
    read: 'Read more', code: 'Code', demo: 'Demo', email: ui.en['contact.email'], cv: 'CV (PDF)', notes: 'Notes', end: 'The end',
    thanks: 'Thanks for reading.', tabWork: 'Work', tabSide: 'Side', tabCv: 'CV', tabContact: 'Contact',
    classic: 'Text version', classicNote: 'The whole portfolio also exists as a plain text page, easier to read on a small screen →',
    prev: 'Previous page', next: 'Next page', loading: 'Opening the book…',
    hint: 'Drag the pages, click a bookmark or use the arrow keys.',
    stage: 'Portfolio shaped like a book: left and right arrow keys turn the pages',
  },
} as const;

export const classicPath = (lang: Lang) => (lang === 'fr' ? '/classique/' : '/en/classic/');
