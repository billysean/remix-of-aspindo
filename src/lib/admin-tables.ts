/** A column that stores another row's id, shown as a readable name instead. */
export interface AdminReference {
  /** Table the id points at */
  table: string;
  /** Columns joined to build the readable label */
  labelColumns: string[];
  /** Optional grandparent lookup, used to prefix the label */
  parent?: { column: string; reference: AdminReference };
}

export interface AdminSection {
  /** URL segment for the editor page */
  slug: string;
  /** Database table backing the section */
  table: string;
  title: string;
  description: string;
  /** Columns used to order rows (in priority order) */
  orderBy: string[];
  /** Columns that are hidden from the editor form */
  hidden?: string[];
  /** Columns rendered as a multi-line textarea */
  longText?: string[];
  /** Can rows be added / removed? */
  fixedRows?: boolean;
  /** Column used as the heading of each row card */
  labelColumns: string[];
  /** Id columns rendered as a name picker */
  references?: Record<string, AdminReference>;
}

/** Shared reference definitions */
const PRODUCT_REF: AdminReference = { table: "products", labelColumns: ["title_en"] };
const GRANULAR_REF: AdminReference = { table: "granular_asphalt_products", labelColumns: ["name_en"] };
const PRODUCT_CARD_REF: AdminReference = {
  table: "product_cards",
  labelColumns: ["title_en"],
  parent: { column: "product_id", reference: PRODUCT_REF },
};

export const ADMIN_SECTIONS: AdminSection[] = [
  {
    slug: "general",
    table: "site_settings",
    title: "General settings",
    description: "Contact email, WhatsApp number, copyright and language labels.",
    orderBy: ["key"],
    fixedRows: true,
    labelColumns: ["key"],
  },
  {
    slug: "navigation",
    table: "nav_items",
    title: "Navigation",
    description: "Header menu labels and the product dropdown entries.",
    orderBy: ["placement", "sort_order"],
    labelColumns: ["placement", "key"],
  },
  {
    slug: "page-text",
    table: "page_content",
    title: "Page text",
    description: "Single pieces of text on the home, about, contact, blog and footer pages.",
    orderBy: ["page", "key"],
    longText: ["value_en", "value_id"],
    labelColumns: ["page", "key"],
  },
  {
    slug: "page-lists",
    table: "content_items",
    title: "Page lists",
    description: "Repeating items: hero lines, core values, statistics, fleet, addresses.",
    orderBy: ["page", "group_key", "sort_order"],
    longText: ["body_en", "body_id"],
    labelColumns: ["page", "group_key"],
  },
  {
    slug: "awards",
    table: "awards",
    title: "Awards",
    description: "The award list shown on the Blog page.",
    orderBy: ["sort_order"],
    labelColumns: ["year", "title"],
  },
  {
    slug: "products",
    table: "products",
    title: "Products",
    description: "Asphalt, LPG, BBM and Seafood product pages and home page cards.",
    orderBy: ["sort_order"],
    longText: ["desc_en", "desc_id", "lines_en", "lines_id", "mail_body"],
    labelColumns: ["slug"],
  },
  {
    slug: "product-cards",
    table: "product_cards",
    title: "Product cards",
    description: "The cards shown at the top of each product page.",
    orderBy: ["product_id", "sort_order"],
    labelColumns: ["product_id", "title_en"],
    references: { product_id: PRODUCT_REF },
  },
  {
    slug: "product-card-lines",
    table: "product_card_lines",
    title: "Product card lines",
    description: "The bullet lines inside each product card.",
    orderBy: ["card_id", "sort_order"],
    labelColumns: ["card_id", "text_en"],
    references: { card_id: PRODUCT_CARD_REF },
  },
  {
    slug: "product-paragraphs",
    table: "product_paragraphs",
    title: "Product paragraphs",
    description: "Body text and coming-soon text on the product pages.",
    orderBy: ["product_id", "kind", "sort_order"],
    longText: ["body_en", "body_id"],
    labelColumns: ["product_id", "kind"],
    references: { product_id: PRODUCT_REF },
  },
  {
    slug: "product-logos",
    table: "product_logos",
    title: "Partner logos",
    description: "Logos shown on the product pages.",
    orderBy: ["product_id", "sort_order"],
    labelColumns: ["product_id", "media_key"],
    references: { product_id: PRODUCT_REF },
  },
  {
    slug: "granular-products",
    table: "granular_asphalt_products",
    title: "Granular asphalt (BGA / LGA)",
    description: "Every field on the two granular asphalt pages.",
    orderBy: ["sort_order"],
    longText: [
      "introduction_en",
      "introduction_id",
      "lab_description_en",
      "lab_description_id",
      "inquiry_body_en",
      "inquiry_body_id",
    ],
    labelColumns: ["slug"],
  },
  {
    slug: "granular-lines",
    table: "granular_asphalt_lines",
    title: "Granular asphalt lines",
    description: "Overview and application lines for BGA and LGA.",
    orderBy: ["product_id", "kind", "sort_order"],
    longText: ["text_en", "text_id"],
    labelColumns: ["product_id", "kind", "text_en"],
    references: { product_id: GRANULAR_REF },
  },
  {
    slug: "granular-benefits",
    table: "granular_asphalt_benefits",
    title: "Granular asphalt benefits",
    description: "Benefit cards for BGA and LGA.",
    orderBy: ["product_id", "sort_order"],
    longText: ["description_en", "description_id"],
    labelColumns: ["product_id", "title_en"],
    references: { product_id: GRANULAR_REF },
  },
];

export const ADMIN_TABLES = ADMIN_SECTIONS.map((s) => s.table);

/** Sidebar grouping. Product tables are edited through the product hub, so they are not listed here. */
export const ADMIN_GROUPS: { title: string; slugs: string[] }[] = [
  { title: "Site", slugs: ["general", "navigation"] },
];


export function sectionBySlug(slug: string): AdminSection | undefined {
  return ADMIN_SECTIONS.find((s) => s.slug === slug);
}

export const SYSTEM_COLUMNS = ["id", "created_at", "updated_at"];

export function humanizeColumn(column: string, allColumns: string[] = []): string {
  let base = column;
  let suffix = "";
  if (column.endsWith("_en")) {
    base = column.slice(0, -3);
    suffix = " (English)";
  } else if (column.endsWith("_id") && allColumns.includes(`${column.slice(0, -3)}_en`)) {
    base = column.slice(0, -3);
    suffix = " (Indonesian)";
  }
  return base.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) + suffix;
}
