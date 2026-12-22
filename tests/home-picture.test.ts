import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

// What Reddit, Discord, X and WhatsApp show with a link to the home page, and with every page that has no picture of its own
// (DECISIONS.md, 2026-12-23).

/** Width and height from a JPEG's own frame header. */
function jpegSize(file: Buffer): [number, number] {
  for (let i = 2; i < file.length; i += 2 + file.readUInt16BE(i + 2)) {
    if (file[i + 1] >= 0xc0 && file[i + 1] <= 0xc2) return [file.readUInt16BE(i + 7), file.readUInt16BE(i + 5)];
  }
  throw new Error("this JPEG has no frame header");
}

test("the home page's link picture is one file that every app can show", () => {
  const file = fs.readFileSync("src/app/opengraph-image.jpg");
  assert.deepEqual(jpegSize(file), [2400, 1260], "1200 x 630, twice as sharp");
  assert.ok(file.length < 600 * 1024, "WhatsApp shows no picture over 600 KB");
  assert.match(fs.readFileSync("src/app/opengraph-image.alt.txt", "utf8"), /^FigureCompare: /);
});
