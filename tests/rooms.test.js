import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { rooms } from "../site/rooms/index.js";

test("rooms have unique IDs and separate museum doorways", () => {
  assert.equal(rooms.length, 7);
  assert.equal(new Set(rooms.map(room => room.id)).size, rooms.length);
  const doorways = new Set();
  for (const room of rooms) {
    const { floor, side, z, layout } = room.placement;
    assert.ok([0, 1].includes(floor), room.id);
    assert.ok([-1, 1].includes(side), room.id);
    assert.ok(Number.isFinite(z), room.id);
    assert.ok(["salon", "plots", "reading", "photo", "poster", "maps", "spotlight"].includes(layout));
    const doorway = `${floor}/${side}/${z}`;
    assert.ok(!doorways.has(doorway), `Overlapping doorway: ${room.id}`);
    doorways.add(doorway);
    for (const key of ["wall", "panel", "trim", "beam"]) {
      assert.ok(Number.isInteger(room.look[key]) && room.look[key] >= 0 && room.look[key] <= 0xffffff);
    }
    assert.ok(Number.isFinite(room.look.spacing) && room.look.spacing > 0);
  }
});

for (const room of rooms) {
  test(`${room.id}: exhibit metadata and local asset links are valid`, () => {
    for (const item of room.items) {
      assert.ok(item.title && item.folder, room.id);
      assert.ok(Number.isFinite(item.aspect) && item.aspect > 0, item.title);
      assert.ok(item.url, item.title);
      for (const key of ["url", "pdfUrl", "spreadUrl"]) {
        if (!item[key]) continue;
        assert.ok(item[key].startsWith("./artworks/"), `${item.title}: ${key}`);
        const asset = new URL(decodeURIComponent(item[key]), new URL("../site/", import.meta.url));
        assert.ok(existsSync(asset), `Missing ${item[key]}`);
      }
    }
  });

  test(`${room.id}: furniture supports populated and empty rooms`, () => {
    for (const items of [room.items, []]) {
      const calls = [];
      const helper = (...args) => {
        for (const arg of args) {
          if (typeof arg === "number") assert.ok(Number.isFinite(arg), room.id);
        }
        calls.push(args);
        return {};
      };
      room.furnish({
        room: { ...room, items }, hero: items[0], look: room.look,
        depth: 22, width: 12.25, walnut: 0x44372c,
        floorMat: helper, galleryBench: helper, displayTable: helper,
        box: helper, woodBookshelf: helper, brassReadingLamp: helper,
        horizontalExhibit: helper, markFixture: helper,
      });
    }
  });
}
