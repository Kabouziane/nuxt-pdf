# Dossier technique - `nuxt-pdf`

Date: 17 mai 2026  
Statut: cadrage technique v0.1  
Produit: librairie Nuxt pour visualiser, créer, éditer, annoter et générer des PDF

## 0. Politique gratuit/open source

La version publique de `nuxt-pdf` doit rester gratuite et open source.

Règles retenues pour le coeur de la librairie:

- licence du projet: MIT;
- dépendances runtime autorisées: MIT, Apache-2.0, BSD, ISC ou équivalent permissif;
- aucun SDK PDF propriétaire dans le coeur;
- aucun service SaaS obligatoire;
- aucune dépendance payante ou usage-metered pour viewer, édition par overlays et génération structurée;
- les fonctions enterprise éventuelles doivent rester des adaptateurs optionnels.

Stack coeur v0.1:

- Nuxt/Vue: MIT;
- PDF.js / `pdfjs-dist`: Apache-2.0;
- `pdf-lib`: MIT.

Les moteurs comme Tiptap Pro, Browserless, services OCR/signature/PDF-A payants ou SDK PDF commerciaux sont exclus du coeur.

## 1. Résumé

`nuxt-pdf` est une librairie Nuxt destinée à fournir une expérience PDF complète dans les applications Vue/Nuxt modernes:

- visualisation haute qualité de PDF existants;
- génération de PDF depuis des templates HTML/CSS, des données structurées ou des compositions graphiques;
- éditeur visuel avec insertion de texte, images, signatures, formes, annotations et champs;
- prévisualisation temps réel avant export;
- API serveur Nitro pour produire, fusionner, tamponner, signer ou optimiser des PDF;
- composants Vue prêts à l'emploi et composables bas niveau pour créer des interfaces sur mesure.

Le coeur du produit repose sur une séparation stricte entre:

- le rendu PDF, basé sur PDF.js;
- l'édition visuelle, basée sur des calques d'overlay sérialisables;
- la génération documentaire, basée sur Chromium/Puppeteer pour le HTML vers PDF et `pdf-lib` pour la manipulation PDF;
- les opérations avancées optionnelles, déléguées à des moteurs natifs ou services externes quand le JavaScript pur n'est pas suffisant.

## 2. Objectifs produit

`nuxt-pdf` doit devenir une brique PDF premium pour Nuxt, capable de couvrir les cas métier suivants:

- SaaS administratif: factures, devis, bons de commande, contrats, attestations.
- Back-office: prévisualisation, annotation, validation, signature et export.
- Génération en masse: rapports, exports réglementaires, batchs multi-documents.
- Édition légère: ajout de texte, cachets, signatures, images, commentaires et zones masquées.
- Templates multi-styles: corporate, juridique, facture, rapport, dossier, certificat, planning, fiche produit.
- Mode développeur: API composable, extensible, typée et testable.

## 3. Positionnement

La librairie ne doit pas être seulement un wrapper autour d'un viewer PDF. Elle doit fournir un studio PDF complet, mais modulaire:

- `Viewer`: afficher, zoomer, chercher, sélectionner, imprimer, télécharger.
- `Editor`: ajouter/modifier des overlays visuels sur un PDF.
- `Designer`: créer un document depuis zéro avec blocs, textes, images et styles.
- `Generator`: convertir HTML/Vue/templates en PDF final.
- `Server`: exposer des routes Nitro sécurisées pour les exports.

La promesse réaliste est: édition professionnelle par calques, génération fiable, intégration Nuxt native. L'édition destructive du contenu interne d'un PDF existant doit rester un module avancé distinct, car modifier proprement les content streams PDF déjà produits est complexe, fragile et rarement fiable en JavaScript pur.

## 4. Périmètre fonctionnel

### 4.1 Visualisation

Fonctions attendues:

- rendu page par page;
- zoom, rotation, ajustement largeur/page;
- pagination et miniatures;
- recherche textuelle;
- sélection et copie de texte;
- rendu des liens et annotations natives;
- support documents protégés par mot de passe;
- impression et téléchargement;
- chargement local, URL distante contrôlée ou `ArrayBuffer`;
- gestion des documents volumineux par rendu paresseux;
- événements Vue: document chargé, page rendue, erreur, progression.

### 4.2 Édition visuelle

Fonctions attendues:

