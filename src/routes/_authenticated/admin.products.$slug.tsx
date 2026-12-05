import { metaTags } from "@/lib/product-meta";
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/products/$slug")({
  head: () => ({ meta: [...metaTags({ title: "Product content — Aspindo Content Manager", description: "Manage product content for the Aspindo Mutual Group website." }), { name: "robots", content: "noindex" }] }),
  component: () => <Outlet />,
});
