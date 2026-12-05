import { describe, test, expect, mock } from "bun:test";

let user: { id: string } | null = { id: "00000000-0000-0000-0000-000000000001" };
let admin = false;
let written = false;
mock.module("@/lib/database", () => ({
  supabase: {
    auth: { getUser: async () => ({ data: { user }, error: null }) },
    rpc: async (name: string, args: Record<string, unknown>) => ({ data: name === "has_role" && args['_role'] === "admin" && admin, error: null }),
    from: () => ({ delete: () => ({ eq: async () => { written = true; return { error: null }; } }) }),
  },
  rememberMediaPaths: () => {},
}));
const { adminDeleteRow, getAdminStatus } = await import("../src/lib/admin.functions");
describe("existing database administrator access", () => {
  test("signed-out visitors cannot delete content", async () => {
    user = null; written = false;
    await expect(adminDeleteRow({ data: { table: "products", id: "test-product" } })).rejects.toThrow("Please sign in");
    expect(written).toBe(false);
  });
  test("signed-in users without the database admin role cannot delete content", async () => {
    user = { id: "00000000-0000-0000-0000-000000000001" }; admin = false; written = false;
    await expect(adminDeleteRow({ data: { table: "products", id: "test-product" } })).rejects.toThrow("admin role required");
    expect(written).toBe(false);
  });
  test("an admin role validated by the database allows content deletion", async () => {
    admin = true; written = false;
    expect((await getAdminStatus()).isAdmin).toBe(true);
    await adminDeleteRow({ data: { table: "products", id: "test-product" } });
    expect(written).toBe(true);
  });
});
