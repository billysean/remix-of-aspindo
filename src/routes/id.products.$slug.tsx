import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/id/products/$slug")({
  component: () => <Outlet />,
});
