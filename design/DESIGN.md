---
name: "Quiwiz Arcade Party"
description: "Système de design ludique et tactile en mode sombre pour Quiwiz, pensé pour les défis de quiz entre amis et les messages anonymes."
---

## Overview

**Quiwiz Arcade Party** transforme une interface utilitaire en un véritable jeu social entre amis. Inspiré des jeux de plateau modernes et des applications ludiques (telles que Duolingo ou Jackbox), le système marie un fond bleu-nuit profond à des cartes épaisses et des boutons tactiles à relief inférieur qui donnent envie d'appuyer sur « Jouer ».

Le public cible est composé de groupes d'amis, d'étudiants et de communautés (anime, sport, tech) qui partagent leurs défis sur WhatsApp et les réseaux sociaux. L'interface doit évoquer l'énergie, la compétition amicale et la spontanéité.

## Colors

La palette repose sur un fond bleu-nuit très sombre (`ground: #12132A`) et des surfaces indigo (`surface: #1B1D3D`, `surface-raised: #242752`) afin d'éviter le noir pur tout en faisant ressortir les couleurs d'action.

- **Primary (`#C81E3A`) :** Rouge-corail vibrant utilisé pour les actions principales (« Jouer », « Créer ») avec texte blanc (`#FFFFFF`) à contraste élevé.
- **Accent (`#FFB800`) :** Or solaire réservé aux classements, trophées, podiums et boutons de création. Texte sombre (`#12132A`) pour une lisibilité parfaite.
- **Mint (`#1FD18A`) :** Vert menthe dédié au partage social (WhatsApp, copie de lien) et aux indicateurs positifs, avec texte sombre (`#12132A`).
- **Sky (`#38BDF8`) :** Bleu ciel utilisé pour les badges de catégorie Tech & Dev et les informations secondaires.

```yaml
colors:
  ground: "#12132A"
  on-ground: "#FFFFFF"
  surface: "#1B1D3D"
  on-surface: "#FFFFFF"
  surface-raised: "#242752"
  on-surface-raised: "#FFFFFF"
  surface-border: "#32366E"
  primary: "#C81E3A"
  on-primary: "#FFFFFF"
  primary-lip: "#8F1126"
  primary-soft: "#FF8DA1"
  accent: "#FFB800"
  on-accent: "#12132A"
  accent-lip: "#C78A00"
  mint: "#1FD18A"
  on-mint: "#12132A"
  mint-lip: "#149B65"
  sky: "#38BDF8"
  on-sky: "#12132A"
  ink-muted: "#B2B6DC"
  danger: "#EF4444"
  on-danger: "#1C1C1C"
```

## Typography

Une paire typographique expressive et lisible : **Fredoka** pour les titres, chiffres de score et boutons d'action (rondeur et caractère ludique) et **Plus Jakarta Sans** pour le corps de texte, les métadonnées et la navigation.

```yaml
typography:
  display-lg:
    fontFamily: "Fredoka"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Fredoka"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Fredoka"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Fredoka"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Fredoka"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Fredoka"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

La mise en page s'appuie sur une grille fluide centrée (`max-w-6xl`) avec des marges latérales généreuses (`24px`) et un espacement régulier basé sur un pas de `4px` / `8px`. Les cartes utilisent `gap` pour leurs enfants plutôt que des marges individuelles.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
```

## Elevation & Depth

La hiérarchie visuelle repose sur des **couches tonales** (`ground` → `surface` → `surface-raised`) associées à des bordures nettes de `2px` (`surface-border`) et une **ombre tactile inférieure solide** (`0 4px 0 0` sur les boutons, `0 6px 0 0` sur les cartes) qui donne un effet physique de bouton d'arcade sans flou néon.

## Shapes

Les formes sont généreusement arrondies pour accentuer le côté accueillant : `rounded-xl` (`12px`) pour les boutons et champs de saisie, `rounded-2xl` (`16px`) pour les conteneurs internes, `rounded-3xl` (`24px`) pour les cartes principales et `rounded-full` pour les badges de catégorie.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Les animations sont rapides et mécaniques : les boutons s'enfoncent légèrement (`translate-y-0.5`) au clic tandis que les transitions de couleur et d'opacité restent sous `150ms`.

```yaml
motion:
  press:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  hover-fade:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-in-out
```

## Voice & Content Strategy

Le ton est **direct, complice et entièrement en français** (zéro mélange franglais). Les titres sont courts, les boutons utilisent des verbes d'action clairs (« Jouer », « Partager », « Copier le lien », « Créer un quiz »), et tous les chiffres (scores, participants, dates) utilisent des chiffres tabulaires alignés (`tabular-nums`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