- insertion de texte libre;
- boîtes de texte riches;
- image, logo, tampon, cachet;
- signature manuscrite ou image de signature;
- rectangles, lignes, flèches, cercles, surlignage;
- masquage/redaction visuelle;
- déplacement, redimensionnement, rotation;
- alignement, guides, snapping, grille;
- copier/coller, annuler/rétablir;
- verrouillage d'éléments;
- historique des modifications;
- commentaires et mentions;
- autosave optionnel;
- export aplati dans le PDF final.

Point important: par défaut, l'édition ne modifie pas le contenu natif du PDF source. Elle ajoute des calques éditables au-dessus du rendu. À l'export, ces calques sont aplatis avec `pdf-lib`.

### 4.3 Création depuis zéro

Fonctions attendues:

- documents vierges aux formats A4, Letter, Legal, A3, custom;
- système de pages;
- blocs texte, images, tableaux, QR codes, codes-barres;
- en-têtes et pieds de page;
- styles globaux;
- thèmes prêts à l'emploi;
- import de données JSON;
- prévisualisation instantanée;
- export PDF.

### 4.4 Génération depuis templates

Fonctions attendues:

- templates Vue ou HTML;
- données injectées côté serveur;
- CSS print fiable;
- pagination contrôlée;
- marges, header/footer, numéros de page;
- polices embarquées;
- génération unitaire ou batch;
- retour `Blob`, `Uint8Array`, stream ou téléchargement;
- hooks avant/après génération.

### 4.5 Manipulation PDF

Fonctions attendues:

- fusion de PDF;
- extraction de pages;
- réordonnancement;
- suppression de pages;
- ajout de métadonnées;
- ajout de filigrane;
- ajout de tampons;
- remplissage de formulaires AcroForm quand possible;
- compression et optimisation optionnelles;
- chiffrement/signature via adaptateur avancé.

## 5. Architecture Nuxt

`nuxt-pdf` doit être un module Nuxt distribué sur npm, compatible Nuxt 3 et Nuxt 4.

### 5.1 Structure recommandée

```txt
nuxt-pdf/
  src/
    module.ts
    runtime/
      components/
        NuxtPdfViewer.vue
        NuxtPdfEditor.vue
        NuxtPdfDesigner.vue
        NuxtPdfToolbar.vue
        NuxtPdfPage.vue
        NuxtPdfThumbnailStrip.vue
        NuxtPdfLayerPanel.vue
      composables/
        usePdfDocument.ts
        usePdfViewer.ts
        usePdfEditor.ts
        usePdfGenerator.ts
        usePdfTemplates.ts
        usePdfHistory.ts
      plugins/
        pdfjs.client.ts
      server/
        api/
          render.post.ts
          export.post.ts
          merge.post.ts
          stamp.post.ts
        utils/
          chromium.ts
          pdf-lib.ts
          validators.ts
      types/
        config.ts
        document.ts
        editor.ts
        generator.ts
      templates/
        invoice/
        report/
        contract/
        certificate/
  playground/
  test/
  docs/
  package.json
  nuxt.config.ts
```

### 5.2 Module Nuxt

Le module doit:

- déclarer une clé de configuration `pdf`;
- injecter les composants;
- injecter les composables;
- installer un plugin client pour PDF.js;
- exposer des routes serveur Nitro optionnelles;
- générer des types;
- permettre d'activer ou désactiver des sous-modules.

Exemple d'utilisation:

```ts
export default defineNuxtConfig({
  modules: ['nuxt-pdf'],
  pdf: {
    viewer: {
      worker: 'auto',
      defaultScale: 'page-width',
      textLayer: true,
      annotationLayer: true
    },
    editor: {
      enabled: true,
      autosave: false,
      historyLimit: 100
    },
    generation: {
      engine: 'chromium',
      routePrefix: '/api/_nuxt-pdf',
      timeoutMs: 30000
    }
  }
})
```

### 5.3 Composants publics

#### `NuxtPdfViewer`

```vue
<NuxtPdfViewer
  src="/documents/contrat.pdf"
  :tools="['zoom', 'search', 'thumbnails', 'print', 'download']"
  @loaded="onLoaded"
  @page-rendered="onPageRendered"
/>
```

Responsabilités:

- charger le document;
- orchestrer PDF.js;
- gérer les pages visibles;
- exposer les événements UI.

#### `NuxtPdfEditor`

```vue
<NuxtPdfEditor
  v-model:project="project"
  src="/documents/contrat.pdf"
  :tools="['select', 'text', 'image', 'signature', 'highlight', 'redact']"
  @export="onExport"
/>
```

