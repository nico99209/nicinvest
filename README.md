# Locatif Lille

Petit site en français pour construire un projet d’investissement locatif à Lille, sur le même principe qu’un parcours court : comparer, chiffrer, puis repartir avec une liste.

## Parcours

1. **Quartier** : chercher une adresse, lire les bases publiques, comparer les quartiers, puis ouvrir les recherches d’annonces.
2. **Projet** : partir d’une piste, d’un quartier ou d’une adresse, puis ajuster prix, loyer, travaux, apport et financement.
3. **Plan** : lire le rendement et le cash-flow, cocher les prochaines étapes, copier ou exporter la fiche.

La recherche d’adresse interroge la Base Adresse Nationale, le cadastre et le PLU de l’IGN, les ventes DVF, les DPE de l’ADEME, la BDNB, la carte des loyers, le référentiel d’encadrement des loyers, le registre des copropriétés, les périmètres de la Métropole européenne de Lille et la commune INSEE. Si Géorisques est fermé, les aléas viennent de la BDNB, qui reprend ses zonages.

Les prix de quartier restent des repères Figaro Immobilier au 1er novembre 2026. Fives utilise la médiane appartement publiée pour ce quartier. Ce sont des ordres de grandeur, pas une estimation d’un bien précis.

Locatif Lille ouvre une recherche sur Leboncoin, Bien’ici, PAP, SeLoger, Figaro Immobilier, ParuVendu, À vendre à louer, Immonot, Green-Acres, Century 21, Orpi, Foncia, Laforêt et Guy Hoquet. Leboncoin, Bien’ici et PAP reçoivent le budget, la surface et les pièces du projet. Les ventes déjà signées autour de l’adresse viennent de DVF et sont classées selon le projet.

Le plafond affiché suit le référentiel public du millésime en cours. Le [simulateur officiel](https://encadrement-loyers.lille.fr/) reste la vérification à faire avant le bail. Le calcul est indicatif : ce n’est ni un conseil en investissement, ni une offre de crédit.

## Ouvrir en local

```powershell
python -m http.server 8080
```

Puis aller sur [http://127.0.0.1:8080](http://127.0.0.1:8080).

## Vérifier les calculs

```powershell
node calc.test.mjs
node public.test.mjs
node listings.test.mjs
```
