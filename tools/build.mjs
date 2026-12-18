// SPDX-License-Identifier: Apache-2.0
import { mkdir, writeFile } from "node:fs/promises";
import { examples } from "../examples/index.mjs";
import { documentFor } from "./document.mjs";

const target = new URL("../build/", import.meta.url);
const requested = process.argv.slice(2);
const names = requested.length ? requested : [...examples.keys()];
for (const name of names) {
  if (!examples.has(name)) throw new Error("Choose one of " + [...examples.keys()].join(", "));
}
await mkdir(target, { recursive: true });
for (const name of names) {
  const model = examples.get(name)();
  const file = name + ".rscad.json";
  await writeFile(new URL(file, target), JSON.stringify(documentFor(model), null, 2) + "\n");
  console.log(model.name + " → build/" + file);
}
