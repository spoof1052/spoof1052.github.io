# Portfolio de Titouan Conte-Devolx

Site statique bilingue (français / anglais) fait avec [Astro](https://astro.build) et Tailwind CSS, sans framework côté navigateur : seul le livre 3D charge du JavaScript (three.js). Publié sur GitHub Pages à chaque push sur `main`.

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

## La page d'accueil en livre 3D

La page d'accueil (`/` et `/en/`) est un livre qu'on feuillette : couverture, sommaire, à propos, une page par projet, parcours, compétences et contact. Il se remplit tout seul à partir des projets Markdown et de `src/data/profile.ts` : un nouveau projet ajoute une page.

- Le modèle 3D (plats toilés, dos, tranches, pages courbes, onglets, signet, table) est construit en code dans `src/scripts/book-model.ts` ; ses dimensions sont des constantes en tête de fichier.
- La texture de chêne `public/livre/chene.webp` est fabriquée par `python3 scripts/texture-table.py`.
- La souplesse des pages est une petite simulation de papier dans `src/scripts/book-paper.ts` : raideur, poids, air et durée du geste sont des constantes en tête de fichier.
- La position de lecture, les feuilles à tourner et les trajets sont gérés par `src/scripts/book-position.ts` ; lance `npm test` pour vérifier ses transitions.
- Les pages, leur dessin, les zones et les marque-pages : `src/scripts/book-pages.ts`. Chaque projet a son affiche dans `public/livre/affiches/`, un SVG de 1024 × 540 qui porte le nom de sa fiche ; un projet sans affiche reçoit un motif par défaut. Les outils de dessin partagés : `src/scripts/book-draw.ts`. La caméra et la navigation (three.js) restent dans `src/scripts/book.ts`.
- L’état et la préparation des textures de pages : `src/scripts/book-textures.ts`.
- La page qui l'accueille : `src/components/Book.astro`. Les textes propres au livre (marque-pages, boutons) sont dans `bookText`, dans `src/i18n/ui.ts`.
- « Lire la fiche » détache la page du livre, qui remplit l'écran et devient la fiche (`takeOff` et `flap` dans `book.ts`, arrivée dans `global.css`, classe `.from-book`). Au retour, la feuille se repose dans le livre. L'effet est coupé si l'appareil demande moins d'animations.
- L'ancienne page d'accueil reste disponible en version texte : `/classique/` et `/en/classic/`. Le livre y renvoie si l'appareil ne sait pas afficher la 3D.
- Liens directs vers une page du livre : `/#travaux`, `/#a-propos`, `/#parcours`, `/#competences`, `/#contact`, ou `/#<nom-du-projet>` (par exemple `/#menuiserie`).

## Où sont les autres textes

- Titres, boutons, menus : `src/i18n/ui.ts`
- À propos, parcours, compétences, liens : `src/data/profile.ts`
- Couleurs et polices : `src/styles/global.css` (bloc `@theme`)

## Référencement (Google, Bing)

- Titre, description, adresse de référence, langues et fiche « personne » (schema.org) : `src/components/Seo.astro`.
- `/sitemap.xml` et `/robots.txt` sont générés à chaque construction ; un nouveau projet s'ajoute tout seul.
- La version texte désigne le livre comme page à référencer, pour que les deux ne se concurrencent pas.

## Photo d'ouverture

Dépose la photo dans `public/photos/hero.jpg`, puis remplace le fond uni de la première section dans `src/components/Home.astro`.
