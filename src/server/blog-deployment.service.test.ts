import assert from "node:assert/strict";
import { test } from "node:test";
import { checkVercelDeploymentStatus } from "./blog-deployment.service.ts";

test("Vercel status is unconfigured when credentials are absent", async () => {
  const result = await checkVercelDeploymentStatus({ env: {} });
  assert.equal(result.configured, false);
  assert.equal(result.status, "unconfigured");
});

test("Vercel status reads the latest production deployment without writing", async () => {
  let requestUrl = "";
  const result = await checkVercelDeploymentStatus({
    env: {
      VERCEL_API_TOKEN: "test-secret",
      VERCEL_PROJECT_ID: "project-1",
      VERCEL_TEAM_ID: "team-1",
    },
    fetcher: (async (input, init) => {
      requestUrl = String(input);
      assert.equal(init?.method, "GET");
      assert.equal(new Headers(init?.headers).get("authorization"), "Bearer test-secret");
      return Response.json({
        deployments: [
          { readyState: "READY", url: "rylestate.vercel.app", meta: { githubCommitSha: "abc123" } },
        ],
      });
    }) as typeof fetch,
    now: () => new Date("2026-12-29T00:00:00.000Z"),
  });
  assert.equal(result.configured, true);
  assert.equal(result.status, "ready");
  assert.equal(result.deploymentUrl, "https://rylestate.vercel.app");
  assert.equal(result.commitSha, "abc123");
  assert.match(requestUrl, /target=production/);
  assert.match(requestUrl, /teamId=team-1/);
  assert.equal(requestUrl.includes("test-secret"), false);
});

test("Vercel failures do not expose authorization credentials", async () => {
  const result = await checkVercelDeploymentStatus({
    env: { VERCEL_API_TOKEN: "private-test-token", VERCEL_PROJECT_ID: "project-1" },
    fetcher: (async () => new Response("unauthorized", { status: 401 })) as typeof fetch,
  });
  assert.equal(result.status, "error");
  assert.equal(result.error?.includes("private-test-token"), false);
});
