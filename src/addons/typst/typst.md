# Documents Typst (`sonic-typst`)

[Typst](https://typst.app) est un langage de mise en page (titres, paragraphes, tableaux, formules, images). `sonic-typst` compile un texte Typst dans le navigateur, affiche l'aperçu des pages et produit le PDF. Le compilateur (typst.ts, Apache-2.0, environ 11 Mo compressés) et les polices sont chargés depuis jsDelivr au premier document de la page.

```html
<sonic-typst id="doc" source="modele" inputs="facture" name="facture" out-data-provider="docState"></sonic-typst>
<sonic-media-download source="docState.pdf"><sonic-button>Télécharger le PDF</sonic-button></sonic-media-download>
```

## Données

Le DataProvider `inputs` est lu par la variable `data` du document :

```typst
#set page(paper: "a4", margin: 2cm)
#set text(font: "IBM Plex Sans", lang: "fr")
= Facture #data.numero
Client : *#data.client*
#table(
  columns: (1fr, auto),
  [*Article*], [*Prix*],
  ..data.lignes.map(l => (l.nom, str(l.prix) + " €")).flatten(),
)
```

Les nombres arrivent en nombres JSON : `str(x)` pour les écrire, `calc.round(x, digits: 2)` pour arrondir.

## Fichiers

`files` donne des fichiers au document : `{"logo.png": "https://…"}`, `{"photo.jpg": {"url": "blob:…"}}` (un `sonic-file-open`), `{"notes.csv": {"text": "a,b\n1,2"}}`. Ils se lisent par `image("logo.png")`, `csv("notes.csv")`, `read("notes.csv")`.

## Polices

Libertinus Serif (défaut), IBM Plex Sans, DejaVu Sans Mono (`raw`, code), New Computer Modern Math (formules `$ … $`). Une autre famille demandée retombe sur celles-ci avec un avertissement.

## État

`{status, error, diagnostics, warnings, title, pages, pdf, stale, ms, runs}`. `error` donne la ligne et la colonne dans le texte de l'auteur. Tant que le texte ne compile pas, l'aperçu et le PDF restent ceux de la dernière version valide (`stale` vrai).

## Limites

- Pas de paquets `@preview` (le compilateur n'a pas accès au réseau).
- Pas de `#import` d'autres fichiers `.typ` que ceux donnés dans `files`.
- Texte de 1 Mo au plus ; 24 fichiers de 10 Mo au plus.

Le code de liaison du WebAssembly est recopié dans `vendor/` par `node scripts/vendor-typst.mjs`, sans les `new Function` que la politique de sécurité des artefacts refuse.
