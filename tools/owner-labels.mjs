/* The owner's 示意-type labels (2026-12-08): words that mark a picture or its text as not the real thing. One
   case-insensitive pattern for every gate that reads alts, aria-labels or the text drawn in a scene. A picture says
   what it shows; none of these words go on it. Status words a product screen really shows (贸易术语 待确认, a field
   still to fill) are the product's own content and are not on this list. */
export const OWNER_LABELS = /示意|示例|仅供参考|参考图|效果图|演示数据|占位|虚构|illustrat|placeholder|coming soon|demo data|dummy|mock-?up|fictitious|for reference only|\bsample (?:image|data)\b/i;
