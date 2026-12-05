/** Page-by-page layout of the content manager. Single texts live in page_content, repeating lists in content_items. */

export interface PageTextField {
  page: string;
  key: string;
  label: string;
  long?: boolean;
  /** Shown as an on/off switch ("yes"/"no") */
  toggle?: boolean;
  /** Shown as an image picker; the chosen image name is stored in both languages */
  image?: boolean;
}

export interface PageListField {
  page: string;
  group: string;
  label: string;
  itemLabel: string;
  /** Which text columns the website uses for this list */
  uses: { title?: string; body?: string; image?: string };
}

export interface PageBlock {
  title: string;
  description?: string;
  texts?: PageTextField[];
  lists?: PageListField[];
}

export interface AdminPage {
  slug: string;
  title: string;
  description: string;
  /** Database page names whose rows belong here */
  dbPages: string[];
  blocks: PageBlock[];
  /** Show the awards list editor at the bottom */
  awards?: boolean;
}

export const ADMIN_PAGES: AdminPage[] = [
  {
    slug: "home",
    title: "Home page",
    description: "Everything on the home page, top to bottom.",
    dbPages: ["home"],
    blocks: [
      {
        title: "Top headline",
        texts: [{ page: "home", key: "hero_image", label: "Background photo", image: true }],
        lists: [
          { page: "home", group: "hero_title", label: "Big headline lines", itemLabel: "Line", uses: { title: "Text" } },
          { page: "home", group: "hero_sub", label: "Tagline words", itemLabel: "Word", uses: { title: "Text" } },
        ],
      },
      {
        title: "Banner",
        texts: [
          { page: "home", key: "banner_title", label: "Banner title" },
          { page: "home", key: "banner_body", label: "Banner text", long: true },
        ],
      },
      {
        title: "Core values",
        texts: [
          { page: "home", key: "values_title", label: "Section title" },
          { page: "home", key: "values_cta", label: "Button text" },
        ],
        lists: [
          { page: "home", group: "values", label: "Value cards", itemLabel: "Value", uses: { title: "Title", body: "Description" } },
        ],
      },
      {
        title: "Products selection",
        description: "The product cards themselves are edited under Products.",
        texts: [
          { page: "home", key: "selection_title", label: "Section title" },
          { page: "home", key: "inquiry", label: "Inquiry button text" },
        ],
      },
      {
        title: "Statistics",
        texts: [{ page: "home", key: "stats_image", label: "Background photo (behind statistics and fleet)", image: true }],
        lists: [
          { page: "home", group: "stats", label: "Numbers", itemLabel: "Statistic", uses: { title: "Number", body: "Label" } },
        ],
      },
      {
        title: "Fleet",
        texts: [
          { page: "home", key: "fleet_title", label: "Section title" },
          { page: "home", key: "fleet_image", label: "Default photo (used when a vehicle has no photo)", image: true },
        ],
        lists: [
          { page: "home", group: "fleet", label: "Fleet cards", itemLabel: "Vehicle", uses: { title: "Title", body: "Description", image: "Vehicle photo" } },
        ],
      },
    ],
  },
  {
    slug: "about",
    title: "About page",
    description: "Company story and key numbers.",
    dbPages: ["about"],
    blocks: [
      {
        title: "Heading",
        texts: [
          { page: "about", key: "hero_title", label: "Top title" },
          { page: "about", key: "section_title", label: "Section title" },
          { page: "about", key: "hero_image", label: "Top banner photo", image: true },
        ],
      },
      {
        title: "Company story",
        texts: [{ page: "about", key: "story_image", label: "Photo next to the story", image: true }],
        lists: [
          { page: "about", group: "paragraphs", label: "Paragraphs", itemLabel: "Paragraph", uses: { body: "Paragraph" } },
        ],
      },
      {
        title: "Key numbers",
        lists: [
          { page: "about", group: "stats", label: "Numbers", itemLabel: "Statistic", uses: { title: "Number", body: "Label" } },
        ],
      },
    ],
  },
  {
    slug: "contact",
    title: "Contact page",
    description: "Notice banner, contact form wording and office addresses.",
    dbPages: ["contact", "footer"],
    blocks: [
      {
        title: "Notice banner",
        texts: [
          { page: "contact", key: "banner_enabled", label: "Show the banner", toggle: true },
          { page: "contact", key: "banner_title", label: "Banner heading" },
          { page: "contact", key: "banner_cta", label: "Banner button text" },
        ],
      },
      {
        title: "Introduction",
        texts: [
          { page: "contact", key: "title", label: "Page title" },
          { page: "contact", key: "intro", label: "Intro text", long: true },
        ],
      },
      {
        title: "Contact form",
        texts: [
          { page: "contact", key: "name", label: "Name field label" },
          { page: "contact", key: "email", label: "Email field label" },
          { page: "contact", key: "message", label: "Message field label" },
          { page: "contact", key: "submit", label: "Send button" },
          { page: "contact", key: "sent", label: "Success message" },
          { page: "contact", key: "failed", label: "Error message" },
        ],
      },
      {
        title: "Head office",
        texts: [{ page: "contact", key: "head_office", label: "Office name" }],
        lists: [
          { page: "contact", group: "head_office_lines", label: "Address lines", itemLabel: "Line", uses: { body: "Text" } },
        ],
      },
      {
        title: "Jakarta office",
        texts: [{ page: "contact", key: "jakarta", label: "Office name" }],
        lists: [
          { page: "contact", group: "jakarta_lines", label: "Address lines", itemLabel: "Line", uses: { body: "Text" } },
        ],
      },
      {
        title: "Footer",
        texts: [{ page: "footer", key: "head_office", label: "Head office label in footer" }],
      },
    ],
  },
  {
    slug: "blog",
    title: "Blog & awards",
    description: "Page title and the awards list.",
    dbPages: ["blog"],
    blocks: [{ title: "Heading", texts: [{ page: "blog", key: "title", label: "Page title" }] }],
    awards: true,
  },
];

export function adminPageBySlug(slug: string): AdminPage | undefined {
  return ADMIN_PAGES.find((p) => p.slug === slug);
}
