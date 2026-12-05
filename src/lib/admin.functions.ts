import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ADMIN_TABLES } from "@/lib/admin-tables";

type Cell = string | number | boolean | null;
type Row = Record<string, Cell>;

function assertTable(table: string) {
  if (!ADMIN_TABLES.includes(table)) {
    throw new Error(`Unknown table: ${table}`);
  }
}

type RpcClient = { rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> };

async function assertAdmin(context: { supabase: unknown; userId: string }) {
  const { data, error } = await (context.supabase as RpcClient).rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || data !== true) throw new Error("Forbidden: admin role required");
}

/** Whether the signed-in user is an administrator. */
export const getAdminStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await (context.supabase as unknown as RpcClient).rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    return { isAdmin: data === true, userId: context.userId };
  });

/** All rows of one content table. */
export const adminListRows = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { table: string }) => input)
  .handler(async ({ data, context }) => {
    assertTable(data.table);
    await assertAdmin(context);
    const client = context.supabase as unknown as {
      from: (t: string) => { select: (c: string) => Promise<{ data: Row[] | null; error: { message: string } | null }> };
    };
    const { data: rows, error } = await client.from(data.table).select("*");
    if (error) throw new Error(error.message);
    return { rows: rows ?? [] };
  });

/** Save edited rows (update by id, insert rows without an id). */
export const adminSaveRows = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { table: string; rows: Row[] }) => input)
  .handler(async ({ data, context }) => {
    assertTable(data.table);
    await assertAdmin(context);
    const client = context.supabase as unknown as {
      from: (t: string) => {
        update: (v: Row) => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> };
        insert: (v: Row[]) => Promise<{ error: { message: string } | null }>;
      };
    };

    const inserts: Row[] = [];
    for (const row of data.rows) {
      const { id, created_at: _c, updated_at: _u, ...values } = row as Row & { id?: string };
      if (id) {
        const { error } = await client.from(data.table).update(values).eq("id", id);
        if (error) throw new Error(error.message);
      } else {
        inserts.push(values);
      }
    }
    if (inserts.length) {
      const { error } = await client.from(data.table).insert(inserts);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

type AnyClient = {
  from: (t: string) => {
    select: (c: string) => {
      order: (c: string, o?: { ascending?: boolean }) => { limit: (n: number) => Promise<{ data: Row[] | null; error: { message: string } | null }> };
      eq: (c: string, v: string) => Promise<{ data: Row[] | null; error: { message: string } | null }>;
    };
    insert: (v: Row | Row[]) => Promise<{ error: { message: string } | null }>;
    delete: () => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> };
  };
};

function cleanSlug(slug: string) {
  const s = slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
  if (!s) throw new Error("Please enter a short web address, for example: coal");
  return s;
}

async function nextSortOrder(client: AnyClient, table: string) {
  const { data } = await client.from(table).select("sort_order").order("sort_order", { ascending: false }).limit(1);
  return Number(data?.[0]?.['sort_order'] ?? 0) + 1;
}

/** Create a new top-level product (page + menu entry). */
export const adminCreateProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { slug: string; titleEn: string; titleId: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const client = context.supabase as unknown as AnyClient;
    const slug = cleanSlug(data.slug);
    const titleEn = data.titleEn.trim() || slug;
    const titleId = data.titleId.trim() || titleEn;

    const { data: existing } = await client.from("products").select("id").eq("slug", slug);
    if (existing && existing.length > 0) throw new Error("A product with that web address already exists.");

    const { error } = await client.from("products").insert({
      slug,
      sort_order: await nextSortOrder(client, "products"),
      is_published: true,
      title_en: titleEn,
      title_id: titleId,
      hero_title_en: titleEn,
      hero_title_id: titleId,
      desc_en: "",
      desc_id: "",
      tag_en: "",
      tag_id: "",
      mail_subject: `${titleEn} Web Inquiry`,
      mail_body: "",
    });
    if (error) throw new Error(error.message);

    const { error: navError } = await client.from("nav_items").insert({
      placement: "products",
      key: slug,
      label_en: titleEn,
      label_id: titleId,
      href: `/products/${slug}`,
      sort_order: await nextSortOrder(client, "nav_items"),
      is_published: true,
    });
    if (navError) throw new Error(navError.message);

    return { slug };
  });

