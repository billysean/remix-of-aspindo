export type Lang = "en" | "id";
export type ProductSlug = string;
export type GranularAsphaltSlug = string;

export interface HomeProduct {
  slug: ProductSlug;
  title: string;
  desc: string;
  lines?: string;
  image: string;
  mailSubject: string;
  mailBody: string;
}

export interface ProductCard {
  title: string;
  lines: string[];
}

export interface ProductInfo {
  slug: ProductSlug;
  hero: string;
  heroTitle: string;
  tag: string;
  cards: ProductCard[];
  sectionTitle?: string;
  sectionBody?: string[];
  logos?: string[];
  comingSoon?: { body: string[]; cta: string };
}

export interface Award {
  kind: string;
  year: string;
  title: string;
  by: string;
}

export interface GranularAsphaltProduct {
  slug: GranularAsphaltSlug;
  productSlug: ProductSlug;
  hero: string;
  eyebrow: string;
  name: string;
  fullName: string;
  origin: string;
  introduction: string;
  bitumenLabel: string;
  bitumenValue: string;
  useLabel: string;
  useValue: string;
  overviewTitle: string;
  overview: string[];
  applicationsTitle: string;
  applications: string[];
  benefitsTitle: string;
  benefits: Array<{ title: string; description: string }>;
  labTitle: string;
  labDescription: string;
  labPending: string;
  inquiryTitle: string;
  inquiryBody: string;
  inquiryCta: string;
  backLabel: string;
  reportImage?: string;
}

export interface LangContent {
  nav: {
    home: string;
    products: string;
    blog: string;
    about: string;
    contact: string;
    toggle: string;
    productItems: Array<{ label: string; href: string }>;
  };
  footer: {
    about: string;
    products: string;
    blog: string;
    contact: string;
    headOffice: string;
    copyright: string;
  };
  home: {
    heroTitle: string[];
    heroSub: string[];
    bannerTitle: string;
    bannerBody: string;
    valuesTitle: string;
    values: [string, string][];
    valuesCta: string;
    selectionTitle: string;
    inquiry: string;
    products: HomeProduct[];
    stats: [string, string][];
    fleetTitle: string;
    fleet: Array<{ title: string; body: string; image?: string }>;
  };
  about: {
    heroTitle: string;
    sectionTitle: string;
    paragraphs: string[];
    stats: [string, string][];
  };
  contact: {
    bannerEnabled: boolean;
    bannerTitle: string;
    bannerCta: string;
    title: string;
    intro: string;
    name: string;
    email: string;
    message: string;
    submit: string;
    sent: string;
    failed: string;
    headOffice: string;
    headOfficeLines: string[];
    jakarta: string;
    jakartaLines: string[];
  };
  blog: { title: string };
  products: Record<ProductSlug, ProductInfo>;
  granular: Record<GranularAsphaltSlug, GranularAsphaltProduct>;
}

export interface SiteContent {
  email: string;
  whatsapp: string;
  images: {
    heroHome: string;
    heroAbout: string;
    hqImg: string;
    industryBg: string;
    shipImg: string;
  };
  awards: Award[];
  logo: string;
  en: LangContent;
  id: LangContent;
}

export function mediaUrl(key: string | null | undefined): string {
  return key ? `/api/public/media/${key}` : "";
}
