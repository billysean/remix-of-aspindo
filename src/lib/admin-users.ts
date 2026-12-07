import { createClient } from "@supabase/supabase-js";
import config from "@/config/database.json";
import { supabase } from "@/lib/database";

type Rpc = { rpc: (fn: string, args?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }> };
const rpc = (fn: string, args?: Record<string, unknown>) => (supabase as unknown as Rpc).rpc(fn, args);

export type AdminUser = { user_id: string; email: string; added_at: string };

function friendly(message: string) {
  if (/admin_(list|grant|revoke)_admin/.test(message) && /not find|schema cache/i.test(message)) {
    return "Administrator management is not set up in the database yet. Run supabase/manual/admin-management.sql once.";
  }
  return message;
}

export async function listAdmins(): Promise<AdminUser[]> {
  const { data, error } = await rpc("admin_list_admins");
  if (error) throw new Error(friendly(error.message));
  return (data ?? []) as AdminUser[];
}

/** Creates the account if needed (with a temporary password), then grants the admin role. */
export async function addAdmin(email: string, password: string) {
  const clean = email.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(clean)) throw new Error("Please enter a valid email address.");
  if (password) {
    if (password.length < 8) throw new Error("The temporary password must be at least 8 characters.");
    // Separate client without a stored session so the current admin stays signed in.
    const signUpClient = createClient(config.url, config.publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { error } = await signUpClient.auth.signUp({
      email: clean,
      password,
      options: { emailRedirectTo: `${window.location.origin}${window.location.pathname}#/auth` },
    });
    if (error && !/already registered|already exists/i.test(error.message)) throw new Error(error.message);
  }
  const { error } = await rpc("admin_grant_admin", { _email: clean });
  if (error) throw new Error(friendly(error.message));
}

export async function removeAdmin(userId: string) {
  const { error } = await rpc("admin_revoke_admin", { _user_id: userId });
  if (error) throw new Error(friendly(error.message));
}