/** Create a new variant page underneath a product. */
export const adminCreateVariant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { productId: string; slug: string; nameEn: string; nameId: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const client = context.supabase as unknown as AnyClient;
    const slug = cleanSlug(data.slug);
    const nameEn = data.nameEn.trim() || slug;
    const nameId = data.nameId.trim() || nameEn;

    const { data: existing } = await client.from("granular_asphalt_products").select("id").eq("slug", slug);
    if (existing && existing.length > 0) throw new Error("A variant with that web address already exists.");

    const { error } = await client.from("granular_asphalt_products").insert({
      slug,
      product_id: data.productId,
      sort_order: await nextSortOrder(client, "granular_asphalt_products"),
      is_published: true,
      name_en: nameEn,
      name_id: nameId,
      back_label_en: "Back to products",
      back_label_id: "Kembali ke produk",
    });
    if (error) throw new Error(error.message);

    return { slug };
  });

/** Delete a variant page and everything on it. */
export const adminDeleteVariant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const client = context.supabase as unknown as AnyClient;
    for (const table of ["granular_asphalt_lines", "granular_asphalt_benefits"]) {
      const { error } = await client.from(table).delete().eq("product_id", data.id);
      if (error) throw new Error(error.message);
    }
    const { error } = await client.from("granular_asphalt_products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Delete a product, its page content, variants and menu entry. */
export const adminDeleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string; slug: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const client = context.supabase as unknown as AnyClient;

    const { data: cards } = await client.from("product_cards").select("id").eq("product_id", data.id);
    for (const card of cards ?? []) {
      const { error } = await client.from("product_card_lines").delete().eq("card_id", String(card['id']));
      if (error) throw new Error(error.message);
    }

    const { data: variants } = await client
      .from("granular_asphalt_products")
      .select("id")
      .eq("product_id", data.id);
    for (const variant of variants ?? []) {
      for (const table of ["granular_asphalt_lines", "granular_asphalt_benefits"]) {
        const { error } = await client.from(table).delete().eq("product_id", String(variant['id']));
        if (error) throw new Error(error.message);
      }
      const { error } = await client.from("granular_asphalt_products").delete().eq("id", String(variant['id']));
      if (error) throw new Error(error.message);
    }

    for (const table of ["product_cards", "product_paragraphs", "product_logos"]) {
      const { error } = await client.from(table).delete().eq("product_id", data.id);
      if (error) throw new Error(error.message);
    }

    const { data: navRows } = await client.from("nav_items").select("id, placement, key").eq("key", data.slug);
    for (const nav of navRows ?? []) {
      if (nav['placement'] !== "products") continue;
      const { error: navError } = await client.from("nav_items").delete().eq("id", String(nav['id']));
      if (navError) throw new Error(navError.message);
    }

    const { error } = await client.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** Delete a single row. */
export const adminDeleteRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { table: string; id: string }) => input)
  .handler(async ({ data, context }) => {
    assertTable(data.table);
    await assertAdmin(context);
    const client = context.supabase as unknown as {
      from: (t: string) => {
        delete: () => { eq: (c: string, v: string) => Promise<{ error: { message: string } | null }> };
      };
    };
    const { error } = await client.from(data.table).delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/** All media rows (images). */
export const adminListMedia = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const client = context.supabase as unknown as {
      from: (t: string) => {
        select: (c: string) => { order: (c: string) => Promise<{ data: Row[] | null; error: { message: string } | null }> };
      };
    };
    const { data, error } = await client.from("media").select("*").order("key");
    if (error) throw new Error(error.message);
    return { rows: data ?? [] };
  });

/** Replace the image behind a media key. */
export const adminUploadMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { key: string; fileName: string; contentType: string; base64: string; altEn?: string; altId?: string }) =>
      input,
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const key = data.key.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
    if (!key) throw new Error("Please give the image a short name, for example: factory-photo");
    if (!data.contentType.startsWith("image/")) throw new Error("Only image files can be uploaded.");

    const binary = Uint8Array.from(atob(data.base64), (c) => c.charCodeAt(0));
    if (binary.length > 8 * 1024 * 1024) throw new Error("Image is too large (max 8 MB).");
    const ext = (data.fileName.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${key}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from("site-media")
      .upload(path, binary, { contentType: data.contentType, upsert: true });
    if (uploadError) throw new Error(uploadError.message);

    const update: Row = { key, storage_path: path };
    if (data.altEn !== undefined) update['alt_en'] = data.altEn;
    if (data.altId !== undefined) update['alt_id'] = data.altId;

    const { error } = await supabaseAdmin
      .from("media")
      .upsert(update as never, { onConflict: "key" });
    if (error) throw new Error(error.message);

    return { ok: true, path };
  });

