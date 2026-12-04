# Tests manuels — HUMANITY 2046

Checklist de test manuel pour le site final. À exécuter sur `npm run dev`
(ou `npm run build && npm run preview`) avant la recette.

## Données

- [ ] `node scripts/validate-data.js` passe sans erreur.
- [ ] `src/data/achievements.json` contient 30 entrées, IDs uniques (`xxx-000`).
- [ ] Chaque entrée a les 8 champs : `id`, `title`, `year`, `category`,
      `description`, `impact`, `image`, `type`.
- [ ] `category` ∈ {sciences-technologies, medecine-sante, environnement,
      exploration-spatiale, societe-culture-education}.
- [ ] `type` ∈ {historique, projection} ; historique ≤ 2026, projection ≥ 2027.
- [ ] `src/data/sources.json` couvre les 20 IDs historiques avec des URLs ;
      les projections ont `"source": "fiction"`.

## Page d'accueil

- [ ] La page d'accueil s'affiche sans erreur console.
- [ ] Les visuels/hero et les éventuelles cartes mises en avant chargent.
- [ ] Les liens vers les salles et la galerie fonctionnent.

## Salles (RoomsPage)

- [ ] Les 5 salles/catégories s'affichent avec leurs libellés.
- [ ] Chaque salle liste les bonnes entrées (6 par catégorie).
- [ ] Les entrées « projection » sont visuellement distinguées (badge, style…).

## Galerie (GalleryPage)

- [ ] Chaque carte affiche image, titre, année, catégorie.
- [ ] Les 30 images `/images/<id>.webp` se chargent (pas de 404, pas d'image cassée).
- [ ] Le clic sur une carte mène à la page détail (`/realisation/:id`).

## Page détail (AchievementDetails)

- [ ] Titre, année, catégorie, description, impact et image s'affichent.
- [ ] Pour une entrée `projection`, le libellé « imaginaire » est visible
      (description ou badge dédié).
- [ ] Le lien retour vers la galerie/chronologie fonctionne.
- [ ] Un ID inconnu affiche un état d'erreur propre (pas de crash).

## Chronologie (TimelinePage)

- [ ] Les 30 entrées sont triées par année croissante (2006 → 2046).
- [ ] Le filtre par catégorie ne montre que les entrées de cette catégorie.
- [ ] Le filtre par type (historique / projection) fonctionne.
- [ ] Les entrées 2027-2046 sont regroupées ou marquées comme « futur ».

## Recherche

- [ ] Rechercher « Higgs », « CRISPR », « Mars »… remonte les bonnes entrées.
- [ ] Une recherche sans résultat affiche un message approprié.
- [ ] Les accents et la casse n'empêchent pas la recherche.

## Responsive / mobile

- [ ] Navigation utilisable sur mobile (menu hamburger ou équivalent).
- [ ] Grilles de cartes : 1 colonne sur petit écran, 2-3 sur tablette, 4 sur desktop.
- [ ] Images non déformées ; texte lisible sans zoom.
- [ ] Page détail lisible sur mobile.

## Accessibilité rapide

- [ ] Images avec `alt` (titre de la réalisation).
- [ ] Contrastes de texte suffisants sur les fonds colorés.
- [ ] Navigation au clavier possible sur les filtres et cartes.
