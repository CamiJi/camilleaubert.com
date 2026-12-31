---
title: "Ma généalogie en ligne : des actes, des sources, et un arbre qui se parcourt"
date: 2026-12-31
excerpt: "Un export GeneaNet illisible devenu un site : plus de 900 fiches, 5 000 assertions sourcées une par une, trois façons de regarder le même arbre, et un filtre public qui protège les vivants."
lang: fr
translationOf: 2026-12-31-genealogy-online-acts-and-sources
draft: false
---

![La vue en éventail de l'arbre, centrée sur Camille Aubert, avec ses arcs temporels](/writing/genealogie/cover.webp)

*Projet personnel, en service depuis décembre 2026 : [genealogie.camilleaubert.com](https://genealogie.camilleaubert.com). Les personnes vivantes y sont réduites au nom et à l'année de naissance ; les captures ci-dessous montrent la vue publique filtrée.*

## D'un export illisible à des fiches sources

Tout a commencé par un export GeneaNet. Des centaines de personnes, des dates, des lieux — et aucune réponse à la seule question qui compte : **d'où vient chaque information ?** Un arbre qui ne cite pas ses sources est une rumeur bien formatée.

La réponse a pris la forme d'un second cerveau privé : une fiche JSON par personne, avec des **assertions atomiques** — naissance, mariage, filiation, profession — chacune portant sa source et un statut : `verified`, `transcribed`, `corroborated`, `unreviewed` ou `disputed`. Plus de 900 fiches et 5 000 assertions à ce jour, lues dans les registres des Archives départementales (Nice, Cordemais, Roquebillière, Paris…), photographiées et archivées au fur et à mesure.

Le site Laravel n'est qu'une projection de ces fiches, régénérable à tout moment par une commande d'import idempotente. La source de vérité ne vit pas dans la base : si la base disparaît demain, les fiches restent, et le site se reconstruit en une commande.

Deux règles non négociables structurent tout le reste :

- **Jamais de fusion sur le seul nom.** Deux Jean-Baptiste Goiran à deux générations d'écart sont deux personnes tant qu'un acte ne les relie pas — l'arbre ci-dessous en compte trois, père, fils et petit-fils, et c'est précisément pour les distinguer qu'il existe.
- **Un conflit se conserve, il ne se tranche pas.** La mère de Marie Hubert s'appelle « Renée Robé » dans son acte de mariage de 1822 et « Marie Lodé » dans son acte de décès de 1856. Les deux assertions coexistent en `disputed` ; trancher exigerait un troisième acte, pas un vote.

## Trois façons de regarder le même arbre

![La vue classique centrée sur Jean François Theresius Goiran : ancêtres au-dessus, fratrie au centre, enfants en dessous](/writing/genealogie/classic-view.webp)

La **vue classique** est la lecture généalogiste : ancêtres au-dessus, la personne et son conjoint au centre — entourés de leurs **frères et sœurs documentés**, en cartes cliquables — enfants en dessous. C'est elle qui a révélé, à l'usage, le problème le plus courant du corpus : des fratries abondamment mentionnées dans les actes, mais jamais reliées, donc invisibles. Un contrôle automatisé traque désormais doublons stricts et relations répétées dans les fiches avant chaque import.

![La vue en éventail en plein écran, avec ses arcs temporels par génération](/writing/genealogie/cover.webp)

La **vue en éventail** est la lecture familiale : toute l'ascendance rayonne depuis la personne centrale, et des arcs en pointillés portent l'**année médiane de naissance de chaque génération** (1906, 1931, 1958 sur la capture) — on y lit le temps autant que la parenté. Un clic sur un secteur recentre l'arbre ; une barre de retour collée en bas permet de *descendre* d'un échelon ou de revenir à la personne de base sans jamais se perdre. Les trois vues partagent un mode plein écran, pensé pour la télévision du salon autant que pour l'écran d'ordinateur.

![La carte des lieux de vie : naissances, mariages et décès géocodés](/writing/genealogie/map-view.webp)

La **carte** projette les lieux de naissance, mariage et décès sur la France. Les 124 lieux distincts du corpus sont géocodés par l'API BAN (Etalab) dans un index versionné, régénéré par une commande dédiée — avec une garde contre les faux positifs outre-mer (une rue de Martinique avait failli « gagner » pour un hameau des Alpes). Un marqueur par lieu, filtrable par type d'événement ; la popup liste les événements et recentre l'arbre sur la personne d'un clic.

## Décision 1 — public ne veut pas dire exposé

Rendre l'arbre public posait une question simple : que montre-t-on des vivants ? La réponse tient en trois lignes appliquées avant tout envoi au navigateur :

- les **mineurs sont entièrement exclus** du payload public ;
- une personne **présumée vivante** (née il y a moins de cent ans, sans décès connu) est réduite au **nom et à l'année de naissance** — ni date exacte, ni lieu, ni faits ;
- les **images d'actes** restent privées dans le second cerveau ; seules celles des personnes décédées, déjà rattachées à leur fiche (liste blanche), s'affichent en popup.

La recherche tolère les variantes d'actes — accents pliés, « Therésile/Tersile », « Gaetti/Gheti » — parce que les registres, eux, n'ont jamais orthographié deux fois le même nom de la même façon.

## Décision 2 — un arbre se prouve de bas en haut

La branche Goiran de ma grand-mère maternelle illustre la méthode. En bas : Jean François Theresius Goiran (1904–1971), dont la naissance est vérifiée au jour près par son acte niçois ; son père Jules (1872), lui-même fils de Jean-Baptiste (1820) et de Victorine, d'après les actes de naissance et de mariage déjà transcrits ; Jean-Baptiste fils de Jean-Baptiste l'aîné et de Teresia Gallin, d'après son baptême de 1820 à la paroisse Saint-Jacques de Nice, où le nouveau-né fut baptisé à domicile, sa mère morte. Reste le maillon au-dessus : rattacher l'aîné — marié en 1813 — à Joseph Goiran (père de Joannes Franciscus, 1789) ou à Franciscus Goiran (père de Teresia, 1798). Trois candidats, zéro preuve suffisante : l'arbre s'arrête là, honnêtement, en attendant le baptême du registre paroissial qui tranchera.

## Visible par Google — et par les IA

Un arbre familial qui n'existe pas pour les moteurs est un arbre que la famille ne retrouvera pas. Le site expose donc un `sitemap.xml` dynamique (une adresse par personne), des titres et descriptions par personne centrée, des données structurées Schema.org limitées aux champs déjà publics, et un `llms.txt`. Le `robots.txt`, lui, ferme explicitement les chemins privés et les URL d'invitation à jeton.

## Les limites, honnêtement

- **Des dates manquent, et c'est documenté comme tel.** Décès de Jules Goiran, de Therésile Oddoart ; naissance de Victorine ; dates de Jacques Oddoart, Camille Langier et Sébastien Gheti — des noms connus seulement par les actes de leurs enfants, dont les propres actes restent à dépouiller à Roquebillière. Pour Jean-Baptiste Oddoart et Ludovique Gaetti, la fenêtre est fermement bornée (vivants en 1884, « tous deux décédés à Roquebillière » en 1903) : les tables décennales 1883‑1902 trancheront.
- **Trois dépôts ferment la porte aux agents** (Saône-et-Loire, Sarthe, Maine-et-Loire, par anti-scraping) : les liens exacts sont préparés pour une ouverture manuelle, et le travail continue ailleurs en attendant.
- **Le géocodage reste approximatif** pour les lieux-dits : la commune est fiable, la rue parfois devinée — le libellé retenu s'affiche dans la popup, sans études.

## Ce que j'en retire

Reconstruire un arbre, ce n'est pas accumuler des noms : c'est décider, pour chaque information, **ce qu'on a le droit d'affirmer**. Les fiches gardent les conflits au lieu de les lisser, affichent des « ? » assumés plutôt que des dates inventées, et séparent la preuve (l'acte) de l'indice (le témoignage). Le site n'est que la surface de lecture de cette discipline — et c'est bien pour ça qu'il a fallu des fiches d'abord, et un site ensuite.