Responsabilités:

- superposer les calques éditables;
- gérer les outils;
- sérialiser les modifications;
- déclencher l'export aplati.

#### `NuxtPdfDesigner`

```vue
<NuxtPdfDesigner
  v-model="document"
  preset="invoice"
  :data="invoice"
/>
```

Responsabilités:

- créer un document sans PDF source;
- manipuler des blocs;
- prévisualiser le résultat;
- générer le PDF final.

### 5.4 Composables publics

```ts
const { document, pages, load, renderPage, unload } = usePdfDocument()
const { scale, rotate, nextPage, previousPage, search } = usePdfViewer()
const { elements, addText, addImage, undo, redo, exportPdf } = usePdfEditor()
const { renderTemplate, merge, stamp } = usePdfGenerator()
```

Les composables doivent être utilisables sans les composants prêts à l'emploi, afin que les équipes puissent construire leur propre UI.

## 6. Moteurs techniques

### 6.1 Rendu: PDF.js

PDF.js est le moteur recommandé pour lire, parser et rendre les PDF côté navigateur. Il doit être chargé uniquement côté client avec un worker dédié.

Usages:

- rendu canvas;
- text layer;
- annotation layer;
- extraction de texte;
- miniatures;
- navigation interne.

Contraintes:

- ne pas initialiser PDF.js pendant le SSR;
- gérer explicitement le worker;
- annuler les tâches de rendu lors des changements rapides de page/zoom;
- virtualiser les pages pour les gros documents.

### 6.2 Manipulation: `pdf-lib`

`pdf-lib` est recommandé pour créer et modifier des documents PDF en JavaScript, côté client ou serveur.

Usages:

- création de documents;
- ajout de pages;
- dessin de texte/images/formes;
- fusion et copie de pages;
- remplissage de formulaires;
- métadonnées;
- export en bytes.

Limites:

- pas de rendu visuel;
- édition de texte existant limitée;
- compression avancée, OCR, signature qualifiée et PDF/A nécessitent des modules spécialisés.

### 6.3 Génération HTML vers PDF: Chromium/Puppeteer

Pour des documents complexes en HTML/CSS, le moteur recommandé est Chromium piloté côté serveur, via Puppeteer ou Playwright.

Usages:

- factures très stylées;
- rapports avec charts;
- documents multi-pages;
- génération fidèle à une page Vue/Nuxt;
- print CSS, header/footer, marges.

Contraintes:

- isolation serveur;
- timeouts stricts;
- pool de navigateurs;
- blocage des URLs externes non autorisées;
- cache des assets et polices;
- file d'attente pour les batchs.

### 6.4 Éditeur visuel: Konva

Konva est recommandé pour le calque d'édition interactif:

- objets déplaçables;
- redimensionnement;
- rotation;
- hit testing;
- sérialisation;
- rendu performant desktop/mobile.

L'intégration Vue peut passer par `vue-konva` ou par une couche interne légère si l'on veut réduire la dépendance publique.

### 6.5 Édition de texte riche: Tiptap

Tiptap est recommandé pour les zones de texte riches et le mode designer:

- éditeur headless;
- extensions;
- tableaux, listes, liens;
- commentaires/collaboration en option;
- rendu HTML contrôlable.

Il ne doit pas devenir une dépendance obligatoire du viewer simple. Il doit être chargé seulement si `editor.richText` ou `designer` est activé.

### 6.6 Opérations avancées: adaptateurs

Certaines fonctions doivent rester optionnelles:

- PDF/A;
- signature numérique avancée;
- chiffrement fort;
- linéarisation;
- réparation de PDF;
- optimisation lourde;
- OCR.

Pour ces usages, prévoir une architecture d'adaptateurs:

```ts
interface PdfAdvancedAdapter {
  optimize?(input: Uint8Array, options: OptimizeOptions): Promise<Uint8Array>
  encrypt?(input: Uint8Array, options: EncryptOptions): Promise<Uint8Array>
  sign?(input: Uint8Array, options: SignOptions): Promise<Uint8Array>
  convertToPdfA?(input: Uint8Array, options: PdfAOptions): Promise<Uint8Array>
}
```

Adaptateurs possibles:

- service distant propriétaire;
- conteneur interne;
- binaire système comme QPDF pour certaines transformations structurelles;
- moteur commercial si le projet cible des besoins enterprise.

