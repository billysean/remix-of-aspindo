import type { Lang, SiteContent } from "@/lib/site-content";

export interface PageMeta {
  title: string;
  description: string;
}

export function productMeta(content: SiteContent, lang: Lang, slug: string): PageMeta {
  const product = content[lang].products[slug];
  const home = content[lang].home.products.find((p) => p.slug === slug);
  const name = home?.title || product?.heroTitle || slug;
  return {
    title: `${name} — Aspindo Mutual Group`,
    description:
      home?.desc ||
      product?.tag ||
      (lang === "id"
        ? `Informasi produk ${name} dari Aspindo Mutual Group.`
        : `${name} supply from Aspindo Mutual Group.`),
  };
}

export function variantMeta(content: SiteContent, lang: Lang, slug: string): PageMeta {
  const variant = content[lang].granular[slug];
  const name = variant?.name || slug;
  return {
    title: `${name} — Aspindo Mutual Group`,
    description:
      variant?.introduction?.slice(0, 180) ||
      (lang === "id"
        ? `Informasi produk ${name} dari Aspindo Mutual Group.`
        : `${name} from Aspindo Mutual Group.`),
  };
}

export function metaTags({ title, description }: PageMeta) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
