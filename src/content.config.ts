import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Un projet = un fichier Markdown par langue : src/content/projects/<fr|en>/<slug>.md
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    period: z.string(),
    context: z.string(),
    stack: z.array(z.string()),
    repo: z.string().url().optional(),
    // Lien pour voir le travail en action (démo, tableau de bord, vidéo…), seulement s'il existe vraiment
    demo: z.string().url().optional(),
    demoLabel: z.string().optional(),
    kind: z.enum(['data', 'perso']).default('data'),
    order: z.number(),
    featured: z.boolean().default(false),
    diagram: z.string().optional(),
  }),
});

export const collections = { projects };