## 7. Modèle de données

### 7.1 Projet éditable

```ts
export interface PdfProject {
  id: string
  source?: PdfSource
  pages: PdfProjectPage[]
  metadata: PdfMetadata
  createdAt: string
  updatedAt: string
}

export interface PdfProjectPage {
  pageIndex: number
  width: number
  height: number
  rotation: 0 | 90 | 180 | 270
  elements: PdfElement[]
}
```

### 7.2 Éléments

```ts
export type PdfElement =
  | PdfTextElement
  | PdfImageElement
  | PdfShapeElement
  | PdfSignatureElement
  | PdfHighlightElement
  | PdfRedactionElement

export interface PdfBaseElement {
  id: string
  pageIndex: number
  x: number
  y: number
  width: number
  height: number
  rotation?: number
  opacity?: number
  locked?: boolean
  zIndex: number
}

export interface PdfTextElement extends PdfBaseElement {
  type: 'text'
  text: string
  fontFamily: string
  fontSize: number
  fontWeight?: 'normal' | 'bold'
  fontStyle?: 'normal' | 'italic'
  color: string
  align?: 'left' | 'center' | 'right'
}
```

### 7.3 Coordonnées

Le système doit distinguer trois espaces:

- coordonnées PDF en points;
- coordonnées viewport PDF.js;
- coordonnées CSS/canvas de l'éditeur.

Toutes les modifications doivent être stockées en coordonnées PDF normalisées, pas en pixels d'écran. Cela garantit que l'export reste correct quel que soit le zoom.

## 8. Pipeline de rendu et d'édition

### 8.1 Viewer

```txt
PDF source
  -> PDF.js worker
  -> page proxy
  -> canvas layer
  -> text layer
  -> annotation layer
  -> UI controls
```

### 8.2 Editor

```txt
PDF source
  -> viewer page canvas
  -> overlay editor layer
  -> elements state
  -> project JSON
  -> export flatten with pdf-lib
  -> final PDF
```

### 8.3 Generator

```txt
Template Vue/HTML
  -> render server route
  -> Chromium page
  -> print CSS
  -> page.pdf()
  -> optional pdf-lib post-processing
  -> final PDF
```

## 9. API serveur Nitro

Routes recommandées:

```txt
POST /api/_nuxt-pdf/render
POST /api/_nuxt-pdf/export
POST /api/_nuxt-pdf/merge
POST /api/_nuxt-pdf/split
POST /api/_nuxt-pdf/stamp
POST /api/_nuxt-pdf/metadata
```

### 9.1 Render

Entrée:

```ts
interface RenderRequest {
  template: string
  data: Record<string, unknown>
  format?: 'A4' | 'Letter' | 'Legal'
  margin?: PdfMargin
  headerTemplate?: string
  footerTemplate?: string
}
```

Sortie:

```ts
interface RenderResponse {
  filename: string
  contentType: 'application/pdf'
  bytes: Uint8Array
}
```

### 9.2 Export éditeur

Entrée:

```ts
interface ExportRequest {
  source: PdfSource
  project: PdfProject
  flatten?: boolean
}
```

Sortie: PDF final.

## 10. Expérience utilisateur

### 10.1 Écran viewer

Zones:

- barre d'outils compacte;
- panneau miniatures;
- zone document;
- recherche;
- état de chargement;
- panneau d'informations.

Actions:

- ouvrir;
- zoomer;
- chercher;
- imprimer;
- télécharger;
- passer en mode édition.

### 10.2 Écran éditeur

Zones:

- barre d'outils gauche: sélection, texte, image, signature, forme, surlignage, masquage;
- toolbar haut: undo, redo, zoom, page, export;
- canvas central;
- panneau droit: propriétés de l'élément sélectionné;
- panneau calques/pages.

États à prévoir:

- aucun document;
- chargement;
- erreur mot de passe;
- document rendu;
- élément sélectionné;
- export en cours;
- export réussi/échoué.

### 10.3 Écran designer

Zones:

- liste de pages;
- surface de composition;
- bibliothèque de blocs;
- panneau style;
- preview PDF.

Styles fournis:

- facture moderne;
- rapport corporate;
- contrat juridique;
- certificat;
- fiche produit;
- document minimal;
- dossier multi-sections.

## 11. Sécurité

Risques principaux:

- PDF malveillant ou volumineux;
- HTML non fiable converti en PDF;
- SSRF lors du chargement d'assets distants;
- fuite de documents sensibles;
- injection dans les templates;
- blocage serveur par génération trop longue;
- stockage temporaire non nettoyé.

