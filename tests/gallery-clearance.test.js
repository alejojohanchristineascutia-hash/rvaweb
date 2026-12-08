import test from "node:test";
import assert from "node:assert/strict";
import { exteriorWalkSegments } from "../site/gallery-clearance.js";

test("the outdoor arcade cannot cut through the enlarged Newsletter room or its covers", () => {
  const wings = [{ floor: 0, side: -1, z: 7.25, depth: 28.5 }];
  const options = { side: -1, x: -42.25, centerZ: -.2, length: 24.8, roomWidth: 12.25, hallX: 17 };
  const segments = exteriorWalkSegments(wings, options);
  assert.ok(segments.length > 0, "retain the nonoverlapping covered walk");
  for (const s of segments) assert.ok(s.centerZ + s.length / 2 <= 7.25 - 12.25 / 2 - .55);
  assert.equal(exteriorWalkSegments(wings, { ...options, side: 1, x: 42.25 })[0].length, 24.8);
});
