import { spawnSync } from "node:child_process";
// Tests use only the shipped sample; user config never influences the suite.
for (const file of [
  "tests/test.mjs",
  "tests/test-letter.mjs",
  "tests/test-starlight.mjs",
]) {
  const result = spawnSync(process.execPath, [file], {
    stdio: "inherit",
    env: { ...process.env, STARLIGHT_CONFIG_JSON: "{}" },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}
