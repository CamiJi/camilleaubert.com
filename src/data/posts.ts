/**
 * URL slug d'un article : l'identifiant du fichier (nom sans .md) privé de son
 * préfixe de date.
 *
 *     "2026-12-06-second-cerveau-souverain" -> "second-cerveau-souverain"
 *
 * Les dates restent dans le nom de fichier et dans le frontmatter (tri, sitemap,
 * JSON-LD) ; elles n'ont pas à apparaître dans l'URL publique. Les anciennes
 * URL datées sont redirigées en 301 par nginx (voir nginx.conf).
 */
export function slugOf(id: string): string {
  return id.replace(/^\d{4}-\d{2}-\d{2}-/, "");
}