Mesures obligatoires:

- limite de taille de fichier;
- validation MIME et extension;
- timeout de rendu;
- limite du nombre de pages;
- désactivation ou allowlist des URLs externes pendant la génération;
- sandbox Chromium;
- nettoyage des fichiers temporaires;
- logs sans contenu sensible;
- configuration CORS explicite;
- chiffrement au repos si stockage fourni;
- hooks d'autorisation côté application hôte.

Exemple de configuration:

```ts
pdf: {
  security: {
    maxFileSizeMb: 50,
    maxPages: 500,
    allowRemoteAssets: false,
    allowedAssetHosts: ['cdn.example.com'],
    renderTimeoutMs: 30000
  }
}
```

## 12. Performance

### 12.1 Viewer

Optimisations:

- virtualisation des pages;
- rendu uniquement des pages visibles;
- thumbnails en basse résolution;
- annulation des render tasks PDF.js;
- debounce sur zoom/resize;
- cache LRU des pages rendues;
- chargement via range requests si serveur compatible;
- séparation worker PDF.js;
- text layer optionnelle.

### 12.2 Editor

Optimisations:

- un calque statique pour le PDF;
- un calque interactif pour les éléments;
- réconciliation fine des éléments;
- historique par patches plutôt que snapshots complets;
- sérialisation différée;
- compression des images ajoutées;
- limitation des images très grandes.

### 12.3 Génération serveur

Optimisations:

- pool Chromium;
- préchauffage optionnel;
- file d'attente batch;
- cache des polices;
- cache des templates compilés;
- streaming quand possible;
- quotas par utilisateur/projet.

## 13. Accessibilité

Le viewer doit viser:

- navigation clavier;
- labels ARIA sur les boutons;
- focus visible;
- text layer activable pour sélection/lecture;
- contraste suffisant;
- commandes non dépendantes uniquement de la souris.

L'éditeur doit fournir:

- raccourcis clavier;
- déplacement précis avec flèches;
- champs numériques pour position/taille;
- alternatives texte pour images/signatures.

## 14. Internationalisation

Prévoir un système de libellés:

```ts
pdf: {
  locale: 'fr',
  messages: {
    download: 'Télécharger',
    print: 'Imprimer',
    addText: 'Ajouter du texte'
  }
}
```

Langues initiales:

- français;
- anglais.

## 15. Tests et qualité

### 15.1 Tests unitaires

Outils:

- Vitest;
- tests de conversion coordonnées;
- tests de sérialisation projet;
- tests des validateurs;
- tests des helpers `pdf-lib`.

### 15.2 Tests module Nuxt

Outils:

- `@nuxt/test-utils`;
- playground Nuxt;
- vérification injection composants/composables;
- vérification routes Nitro.

### 15.3 Tests E2E

Outils:

- Playwright;
- ouverture d'un PDF;
- zoom/recherche/navigation;
- insertion de texte;
- export;
- comparaison basique du PDF généré.

### 15.4 Tests visuels

À prévoir:

- captures viewer desktop/mobile;
- rendu multi-pages;
- non-régression des templates;
- pixel checks sur canvas non vide;
- comparaison PDF exporté contre snapshots validés.

## 16. Packaging

### 16.1 Dépendances

Dépendances coeur:

- `pdfjs-dist`;
- `pdf-lib`;
- `@nuxt/kit`;
- `unbuild`.

Dépendances optionnelles:

- `puppeteer` ou `playwright`;
- `konva`;
- `vue-konva`;
- `@tiptap/core`;
- extensions Tiptap;
- adaptateurs enterprise.

Stratégie:

- garder le viewer léger;
- charger dynamiquement les modules lourds;
- marquer les moteurs avancés en peer dependencies optionnelles;
- documenter les presets d'installation.

### 16.2 Exports

```json
{
  "name": "nuxt-pdf",
  "type": "module",
  "exports": {
    ".": "./dist/module.mjs",
    "./runtime": "./dist/runtime/index.mjs",
    "./types": "./dist/types/index.d.ts"
  }
}
```

### 16.3 Niveaux d'installation

Installation minimale:

```bash
npm install nuxt-pdf pdfjs-dist pdf-lib
```

Installation éditeur:

```bash
npm install nuxt-pdf pdfjs-dist pdf-lib konva vue-konva
```

