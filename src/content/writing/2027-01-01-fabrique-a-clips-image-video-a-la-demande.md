---
title: "Fabrique à clips : générer une image, la valider, la mettre en mouvement"
date: 2027-01-01
excerpt: "Une image à 0,01 $ validée avant un clip à 0,20 $, un ping-pong ffmpeg qui double la durée gratuitement, et un petit serveur qui orchestre sans GPU : l'architecture, les coûts réels et les bugs d'une fabrique de clips de 5 secondes."
lang: fr
translationOf: 2027-01-01-fabrique-a-clips-image-to-video-on-demand
draft: false
---

![Couverture Fabrique à clips : une image validée devient un clip vidéo en boucle](/writing/fabrique-a-clips/cover.webp)

*Application privée, mono-utilisateur, hébergée sur mon serveur personnel. L'adresse n'est pas publiée ici : cet article parle de technique, de coûts et d'apprentissages — pas d'accès.*

## Le problème : payer la vidéo avant de savoir ce qu'elle montre

Générer une vidéo par IA coûte vingt fois une image. C'est l'ordre de grandeur qui structure tout le reste : une image de départ coûte environ **0,01 $**, un clip de 5 secondes **0,20 $**. Générer directement la vidéo depuis un texte, c'est payer le tarif fort pour découvrir après coup que le cadrage dérive, que les mains sont absurdes ou que le sujet n'est tout simplement pas celui qu'on voulait.

La réponse tient en une phrase : **valider l'image avant de payer le clip**. Un centime pour regarder quatre propositions, choisir, retoucher — puis seulement engager le coût vidéo sur un still dont on sait exactement à quoi il ressemble. C'est toute l'architecture de la Fabrique à clips, une petite application privée construite en quelques semaines sur mon serveur habituel.

## Ce que fait la Fabrique à clips

Quatre étapes, un seul fichier de code, aucun GPU local :

```
Idée (texte libre)
    │
    ├─ 1 · Cadrage LLM ──────► prompt structuré (image + mouvement + dialogue)
    │                            │
    ├─ 2 · Galerie d'images ──► 4 propositions, une validée
    │                            │
    ├─ 3 · Variation ─────────► retouches depuis l'image choisie
    │                            │
    └─ 4 · Direction + vidéo ─► mouvement, dialogue, son, clip
                                 │
                    ffmpeg local : ré-encodage web,
                    extension gratuite, montage en lecture
```

