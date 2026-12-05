import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  mediaUrl,
  type Award,
  type GranularAsphaltProduct,
  type GranularAsphaltSlug,
  type HomeProduct,
  type Lang,
  type LangContent,
  type ProductInfo,
  type ProductSlug,
  type SiteContent,
} from "@/lib/site-content";


export const getSiteContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<SiteContent> => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const supabase = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
            h.delete("Authorization");
          }
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });

    const [
      settings,
      navItems,
      pageContent,
      contentItems,
      awardRows,
      productRows,
      paragraphRows,
      cardRows,
      cardLineRows,
      logoRows,
      gaRows,
      gaLineRows,
      gaBenefitRows,
      mediaRows,
    ] = await Promise.all([
      supabase.from("site_settings").select("key, value_en, value_id"),
      supabase.from("nav_items").select("*").order("sort_order"),
      supabase.from("page_content").select("page, key, value_en, value_id"),
      supabase.from("content_items").select("*").order("sort_order"),
      supabase.from("awards").select("*").order("sort_order"),
      supabase.from("products").select("*").order("sort_order"),
      supabase.from("product_paragraphs").select("*").order("sort_order"),
      supabase.from("product_cards").select("*").order("sort_order"),
      supabase.from("product_card_lines").select("*").order("sort_order"),
      supabase.from("product_logos").select("*").order("sort_order"),
      supabase.from("granular_asphalt_products").select("*").order("sort_order"),
      supabase.from("granular_asphalt_lines").select("*").order("sort_order"),
      supabase.from("granular_asphalt_benefits").select("*").order("sort_order"),
      supabase.from("media").select("key, storage_path"),
    ]);

    const hasMedia = (key: string | null | undefined) =>
      !!key && !!mediaRows.data?.find((m) => m.key === key)?.storage_path;
    const img = (key: string | null | undefined) => (hasMedia(key) ? mediaUrl(key) : "");

    const setting = (k: string) => settings.data?.find((r) => r.key === k)?.value_en ?? "";
    const pc = (page: string, k: string, lang: Lang) => {
      const row = pageContent.data?.find((r) => r.page === page && r.key === k);
      return (lang === "en" ? row?.value_en : row?.value_id) ?? "";
    };
    /** Image chosen for a page spot in the admin, falling back to the original image. */
    const pageImg = (page: string, k: string, fallback: string) => {
      const chosen = pc(page, k, "en").trim();
      return img(hasMedia(chosen) ? chosen : fallback);
    };
    const items = (page: string, group: string) =>
      (contentItems.data ?? []).filter((r) => r.page === page && r.group_key === group);
    const nav = (placement: string) =>
      (navItems.data ?? []).filter((r) => r.placement === placement && r.is_published);

    const awards: Award[] = (awardRows.data ?? []).map((a) => ({
      kind: a.kind,
      year: a.year,
      title: a.title,
      by: a.awarded_by,
    }));

    function buildLang(lang: Lang): LangContent {
      const pick = (en: string | null, id: string | null) =>
        (lang === "en" ? en : id) ?? "";

      const navHeader = nav("header");
      const navProducts = nav("products");
      const navLabel = (key: string) => {
        const row = navHeader.find((r) => r.key === key);
        return pick(row?.label_en ?? "", row?.label_id ?? "");
      };

      const products = {} as Record<ProductSlug, ProductInfo>;
      const homeProducts: HomeProduct[] = [];
      for (const p of productRows.data ?? []) {
        const slug = p.slug as ProductSlug;


        const cards = (cardRows.data ?? [])
          .filter((c) => c.product_id === p.id)
          .map((c) => ({
            title: pick(c.title_en, c.title_id),
            lines: (cardLineRows.data ?? [])
              .filter((l) => l.card_id === c.id)
              .map((l) => pick(l.text_en, l.text_id)),
          }));

        const sectionBody = (paragraphRows.data ?? [])
          .filter((r) => r.product_id === p.id && r.kind === "section")
          .map((r) => pick(r.body_en, r.body_id));
        const comingSoonBody = (paragraphRows.data ?? [])
          .filter((r) => r.product_id === p.id && r.kind === "coming_soon")
          .map((r) => pick(r.body_en, r.body_id));
        const logos = (logoRows.data ?? [])
          .filter((r) => r.product_id === p.id)
          .map((r) => img(r.media_key));

        const comingSoonCta = pick(p.coming_soon_cta_en, p.coming_soon_cta_id);

        products[slug] = {
          slug,
          hero: img(p.hero_media_key),
          heroTitle: pick(p.hero_title_en, p.hero_title_id),
          tag: pick(p.tag_en, p.tag_id),
          cards,
          ...(p.section_title_en || p.section_title_id
            ? { sectionTitle: pick(p.section_title_en, p.section_title_id) }
            : {}),
          ...(sectionBody.length ? { sectionBody } : {}),
          ...(logos.length ? { logos } : {}),
          ...(comingSoonBody.length
            ? { comingSoon: { body: comingSoonBody, cta: comingSoonCta } }
            : {}),
        };

        const lines = pick(p.lines_en, p.lines_id);
        homeProducts.push({
          slug,
          title: pick(p.title_en, p.title_id),
          desc: pick(p.desc_en, p.desc_id),
          ...(lines ? { lines } : {}),
          image: img(p.thumb_media_key),
          mailSubject: p.mail_subject,
          mailBody: p.mail_body,
        });
      }

      const granular = {} as Record<GranularAsphaltSlug, GranularAsphaltProduct>;
      for (const g of gaRows.data ?? []) {
        const slug = g.slug as GranularAsphaltSlug;
        const lines = (kind: string) =>
          (gaLineRows.data ?? [])
            .filter((l) => l.product_id === g.id && l.kind === kind)
            .map((l) => pick(l.text_en, l.text_id));

        granular[slug] = {
          slug,
          productSlug:
            (productRows.data ?? []).find((r) => r.id === g.product_id)?.slug ?? "asphalt",
          hero: img(g.hero_media_key),
          ...(img(g.report_media_key) ? { reportImage: img(g.report_media_key) } : {}),
          eyebrow: pick(g.eyebrow_en, g.eyebrow_id),
          name: pick(g.name_en, g.name_id),
          fullName: pick(g.full_name_en, g.full_name_id),
          origin: pick(g.origin_en, g.origin_id),
          introduction: pick(g.introduction_en, g.introduction_id),
          bitumenLabel: pick(g.bitumen_label_en, g.bitumen_label_id),
          bitumenValue: pick(g.bitumen_value_en, g.bitumen_value_id),
          useLabel: pick(g.use_label_en, g.use_label_id),
          useValue: pick(g.use_value_en, g.use_value_id),
          overviewTitle: pick(g.overview_title_en, g.overview_title_id),
          overview: lines("overview"),
          applicationsTitle: pick(g.applications_title_en, g.applications_title_id),
          applications: lines("application"),
          benefitsTitle: pick(g.benefits_title_en, g.benefits_title_id),
          benefits: (gaBenefitRows.data ?? [])
            .filter((b) => b.product_id === g.id)
            .map((b) => ({
              title: pick(b.title_en, b.title_id),
              description: pick(b.description_en, b.description_id),
            })),
          labTitle: pick(g.lab_title_en, g.lab_title_id),
          labDescription: pick(g.lab_description_en, g.lab_description_id),
          labPending: pick(g.lab_pending_en, g.lab_pending_id),
          inquiryTitle: pick(g.inquiry_title_en, g.inquiry_title_id),
          inquiryBody: pick(g.inquiry_body_en, g.inquiry_body_id),
          inquiryCta: pick(g.inquiry_cta_en, g.inquiry_cta_id),
          backLabel: pick(g.back_label_en, g.back_label_id),
        };
      }

      return {
        nav: {
          home: navLabel("home"),
          products: navLabel("products"),
          blog: navLabel("blog"),
          about: navLabel("about"),
          contact: navLabel("contact"),
          toggle: setting(lang === "en" ? "lang_toggle_en" : "lang_toggle_id"),
          productItems: navProducts.map((r) => {
            const label = pick(r.label_en, r.label_id);
            const badge = pick(r.badge_en, r.badge_id);
            return {
              label: badge ? `${label} · ${badge}` : label,
              href: r.href || `/products/${r.key}`,
            };
          }),
        },
        footer: {
          about: navLabel("about"),
          products: navLabel("products"),
          blog: navLabel("blog"),
          contact: navLabel("contact"),
          headOffice: pc("footer", "head_office", lang),
          copyright: setting("copyright"),
        },
        home: {
          heroTitle: items("home", "hero_title").map((r) => pick(r.title_en, r.title_id)),
          heroSub: items("home", "hero_sub").map((r) => pick(r.title_en, r.title_id)),
          bannerTitle: pc("home", "banner_title", lang),
          bannerBody: pc("home", "banner_body", lang),
          valuesTitle: pc("home", "values_title", lang),
          values: items("home", "values").map(
            (r) => [pick(r.title_en, r.title_id), pick(r.body_en, r.body_id)] as [string, string],
          ),
          valuesCta: pc("home", "values_cta", lang),
          selectionTitle: pc("home", "selection_title", lang),
          inquiry: pc("home", "inquiry", lang),
          products: homeProducts,
          stats: items("home", "stats").map(
            (r) => [pick(r.title_en, r.title_id), pick(r.body_en, r.body_id)] as [string, string],
          ),
          fleetTitle: pc("home", "fleet_title", lang),
          fleet: items("home", "fleet").map((r) => ({
            title: pick(r.title_en, r.title_id),
            body: pick(r.body_en, r.body_id),
            image: img((r as { media_key?: string | null }).media_key),
          })),
        },
        about: {
          heroTitle: pc("about", "hero_title", lang),
          sectionTitle: pc("about", "section_title", lang),
          paragraphs: items("about", "paragraphs").map((r) => pick(r.body_en, r.body_id)),
          stats: items("about", "stats").map(
            (r) => [pick(r.title_en, r.title_id), pick(r.body_en, r.body_id)] as [string, string],
          ),
        },
        contact: {
          bannerEnabled: !/^(no|off|false|hide|0)$/i.test(
            (pc("contact", "banner_enabled", lang) || "yes").trim(),
          ),
          bannerTitle: pc("contact", "banner_title", lang),
          bannerCta: pc("contact", "banner_cta", lang),
          title: pc("contact", "title", lang),
          intro: pc("contact", "intro", lang),
          name: pc("contact", "name", lang),
          email: pc("contact", "email", lang),
          message: pc("contact", "message", lang),
          submit: pc("contact", "submit", lang),
          sent: pc("contact", "sent", lang),
          failed: pc("contact", "failed", lang),
          headOffice: pc("contact", "head_office", lang),
          headOfficeLines: items("contact", "head_office_lines").map((r) =>
            pick(r.body_en, r.body_id),
          ),
          jakarta: pc("contact", "jakarta", lang),
          jakartaLines: items("contact", "jakarta_lines").map((r) => pick(r.body_en, r.body_id)),
        },
        blog: { title: pc("blog", "title", lang) },
        products,
        granular,
      };
    }

    return {
      email: setting("email"),
      whatsapp: setting("whatsapp"),
      images: {
        heroHome: pageImg("home", "hero_image", "hero-home"),
        heroAbout: pageImg("about", "hero_image", "hero-about"),
        hqImg: pageImg("about", "story_image", "hq"),
        industryBg: pageImg("home", "stats_image", "industry-bg"),
        shipImg: pageImg("home", "fleet_image", "ship"),
      },
      logo: img("logo-aspindo"),
      awards,
      en: buildLang("en"),
      id: buildLang("id"),
    };
  },
);
