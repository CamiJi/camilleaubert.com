---
title: "GeoVigi : une veille d'emploi qui part de ton CV"
date: 2026-12-07
excerpt: "Un CV en entrée, un mail trié en sortie, toutes les 72 heures. Ce que vingt-cinq sources publiques, un LLM à 0,00026 $ la tâche et une migration de base ratée m'ont appris sur la veille automatisée."
lang: fr
translationOf: 2026-12-07-geovigi-a-job-watch-that-starts-from-your-cv
draft: false
---

![GeoVigi — un CV, vingt-cinq sources publiques, un mail trié](/writing/geovigi/cover.webp)

*Projet personnel, en service depuis octobre 2026. Deux profils réels l'utilisent ; les prénoms et les CV sont volontairement absents de cet article.*

## Le problème n'est pas de trouver des offres

Tous les job boards résolvent le même problème : afficher beaucoup d'offres. Aucun ne résout le mien, qui est l'inverse — **supprimer**. Une recherche « directeur d'hôtel » ou « géologue » sur un site généraliste renvoie trois cents annonces, dont la quasi-totalité sans rapport : des postes RH qui mentionnent le secteur, des thèses, des concours publics, des annonces périmées.

Un CV, en revanche, est un concentré de signaux : compétences, séniorité, langues, mobilité géographique, appétence pour un type de poste. C'est cette asymétrie qui rend le projet possible. GeoVigi prend un CV et l'utilise comme filtre, puis comme grille de notation. Deux personnes l'utilisent aujourd'hui, dans deux secteurs très différents — direction d'établissement hôtelier en Île-de-France d'un côté, géosciences national de l'autre — et c'est précisément ce qui a fait évoluer l'architecture.

![Le rapport quotidien : offres triées par adéquation, avec la justification du modèle](/writing/geovigi/mail-report.webp)

## Ce que fait GeoVigi

Trois étapes, un fichier SQLite, aucun serveur web :

```
collect.py   →   score.py   →   report.py
 25 sources       LLM note         mail du jour
 mots-clés       /100 + raison     trié par score
     ↓               ↓                  ↓
  ──────────────  SQLite  ───────────────
```

Un timer systemd utilisateur déclenche l'ensemble toutes les 72 heures. Pas de `*/3` en cron : un intervalle monotone évite la dérive aux changements de mois, et le service tourne sur le même nano que le reste de mes projets personnels. Coût d'exploitation : quelques centimes par mois, plus un process qui ne demande jamais d'attention.

Le mail ne se contente pas de classer les offres. Il ouvre sur un **baromètre — un sondage du marché sur sept jours** : nombre d'offres pertinentes relevées, comparaison avec la semaine précédente, moyenne des scores, combien passent le seuil, et le cumul depuis le début. Sur un relevé récent : 80 offres sur la semaine contre 48 la précédente (+67 %), 22 au-dessus du seuil sur 81 notées, 212 offres suivies depuis l'origine pour une moyenne de 34/100.

C'est ce qui transforme un filtre en instrument de mesure. Quand le volume double sans que la moyenne bouge, ce n'est pas le marché qui s'ouvre : c'est une source qui s'est mise à publier plus large. Et quand la moyenne monte alors que le volume baisse, il y a matière à regarder de près.

Le reste de cet article, ce sont les décisions qui ont compté — et les deux qui m'ont coûté quelque chose.

## Décision 1 — ce qu'on refuse de scraper compte autant que ce qu'on collecte

LinkedIn est absent, et ce n'est pas un oubli. Il n'existe pas d'API de recherche d'emploi publique en libre-service : la *Job Posting API* sert à **publier** des offres, pas à les lire, et le programme partenaire est sur candidature. Le scraping, lui, viole les conditions d'utilisation et expose le compte de la personne à un blocage. Une veille qui fait bannir son utilisateur n'est pas une veille.

