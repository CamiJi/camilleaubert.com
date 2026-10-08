# Skill: ai-discoverability

Rendre un site portfolio/site perso **lisible par les IA** (ChatGPT, Claude, Perplexity,
Gemini) : fichiers dédiés, données structurées, robots IA explicites.

## Quand l'utiliser

- Création ou refonte d'un site perso / portfolio / sideproject
- Audit « est-ce que les IA me trouvent et me décrivent bien ? »
- Après toute modification majeure de contenu (regénérer les fichiers dérivés)

## Checklist d'audit

1. **`/llms.txt`** (racine) : index markdown du site pour LLMs — convention llmstxt.org
   - Titre + blockquote de présentation (30 mots max, la « carte d'identité »)
   - Sections : pages principales avec URL + description d'une ligne
   - Une entrée par contenu utile (projets, articles…)
   - Lien vers `/persona.json` et `/llms-full.txt`
2. **`/llms-full.txt`** : le contenu intégral en markdown — pour les LLMs sans crawling JS
3. **`/persona.json`** : identité structurée (nom, métiers, crédits, langues, contact,
   sameAs). Vocabulaire schema.org. Fichier PUBLIC (pas dans src/data !)
4. **`robots.txt`** : crawlers IA nommés explicitement (GPTBot, OAI-SearchBot,
   ChatGPT-User, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot,
   Google-Extended, Applebot-Extended, Amazonbot, meta-externalagent) + Sitemap
5. **JSON-LD** : `Person` (home + about) avec `sameAs` complet, `CreativeWork`/`VideoGame`
   par fiche projet — vérifier validité (JSON.parse)
6. **Sitemap + hreflang + x-default** si site bilingue (langue par défaut = x-default)

## Implémentation Astro (référence : sideprojects/earlyreflect)

- `src/pages/llms.txt.ts` / `llms-full.txt.ts` : endpoint `GET()` généré depuis
  `getCollection` → toujours synchronisé avec le contenu
- `public/persona.json`, `public/robots.txt` : statiques
- Générer à chaque changement de contenu : rebuild = regénération

## Pièges

- Ne JAMAIS mettre les données IA seulement dans `src/data/` (invisible des agents)
- `persona.json` ≠ CV détaillé : une fiche dense mais courte, orientée faits vérifiables
- Ne pas promettre dans `llms.txt` des pages inexistantes (le crawler vérifiera)
- Après bascule de domaine : regénérer sitemap/robots/persona avec la bonne URL

## Commandes

```bash
node scripts/audit.mjs          # audit statique complet (SEO/a11y/liens) du dist/
```
