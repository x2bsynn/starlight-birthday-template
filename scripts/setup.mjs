import { copyFileSync, constants } from "node:fs";
try {
  copyFileSync(
    new URL("../config.example.json", import.meta.url),
    new URL("../config.local.json", import.meta.url),
    constants.COPYFILE_EXCL,
  );
  console.log(
    "Created config.local.json. Edit this ignored file, then run npm run preview.",
  );
} catch (err) {
  if (err.code !== "EEXIST") throw err;
  console.log("config.local.json already exists; it was not overwritten.");
}