Même logique ailleurs. **Earthworks Jobs** publiait des annonces parfaitement exploitables en JSON-LD — et interdit explicitement les outils automatisés au §2.7 de ses conditions. Rejeté. **Talent.com** renvoie une page dynamique sans structure exploitable. **Indeed**, **APEC** et **Jooble** répondent 403. **EURAXESS** est accessible mais son filtre `geologist` ne filtre rien : dix offres récentes hors sujet, un RSS en 404. Désactivé jusqu'à ce que le formulaire POST soit compris.

Ce qui reste tient dans **vingt-cinq sources** : trois recherches EGU, une quinzaine de pages métier HelloWork et France Travail (par métier, jamais par mot-clé, pour rester dans le `robots.txt`), Reed UK, L'Hôtellerie Restauration, Michael Page, le flux RSS du Journal des Palaces et trois API JSON généralistes. La discipline est simple et non négociable : `robots.txt` respecté, `User-Agent` identifiable, une requête par seconde, pas de navigateur headless — le nano n'a pas la RAM, et un site ne mérite pas un Chrome pour livrer du HTML.

Une source mérite d'être racontée, parce qu'elle illustre le coût caché d'un agrégateur. **Journal des Palaces** publie un flux RSS propre, mais son Cloudflare répond 403 à l'IP du nano. Plutôt que de renoncer ou de simuler un navigateur, le collecteur passe par un proxy de lecture (`r.jina.ai`) qui rend le flux en Markdown. C'est une dépendance à un tiers, avec ses propres limites de débit et son propre format — d'où la ligne **« Sources : 25/25 OK »** en tête de chaque mail : elle mesure la santé de la collecte, pas seulement son volume. Un parseur qui casse se voit dans la première ligne.

C'est la partie la moins spectaculaire du projet et celle qui a pris le plus de temps. **La qualité d'une veille se mesure d'abord à ce qu'elle refuse d'ingérer.**

## Décision 2 — le score s'appelle « adéquation /100 », pas « probabilité »

On pourrait afficher un pourcentage de chances d'obtenir le poste. Ce serait inventé. On ne connaît ni le nombre de candidats, ni le process, ni le budget, ni le recruteur. Le modèle ne sait rien de tout ça.

Ce qu'il sait faire, c'est lire une offre et un parcours, puis argumenter un degré de correspondance. Alors la métrique s'appelle ce qu'elle est : une **adéquation sur 100**, accompagnée d'une justification en quelques phrases. C'est moins vendeur et beaucoup plus utile — quand un score surprend, la raison est juste à côté.

## Décision 3 — le coût par tâche, pas le prix du token

C'est la partie la plus contre-intuitive du projet, et la plus reproductible.

Scorer une offre, c'est un appel LLM assez court : un prompt, un verdict structuré. J'ai donc mesuré **le coût réel par tâche** plutôt que le tarif au million de tokens : dix offres réelles, le même profil, `temperature 0`, coût exact relevé dans l'usage OpenRouter.

- **`google/gemini-3.7-flash`** — 0,00292 $ par tâche, soit 11× la référence. 5,9 s, 547 tokens de sortie. Fiable à 10/10.
- **`xiaomi/mimo-v2.6-flash`** — 0,00026 $ par tâche. 5,4 s, 597 tokens de sortie. Fiable à 10/10. C'est le modèle gardé.
- **`qwen/qwen3.7-flash`** — 0,00044 $ par tâche, soit **1,7× plus cher que MiMo malgré des tarifs 2 à 5 fois inférieurs**. 41,6 s, 2 784 tokens de sortie, 9/10 (un HTTP 429), et deux décisions inversées au seuil de sélection : une offre notée 94 est sortie à 65, une offre à 45 est passée à 55.

La leçon tient en une ligne : **ce qui est facturé, c'est la sortie**. Le raisonnement caché de Qwen est facturé comme du texte généré, à chaque appel — d'où un coût par tâche supérieur alors que l'affiche tarifaire est plus basse, avec huit fois plus de latence et une fiabilité dégradée.

