import assert from "node:assert/strict";
import test from "node:test";

// Loads next.config.mjs fresh under a given environment and returns its basePath.
async function basePathFor(env) {
  const saved = { NODE_ENV: process.env.NODE_ENV, GEIGER_BASE_PATH: process.env.GEIGER_BASE_PATH };
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    const { default: config } = await import(`../next.config.mjs?case=${Math.random()}`);
    return { basePath: config.basePath, publicBasePath: config.env.NEXT_PUBLIC_BASE_PATH };
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("production builds default to /trust to match the Dash rewrite", async () => {
  assert.deepEqual(await basePathFor({ NODE_ENV: "production", GEIGER_BASE_PATH: undefined }), { basePath: "/trust", publicBasePath: "/trust" });
});

test("development runs at the root", async () => {
  assert.deepEqual(await basePathFor({ NODE_ENV: "development", GEIGER_BASE_PATH: undefined }), { basePath: "", publicBasePath: "" });
});

test("GEIGER_BASE_PATH overrides the default, including an empty root deployment", async () => {
  assert.deepEqual(await basePathFor({ NODE_ENV: "production", GEIGER_BASE_PATH: "" }), { basePath: "", publicBasePath: "" });
  assert.deepEqual(await basePathFor({ NODE_ENV: "production", GEIGER_BASE_PATH: "/staging-trust" }), { basePath: "/staging-trust", publicBasePath: "/staging-trust" });
});
