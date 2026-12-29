import assert from "node:assert/strict";
import { test } from "node:test";
import { blogRouter } from "./blog-router.ts";

test("blog router registers the separate text, image-probe, and statistics endpoints", () => {
  const routes = blogRouter.stack
    .map((layer) => layer.route as { path: string; methods: Record<string, boolean> } | undefined)
    .filter((route): route is NonNullable<typeof route> => !!route);
  assert.ok(routes.some((route) => route.path === "/admin/test-llm" && route.methods["get"]));
  assert.ok(routes.some((route) => route.path === "/admin/test-image" && route.methods["post"]));
  assert.ok(routes.some((route) => route.path === "/admin/deployment" && route.methods["get"]));
  assert.ok(routes.some((route) => route.path === "/admin/stats" && route.methods["get"]));
  assert.equal(
    routes.some((route) => route.path === "/admin/test-llm" && route.methods["post"]),
    false,
  );
});