Un benchmark public ne dit rien de ça. Il faut mesurer sa propre tâche. Le script est dans le dépôt (`bench_cost.py`) et se relance avec n'importe quel candidat modèle, ce qui compte dans un domaine où les catalogues changent tous les mois.

## Décision 4 — le CV ne part jamais tel quel

Un CV contient un nom, une adresse, un téléphone, un e-mail. Rien de tout ça n'est utile pour juger une adéquation.

Avant chaque appel, le code retire l'en-tête et le bloc Contact, et ne transmet que le parcours professionnel avec une localisation volontairement grossière (« France »). Le scoring a besoin des compétences, de la séniorité et de la zone de mobilité ; il n'a pas besoin de savoir qui est la personne.

C'est de la minimisation de données élémentaire, et c'est aussi ce qui rend le projet transposable à quelqu'un d'autre sans lui demander de confiance aveugle.

## Le jour où le mail a envoyé sept doublons

Le projet a démarré mono-profil, avec le score et la date d'envoi stockés directement dans la table `offers`. Le passage au multiprofil a déplacé ces informations dans `scores` et `reports` — proprement, avec une migration.

Sauf que la migration attribuait les lignes historiques « au destinataire historique », retrouvé par ordre de priorité. Sur une base où deux profils coexistaient déjà, cet ordre s'est trompé. Les scores et les rapports se sont retrouvés rattachés à un profil `default` invisible pour les profils actifs. Conséquence mécanique : la déduplication ne voyait plus les offres déjà envoyées, et **sept doublons sont partis dans la boîte de Quentin le 10 novembre**.

Le correctif n'est pas glamour : une résolution explicite de l'ancien profil (`VIGIE_LEGACY_PROFILE`, puis le profil actif unique, puis la correspondance avec le destinataire configuré), un avertissement explicite quand l'historique ne peut pas être rattaché, et un test de non-régression sur la migration.

La vraie leçon n'est pas technique. Sur un projet personnel, on croit qu'une migration de schéma est un détail parce que **les données sont là**. Elles y étaient. Elles n'étaient plus rattachées. Deux notions différentes, et un mail de trop pour l'apprendre.

## Le diable est dans le rayon

Un des deux profils cherche en France, avec une contrainte de mobilité réelle. Une offre à 300 km est du bruit, même avec un score de 95.

Le géocodage passe par la Base Adresse Nationale, et la règle est une coupure dure au-delà de 45 km. Ce n'est pas un paramètre de scoring que le modèle peut négocier : c'est un filtre appliqué après, parce qu'une contrainte de vie ne se moyenne pas avec une appétence professionnelle. L'autre profil, lui, reste national — d'où le passage en configuration par profil plutôt qu'en dur dans le code.

## Les limites, honnêtement

- **Pas de web app, et c'est un choix.** Un mail trié force le classement ; un dashboard invite à scroller. Le format contraint aussi le produit : quinze offres maximum, pas trois cents.
- **Les faux positifs existent.** Arnaques, thèses, concours publics. Le verdict `hors-profil` du modèle les plafonne, mais il faut surveiller.
- **Les sources sont fragiles.** Un site qui change sa page casse une source. Le `--check` sert à ça, et il faut le relancer après chaque modification.
- **France Travail reste sur sa page publique** faute d'identifiants OAuth pour l'API officielle. C'est la prochaine vraie amélioration : plus stable, mieux structurée, et légitime.

## Ce que j'en retire

GeoVigi n'est pas un produit. C'est un exercice de discipline appliqué à un problème personnel : refuser les sources faciles, nommer honnêtement une métrique, mesurer un coût au lieu de lire un tarif, minimiser les données envoyées, et traiter une migration de base comme une opération à risques même quand la base fait 700 Ko.

Et au bout du compte, un mail de quinze lignes toutes les 72 heures — qui fait gagner le temps qu'il a coûté à construire.