Installation génération serveur:

```bash
npm install nuxt-pdf pdfjs-dist pdf-lib puppeteer
```

Installation studio complet:

```bash
npm install nuxt-pdf pdfjs-dist pdf-lib konva vue-konva @tiptap/core @tiptap/starter-kit puppeteer
```

## 17. Roadmap

### Phase 1 - Viewer stable

- module Nuxt;
- composant `NuxtPdfViewer`;
- PDF.js client;
- zoom, pagination, rotation;
- thumbnails;
- recherche;
- téléchargement/impression;
- documentation.

### Phase 2 - Édition par overlays

- `NuxtPdfEditor`;
- texte, image, signature, formes;
- sélection, déplacement, resize;
- historique undo/redo;
- sauvegarde JSON;
- export aplati via `pdf-lib`.

### Phase 3 - Génération serveur

- routes Nitro;
- génération HTML vers PDF;
- templates facture/rapport/contrat;
- header/footer;
- batch;
- hooks;
- exemples complets.

### Phase 4 - Designer

- création depuis zéro;
- blocs;
- styles;
- panneaux de propriétés;
- prévisualisation temps réel;
- bibliothèque de templates.

### Phase 5 - Enterprise

- collaboration;
- commentaires;
- audit trail;
- signatures avancées;
- PDF/A;
- optimisation native;
- adaptateurs de stockage;
- permissions par document.

## 18. Risques techniques

| Risque | Impact | Mitigation |
| --- | --- | --- |
| SSR incompatible avec PDF.js | Erreurs runtime | plugin `.client.ts`, imports dynamiques |
| Documents lourds | UI lente | virtualisation, cache, cancellation |
| Édition de texte natif attendue | Déception produit | clarifier overlay vs édition destructive |
| Génération Chromium coûteuse | CPU/RAM élevés | queue, pool, quotas, timeouts |
| Assets distants dans HTML | SSRF/fuite réseau | allowlist stricte |
| Polices non embarquées | rendu différent | gestion fonts, tests snapshot |
| Coordonnées incorrectes | export décalé | modèle en points PDF, tests dédiés |

## 19. Décisions techniques recommandées

1. Faire du viewer le socle public le plus stable.
2. Stocker les modifications sous forme de projet JSON indépendant du PDF source.
3. Aplatir les overlays uniquement à l'export.
4. Utiliser PDF.js pour le rendu, `pdf-lib` pour la manipulation, Chromium pour le HTML vers PDF.
5. Garder Konva, Tiptap et Chromium optionnels pour limiter le bundle minimal.
6. Fournir une API haut niveau simple et des composables bas niveau puissants.
7. Prioriser la fiabilité des exports plutôt que l'édition destructive du contenu PDF natif.

## 20. Exemple de cas d'usage complet

```vue
<script setup lang="ts">
const project = ref()

async function handleExport() {
  const { exportPdf } = usePdfEditor()
  const result = await exportPdf({
    source: '/contracts/base.pdf',
    project: project.value,
    flatten: true
  })

  await navigateTo(result.downloadUrl, { external: true })
}
</script>

<template>
  <NuxtPdfEditor
    v-model:project="project"
    src="/contracts/base.pdf"
    :tools="['select', 'text', 'image', 'signature', 'highlight', 'redact']"
    @export="handleExport"
  />
</template>
```

## 21. Critères de succès

Le projet sera considéré prêt pour une première version publique quand:

- un PDF de 100 pages s'ouvre sans blocage visible;
- l'utilisateur peut insérer texte, image et signature;
- l'export conserve les positions au pixel près dans les cas standards;
- la génération serveur produit une facture multi-page fiable;
- les composants fonctionnent dans une application Nuxt fraîche;
- la documentation couvre installation, viewer, editor, generator;
- les tests E2E couvrent les parcours critiques.

## 22. Références techniques

Références consultées le 17 mai 2026:

- Nuxt Module Author Guide: https://nuxt.com/docs/4.x/guide/modules
- PDF.js: https://github.com/mozilla/pdf.js
- PDF.js API: https://mozilla.github.io/pdf.js/api/
- pdf-lib API: https://pdf-lib.js.org/docs/api/
- Puppeteer `page.pdf()`: https://pptr.dev/api/puppeteer.page.pdf
- Konva: https://konvajs.org/docs/index.html
- Tiptap: https://tiptap.dev/docs
- QPDF: https://qpdf.sourceforge.io/
