# Portfolio de Titouan Conte-Devolx

Site statique bilingue (français / anglais) fait avec [Astro](https://astro.build), Tailwind CSS et un composant shadcn/ui (le menu mobile). Publié sur GitHub Pages à chaque push sur `main`.

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # génère dist/
```

## Ajouter un projet

1. Copie un fichier existant de `src/content/projects/fr/` et renomme-le, par exemple `mon-projet.md`.
2. Remplis l'en-tête :

   ```yaml
   ---
   title: "Titre qui dit ce que fait le projet"
   summary: "Une phrase."
   period: "Mars 2027"
   context: "Projet perso, seul"
   stack: ["Python", "FastAPI"]
   kind: data        # data = « Sur l'établi », perso = « À côté de la data »
   order: 1          # 1 = en haut de la liste
   repo: https://github.com/titxuancdx/mon-projet   # facultatif
   ---
   ```

3. Écris le corps en trois parties : `## Le problème`, `## Ce que j'ai fait`, `## Ce que ça a changé`.
4. Fais la même chose en anglais dans `src/content/projects/en/`, **avec le même nom de fichier**.
5. Pousse sur `main` : le site se met à jour tout seul en une minute environ.

## Où sont les autres textes

- Titres, boutons, menus : `src/i18n/ui.ts`
- À propos, parcours, compétences, liens : `src/data/profile.ts`
- Couleurs et polices : `src/styles/global.css` (bloc `@theme`)

## Photo d'ouverture

Dépose la photo dans `public/photos/hero.jpg`, puis remplace le fond uni de la première section dans `src/components/Home.astro`.
