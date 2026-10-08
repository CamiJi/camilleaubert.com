---
name: design-audit
description: "Audit visuel rapide d'une page web avec le MCP chrome-devtools : screenshot desktop/mobile, erreurs console, requêtes réseau lentes. Use when the user asks to 'checker le rendu', 'auditer visuellement', 'design audit', or before/after any UI change on sideprojects (portfolio, Nestor)."
---

# Design Audit — audit visuel express

Audit visuel d'une page via les outils MCP `chrome-devtools` (headless, viewport
1280×720). URLs : toujours depuis `docs/URLS.md` — ne jamais inventer un domaine.

## Procédure

1. **Naviguer** vers la page cible (`navigate_page`) — URL validée par `docs/URLS.md`
2. **Screenshot desktop** (`take_screenshot`, full page)
3. **Console** (`list_console_messages`) → signaler toute erreur/warning JS
4. **Réseau** (`list_network_requests`) → lister les requêtes > 500 ms ou en échec
5. **Mobile** : re-naviguer avec viewport 375×812 (`--viewport` du serveur MCP fixe
   la base ; utiliser `resize_page` si disponible, sinon noter "check mobile à faire")
6. **Rapport** en tableau :

| Check | Résultat | Gravité |
|---|---|---|
| Rendu desktop | 📷 capture décrite | — |
| Erreurs console | N | bloquant/mineur |
| Requêtes lentes | liste | optimisable |
| Hiérarchie visuelle | observation | suggestion |

## Règles

- Audit **lecture seule** : jamais de modification de code dans ce skill
- 1 page par exécution — pour un audit multi-pages, répéter avec des URLs listées par l'utilisateur
- Les captures et observations vont dans le rapport final, pas de fichier créé
