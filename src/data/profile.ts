import type { Lang } from '@/i18n/ui';

export const links = {
  github: 'https://github.com/spoof1052',
  linkedin: 'https://www.linkedin.com/in/titouan-conte-devolx-63a275285/',
  cv: { fr: '/cv/CV_Titouan_Conte-Devolx.pdf', en: '/cv/CV_Titouan_Conte-Devolx_EN.pdf' },
  // L'adresse est assemblée au clic pour la cacher aux robots.
  emailUser: 'titouan.conte.devolx',
  emailDomain: 'gmail.com',
};

export const about: Record<Lang, string[]> = {
  fr: [
    "Je suis ingénieur diplômé d'ESIEE Paris, spécialisé en science des données et en intelligence artificielle. Ce qui m'intéresse, c'est le moment où un modèle quitte le notebook et sert à quelqu'un.",
    "Chez Bouygues Telecom Entreprises, j'ai suivi un cas d'usage de bout en bout : ateliers avec les équipes métier, préparation de 12 mois de tickets, modèle prédictif, puis tableaux de bord et recommandations pour le comité de direction.",
    "J'utilise au quotidien l'IA générative et les outils agentiques comme Claude et Claude Code. J'ai passé un semestre en Corée du Sud et dix mois en Australie, et je travaille aussi bien en français qu'en anglais.",
    'En dehors du code : basket en club, photo, menuiserie et cuisine du monde.',
  ],
  en: [
    "I'm an engineer from ESIEE Paris, specialised in data science and artificial intelligence. What I care about is the moment a model leaves the notebook and starts helping someone.",
    'At Bouygues Telecom Entreprises I owned a use case end to end: workshops with business teams, cleaning 12 months of support tickets, a predictive model, then dashboards and recommendations for the executive committee.',
    'I use generative AI and agentic tools such as Claude and Claude Code every day. I spent a semester in South Korea and ten months in Australia, and I work as comfortably in English as in French.',
    'Away from the keyboard: club basketball, photography, woodworking and cooking food from everywhere.',
  ],
};

type Step = { when: string; title: string; text: string };
export const path: Record<Lang, Step[]> = {
  fr: [
    { when: 'Nov. 2025 – sept. 2026', title: 'Australie, immersion de 10 mois', text: 'Travail en restauration et en logistique chez un caviste, en anglais au quotidien. Anglais professionnel courant (TOEIC 920).' },
    { when: 'Févr. – août 2025', title: 'Bouygues Telecom Entreprises', text: 'Stage data analyst et conseil. Modèle prédictif pour le SAV, tableaux de bord pour 3 équipes, recommandations au comité de direction.' },
    { when: 'Févr. – juin 2024', title: 'Ajou University, Corée du Sud', text: "Semestre d'échange, tous les cours en anglais." },
    { when: 'Été 2022', title: 'ESIEE Paris, stage R&D', text: 'Programme NeuroDiam : structuration et analyse de données expérimentales avec 3 doctorants.' },
    { when: '2020 – 2025', title: "ESIEE Paris, diplôme d'ingénieur", text: 'Science des données et IA : machine learning, deep learning, big data, Scala et Python, initiation à la cybersécurité.' },
  ],
  en: [
    { when: 'Nov 2025 – Sep 2026', title: 'Australia, 10-month immersion', text: 'Worked in hospitality and logistics for a spirits retailer, fully in English. Fluent professional English (TOEIC 920).' },
    { when: 'Feb – Aug 2025', title: 'Bouygues Telecom Entreprises', text: 'Data analyst and consulting intern. Built a predictive model for customer support, dashboards for 3 teams, recommendations to the executive committee.' },
    { when: 'Feb – Jun 2024', title: 'Ajou University, South Korea', text: 'Exchange semester, all courses taught in English.' },
    { when: 'Summer 2022', title: 'ESIEE Paris, R&D internship', text: 'NeuroDiam programme: structured and analysed experimental data with 3 PhD students.' },
    { when: '2020 – 2025', title: 'ESIEE Paris, engineering degree', text: 'Data science and AI: machine learning, deep learning, big data, Scala and Python, intro to cybersecurity.' },
  ],
};

type Skill = { label: string; tools: string };
export const skills: Record<Lang, Skill[]> = {
  fr: [
    { label: "Construire avec l'IA générative", tools: 'LLM, RAG, recherche hybride, évaluation, agents, Claude, Claude Code' },
    { label: 'Modéliser et prédire', tools: 'Python, Scikit-learn, gradient boosting, TensorFlow, Pandas, NumPy, R' },
    { label: 'Construire des pipelines de données', tools: 'SQL, dbt, DuckDB, Dagster, Parquet, tests et qualité des données, ELT' },
    { label: 'Stocker et chercher', tools: 'PostgreSQL, MongoDB, Elasticsearch, Scrapy, Spark, Scala' },
    { label: 'Mettre en service', tools: 'FastAPI, Flask, API REST, JWT, Docker, Git, GitHub Actions (CI/CD)' },
    { label: 'Faire parler les chiffres', tools: 'Power BI, Tableau, Dash, Matplotlib' },
    { label: 'Travailler avec les métiers', tools: 'Ateliers de cadrage, recommandations, Agile, Scrum, Jira' },
    { label: 'Langues', tools: 'Français natif, anglais courant (TOEIC 920), espagnol B1' },
  ],
  en: [
    { label: 'Building with generative AI', tools: 'LLMs, RAG, hybrid search, evaluation, agents, Claude, Claude Code' },
    { label: 'Modelling and prediction', tools: 'Python, Scikit-learn, gradient boosting, TensorFlow, Pandas, NumPy, R' },
    { label: 'Building data pipelines', tools: 'SQL, dbt, DuckDB, Dagster, Parquet, data testing and quality, ELT' },
    { label: 'Storing and searching', tools: 'PostgreSQL, MongoDB, Elasticsearch, Scrapy, Spark, Scala' },
    { label: 'Shipping', tools: 'FastAPI, Flask, REST APIs, JWT, Docker, Git, GitHub Actions (CI/CD)' },
    { label: 'Making numbers talk', tools: 'Power BI, Tableau, Dash, Matplotlib' },
    { label: 'Working with business teams', tools: 'Scoping workshops, recommendations, Agile, Scrum, Jira' },
    { label: 'Languages', tools: 'French (native), English (fluent, TOEIC 920), Spanish (B1)' },
  ],
};
export const coursework: Record<Lang, string> = {
  fr: 'Vus en cours : Hadoop, Kafka, cloud AWS, Azure et GCP.',
  en: 'Covered in coursework: Hadoop, Kafka, AWS, Azure and GCP.',
};