Le serveur ne fait **aucune inférence**. Il orchestre : il compile le prompt avec un LLM, appelle des API spécialisées (image, vidéo, voix — toutes chez le même fournisseur, en paiement à l'usage), rabat les médias, les ré-encode avec `ffmpeg`, et les sert au navigateur. Le serveur lui-même est un nano Lightsail qui héberge déjà mes autres projets personnels : l'application tourne en loopback derrière un tunnel sortant et une authentification SSO, pour une trentaine de mégaoctets de RAM au repos. Coût d'hébergement marginal : **zéro** — la machine existe déjà.

Le reste de cet article, ce sont les décisions qui ont compté — et les bugs qui ont coûté le plus cher en temps.

## Décision 1 — l'image d'abord, la dépense ensuite

Le pipeline est séquentiel et chaque étape est verrouillée par la précédente :

- **Cadrage** : une idée en français libre devient, via un LLM, trois prompts structurés — image, mouvement, dialogue — éditables à la main. Le cadrage est rejoué automatiquement si l'idée change ; il coûte de l'ordre du dix-millième de dollar par appel, autant dire rien.
- **Galerie** : 4 propositions d'image pour un centime pièce. On en choisit une, on la valide — ou on la retouche.
- **Variation** : retoucher une image existante (0,04 $ l'édition) préserve l'identité du sujet, là où régénérer repart de zéro. C'est le mécanisme central de cohérence du projet : **on ne régénère jamais, on édite**.
- **Vidéo** : seulement ensuite — le clip coûte vingt fois l'image, il se lance sur un still validé et une direction écrite.

Session réelle mesurée pendant le développement : cadrage (0,0002 $) + 4 images (0,04 $) + 1 retouche (0,04 $) + 1 clip 480p (0,20 $) = **0,2802 $** pour un premier clip complet, voix non comprise.

## Décision 2 — cinq secondes louées, dix secondes livrées

Le poste dominant, ce sont les clips natifs. La parade n'est pas chez le fournisseur, elle est chez moi, dans `ffmpeg`, pour **0 $ d'API** :

- **Ping-pong** : le clip repart en sens inverse après la fin. 5 s générées → **10 s lisibles**. Le son éventuel reste en avant sur la première moitié — jamais inversé, ce qui éviterait une voix à l'envers sur la seconde.
- **Ralenti ×1,25** (`setpts`) : 5 s → ~6,3 s, pour les mouvements lents — fumée, eau, travelling.
- **Boucle fondue** : un crossfade de 0,5 s entre la fin et le début rend la jonction invisible en lecture bouclée, à durée constante.

Vérifiés à l'unité près sur des clips de test (10,000 s, 6,250 s, 5,000 s). La leçon est générale : **entre le clip généré et le clip livré, il y a un post-traitement local gratuit** qui vaut plus cher que beaucoup de paramètres de génération.

## Décision 3 — chaque modèle a son dialecte de prompt

C'est l'apprentissage le plus contre-intuitif du projet. J'utilise trois familles de modèles d'image, et le même prompt ne leur parle pas du tout de la même façon :

- Le modèle par défaut (famille FLUX, encodeur de texte T5) comprend la **prose longue** : descriptions en phrases, positions, comptages. Il suit le prompt au plus près.
- Le modèle photo alternatif est un checkpoint **SDXL** : ses encodeurs CLIP tronquent à ~77 tokens par encodeur et comprennent mal les phrases. Le même prompt devient une suite de **tags courts**, sujet en premier, qualité en dernier, plafonnée à ~340 caractères, avec ses propres paramètres (CFG, steps, formats d'image natifs SDXL comme 832×1216 plutôt que 720×1280). Sans cette traduction, il « prend une partie du prompt et fait le reste au hasard » — exactement le symptôme vécu pendant deux jours.
- Le modèle rapide (distillé en 8 étapes) est plafonné en qualité par construction : utile en secours, jamais en défaut.

Le cadrage produit donc **deux formulations du même prompt**, et l'appel choisit la dialecte du modèle demandé. Et il reste des plafonds architecturaux qu'aucun prompt ne lève : compter cinq personnages différenciés reste l'apanage des modèles à encodeur T5, pas de SDXL.

## Décision 4 — tout est asynchrone, sinon le tunnel coupe

Les générations durent de quelques secondes à plusieurs minutes ; le tunnel d'accès coupe les requêtes au bout d'environ cent secondes. La première version synchrone a produit exactement le bug prévu : **HTTP 502 sur la galerie**, images perdues.

La règle est devenue mécanique : **tout job long est asynchrone** — cadrage, galerie, retouche, clip, voix, assemblage — avec un statut persisté et un polling côté navigateur. Deux incidents ont suivi, très instructifs :

- **Le verrou global** : les jobs prenaient un verrou pendant leurs appels fournisseur ; un cadrage finissait donc bloqué derrière une génération d'images. Le verrou ne couvre plus que recharger/facturer/sauver, jamais les appels réseau.
- **La lecture qui écrase** : rafraîchir l'affichage d'une session réécrivait son état complet sur le disque — y compris, parfois, l'état *avant* la fin d'un job qui venait de se terminer entre-temps. Résultat : des statuts « en cours » fantômes pour toujours. Les lectures ne sauvegardent plus jamais ; et au démarrage, le service marque « échoué — relancer » tout statut resté en cours, pour ne jamais poller indéfiniment sur un thread mort.

## Décision 5 — la cohérence se chaîne par les images fixes

Pour une scène en plusieurs plans, la tentation est de chaîner les vidéos (dernière image du clip 1 → première du clip 2). La dérive s'accumule et un échec se propage. Le mécanisme retenu est inverse : **chaîner les stills**.

Chaque plan suivant se décrit en langage libre (« elle traverse la pièce vers la fenêtre, lumière du soir ») ; le LLM reformule en gardant les mêmes personnages, puis **quatre candidates** sont générées par édition du still précédent. On en valide une : c'est le still du plan suivant, et on itère. Les clips se lisent ensuite enchaînés dans un lecteur de montage — suivant/précédent, vignettes, boucle — sans même avoir à produire un fichier assemblé.

Pour les voix, même pragmatisme : les voix premium sont les plus naturelles mais certaines filtrent les textes qu'on leur soumet ; le modèle voix économique, lui, ne filtre pas mais sonne robotique. La production choisit la voix premium et **retombe automatiquement sur l'économique en cas de refus**, avec une note visible sur le clip — fini les clips muets sans explication, vécus deux fois avant le correctif.

## Les coûts, honnêtement

Sur recharge prépayée (environ 10 $ au départ, aucun abonnement) :

| Poste | Coût unitaire mesuré |
|---|---|
| Cadrage LLM | ~0,0002 – 0,001 $ |
| Image (défaut) | 0,01 $ |
| Retouche / candidate de plan suivant | 0,04 $ |
| Clip muet 480p, 5 s | 0,20 $ |
| Clip muet 720p, 5 s | 0,40 $ |
| Clip sonore natif 768p, 5 s | 0,17 $ |
| Voix premium, une réplique | ~0,005 $ |
| Voix économique, une réplique | ~0,0003 $ |
| Extension locale (ping-pong, ralenti, boucle) | **0 $** |

Deux garde-fous : un **plafond par session** (3 $, relevé après usage réel — 1 $ ne couvrait pas trois plans) vérifié avant chaque appel payant, avec cotation exacte et gratuite de chaque clip avant lancement ; et le solde prépayé lui-même, borne physique de la dépense. Le serveur, mutualisé avec mes autres projets, ne coûte rien de plus.

## Les limites, honnêtement

- **Pas d'inférence locale**, et ce n'est pas négociable sur un nano à 2 vCPU : tout dépend d'API externes, de leurs files d'attente (un cadrage a pris plus de 240 s un jour) et de leurs politiques, qui changent sans versionning.
- **Les groupes et les comptages** restent le point faible des modèles SDXL ; les scènes complexes sont réservées au modèle par défaut.
- **Les scènes d'action soutenue** restent fragiles chez les fournisseurs ; le pipeline suppose des plans courts et ambiants plutôt que des séquences longues.
- **La qualité du repli vocal** : quand la voix premium refuse un texte, Kokoro prend le relais — intelligible, mais robotique.
- **Le montage est une lecture**, pas encore un fichier : l'assemblage ffmpeg existe côté API mais l'interface a choisi l'enchaînement en lecture, plus simple et gratuit.

## Ce que j'en retire

Trois choses, applicables bien au-delà de ce projet. D'abord, **valider à 0,01 $ avant de payer 0,20 $** : quand les coûts par étape varient de 1 à 20, la séquence des validations *est* l'architecture. Ensuite, **le post-traitement local déplace la frontière du payant** : doubler une durée avec `ffmpeg` coûte un calcul que le serveur faisait déjà, pas un appel de plus. Enfin, **les états asynchrones sont le vrai produit** : statuts persistés, résultats tardifs ignorés après annulation, lectures qui ne doivent jamais écrire — c'est là, et non dans les modèles, que se sont joués la plupart des incidents.

La Fabrique à clips n'est pas un produit. C'est une petite usine personnelle, construite pour apprendre ce que coûte réellement — en argent, en latence et en bugs — une génération d'image et de vidéo de bout en bout.
