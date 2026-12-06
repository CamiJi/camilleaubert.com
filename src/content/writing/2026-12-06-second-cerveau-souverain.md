---
title: "Construire son second cerveau souverain"
date: 2026-12-06
excerpt: "Vos notes ne devraient pas vivre dans la base de données de quelqu'un d'autre. Markdown, Git, une dictée vocale et un agent : l'architecture que j'utilise, pour moins de 2 € par mois."
lang: fr
translationOf: 2026-12-06-build-a-second-brain-you-own
draft: false
---

![Un petit personnage pousse ses notes dans son propre coffre, pendant que des silos verrouillés facturent à l'entrée](/writing/second-cerveau-souverain/cover-cartoon.jpg)

Les outils de notes modernes partagent un défaut, et il est structurel. Notion, Obsidian et leurs cousins vous promettent de mieux penser, puis enferment votre capital intellectuel dans une base de données fermée, un format propriétaire et un abonnement récurrent. Le jour où l'éditeur change de stratégie, ferme son service ou réserve l'IA au plan payant, l'accès à vos propres réflexions devient une ligne de facture.

Même quand les fichiers restent sur votre disque, c'est l'application, la synchronisation et le rythme des évolutions qui restent aux mains d'un autre. Vous êtes locataire de votre mémoire.

J'ai monté la mienne autrement, gratuitement, sur mon VPS. Un second cerveau qui garde mes données chez moi, dans des fichiers que n'importe quel outil saura lire dans dix ans. En tant qu'architecte de solutions IA, j'applique à ma propre organisation la même exigence qu'à un système d'entreprise : souveraineté des données, pérennité des formats, interrogeabilité par un agent.

## Quatre principes d'architecture

1. **Lisibilité immédiate.** Un fichier Markdown s'ouvre avec un éditeur de texte, un `grep`, un script. Aucun serveur, aucune licence, aucune version d'application à retrouver.
2. **Zéro verrouillage propriétaire.** Le format est un standard de fait ; l'outil n'est qu'une fenêtre posée dessus. Changer d'éditeur ne casse rien.
3. **Traçabilité native.** Chaque note est datée par un commit. On sait ce qui a été écrit, quand, et ce qui a changé depuis — sans base tierce.
4. **Interrogeable et actionnable.** Le corpus n'est pas un cimetière : un agent peut le lire, le chercher, le corriger et y écrire.

La saisie sans friction n'est pas un principe à part, c'est la condition d'usage. Si noter coûte plus de dix secondes, on ne note plus — et le meilleur système du monde reste vide.

## L'architecture complète

```
Téléphone (dictée vocale)
    │  transcription native
    ▼
Fichier Markdown  ──►  Git (VPS + dépôt privé)
    ▲                        │
    │                        ▼
Éditeur (VS Code, WSL 2)  ◄──  Agent (OpenCode + OpenRouter)
```

Trois briques, un seul format. Le téléphone capture, Git conserve, l'agent interroge et écrit. Rien d'autre.

## Le stockage : des fichiers et du versioning

Le socle est un dossier de fichiers Markdown, versionné dans un dépôt Git privé, hébergé sur mon VPS. Pas de base de données, pas de service à maintenir : un système de fichiers et un historique.

C'est Git qui fait le travail qu'on demande d'habitude à une application de notes. Chaque ajout est un commit, donc daté. Chaque correction est une différence lisible. Rien ne se perd, rien ne se réécrit en silence — et si une manipulation tourne mal, on revient en arrière.

Je travaille dans VS Code, sur mon environnement WSL 2. Le même dossier est accessible depuis le serveur et depuis mon téléphone. Il n'y a pas de synchronisation à surveiller, pas de conflit de versions, pas de fonctionnalité « premium » pour obtenir mes propres fichiers.

## La capture : dicter plutôt que taper

Une idée ne se présente pas quand on est devant un clavier. Elle arrive en marchant, en voiture, entre deux rendez-vous. Le point d'entrée du système, c'est donc la voix.

J'utilise la transcription native de mon téléphone Samsung. Elle est gratuite, déjà installée, et elle transforme ma voix en texte directement — sans passer par un service tiers, sans abonnement, sans application à ajouter à ma pile.

Je dicte, la transcription arrive dans le dépôt, et la note existe. Le coût d'entrée est proche de zéro, ce qui est exactement la condition pour que le système vive.

## L'intelligence : l'agent directement sur le dépôt

C'est la pièce maîtresse, celle qui transforme un dossier de fichiers en véritable actif.

On pourrait monter un pipeline RAG complet : découpage, embeddings, base vectorielle, récupération. Pour quelques centaines de notes, c'est beaucoup de plomberie pour peu de bénéfice. J'ai choisi plus simple : l'agent travaille directement sur le dépôt.

OpenCode, en mobile, branché sur OpenRouter. Le coût d'exploitation reste sous les 2 € par mois. Et concrètement, depuis mon téléphone :

- « Retrouve toutes mes notes sur ce sujet. »
- « Crée une fiche pour ce que je viens de dire. »
- « Résume mes notes de lecture de la semaine. »

L'agent lit les fichiers, cherche, recoupe, écrit. Je n'ai pas construit une usine à gaz pour interroger ma propre mémoire : j'ai branché un agent sur un dossier.

## Ce que ça change au quotidien

**La continuité.** Une note dictée le matin est rédigée dans VS Code, dans mon environnement WSL 2, et immédiatement disponible et interrogeable sur mon téléphone. Le bureau et la mobilité ne sont plus deux mondes.

**La capitalisation.** Mes notes ne meurent plus dans un historique de conversation. Elles s'accumulent, se relient, se corrigent.

**L'indépendance.** Aucun éditeur ne peut fermer mon accès, augmenter mon abonnement ou déplacer mes données. Le jour où un outil me déplaît, j'en change — les fichiers restent.

**La mémoire.** Un fil de chat oublie dès que le contexte déborde. L'agent, lui, va chercher l'information dans ma base personnelle, au moment où il en a besoin. La limite n'est plus la fenêtre de contexte, c'est la qualité de ce que j'ai écrit.

## Construire des actifs, pas louer des outils

Cette approche résume ma philosophie d'ingénierie : des standards ouverts, la maîtrise de ses données, et l'IA comme couche d'orchestration légère plutôt que comme boîte noire coûteuse.

Un second cerveau n'est pas un produit qu'on s'abonne. C'est un actif qu'on construit, un fichier à la fois.

---

*Camille Aubert — décembre 2026*