/**
 * Creates the very first account and grants it the admin role.
 * Only possible while no user exists at all.
 */
export const bootstrapFirstAdmin = createServerFn({ method: "POST" })
  .inputValidator((input: { email: string; password: string }) => {
    if (!input.email.includes("@")) throw new Error("Please enter a valid email address.");
    if (input.password.length < 8) throw new Error("Password must be at least 8 characters.");
    return input;
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: existing, error: listError } = await supabaseAdmin
      .from("user_roles")
      .select("id")
      .eq("role", "admin")
      .limit(1);
    if (listError) throw new Error(listError.message);
    if (existing && existing.length > 0) {
      throw new Error("An administrator already exists. Ask them to create your account.");
    }

    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
    });
    if (error || !created.user) throw new Error(error?.message ?? "Could not create the account.");

    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: created.user.id, role: "admin" } as never);
    if (roleError) throw new Error(roleError.message);

    return { ok: true };
  });

/** Is there already an administrator account? */
export const hasAdminAccount = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("user_roles").select("id").eq("role", "admin").limit(1);
  return { exists: !!data && data.length > 0 };
});

// ---------- Administrator accounts ----------

function safeOrigin(origin: string) {
  try {
    const u = new URL(origin);
    if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error();
    return u.origin;
  } catch {
    throw new Error("Invalid site address.");
  }
}

/** Everyone who has an account, with their admin status. */
export const adminListUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (error) throw new Error(error.message);
    const { data: roles } = await supabaseAdmin.from("user_roles").select("user_id, role").eq("role", "admin");
    const admins = new Set((roles ?? []).map((r) => (r as { user_id: string }).user_id));
    return {
      currentUserId: context.userId,
      users: data.users.map((u) => ({
        id: u.id,
        email: u.email ?? "",
        createdAt: u.created_at,
        lastSignIn: u.last_sign_in_at ?? null,
        isAdmin: admins.has(u.id),
        hasSignedIn: !!u.last_sign_in_at,
      })),
    };
  });

/** Creates (or re-invites) an administrator and returns a signup link to share. */
export const adminInviteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { email: string; origin: string }) => {
    const email = input.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Please enter a valid email address.");
    return { email, origin: safeOrigin(input.origin) };
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const redirectTo = `${data.origin}/set-password`;
    let res = await supabaseAdmin.auth.admin.generateLink({ type: "invite", email: data.email, options: { redirectTo } });
    if (res.error) {
      // Already registered: give a password-setup link instead.
      res = await supabaseAdmin.auth.admin.generateLink({ type: "recovery", email: data.email, options: { redirectTo } });
    }
    if (res.error || !res.data.user) throw new Error(res.error?.message ?? "Could not create the link.");
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: res.data.user.id, role: "admin" } as never, { onConflict: "user_id,role" });
    if (roleError) throw new Error(roleError.message);
    const p = res.data.properties;
    return { link: `${data.origin}/set-password?token_hash=${encodeURIComponent(p.hashed_token)}&type=${p.verification_type}` };
  });

/** A fresh signup / password-setup link for an existing user. */
export const adminGenerateUserLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { email: string; origin: string }) => ({
    email: input.email.trim().toLowerCase(),
    origin: safeOrigin(input.origin),
  }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const res = await supabaseAdmin.auth.admin.generateLink({
      type: "recovery",
      email: data.email,
      options: { redirectTo: `${data.origin}/set-password` },
    });
    if (res.error) throw new Error(res.error.message);
    const p = res.data.properties;
    return { link: `${data.origin}/set-password?token_hash=${encodeURIComponent(p.hashed_token)}&type=${p.verification_type}` };
  });

/** Deletes a user account (never your own). */
export const adminRemoveUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string }) => input)
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (data.userId === context.userId) throw new Error("You cannot remove your own account.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("user_roles").delete().eq("user_id", data.userId);
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
