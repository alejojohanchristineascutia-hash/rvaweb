import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import * as THREE from "../site/vendor/three.module.min.js";
import { rooms } from "../site/rooms/index.js";
import { bookSpreads } from "../site/newsletter-reader.js";
import { featuredNewsletters, newsletterIssues, newsletterPage } from "../site/rooms/newsletter-catalog.js";

test("rooms have unique IDs and separate museum doorways", () => {
  assert.equal(rooms.length, 8);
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
      for (const key of ["url", "pdfUrl", "spreadUrl", "previewUrl"]) {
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
      const screenItems = [];
      const helper = (...args) => {
        for (const arg of args) {
          if (typeof arg === "number") assert.ok(Number.isFinite(arg), room.id);
        }
        calls.push(args);
        return new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial());
      };
      room.furnish({
        room: { ...room, items }, hero: items[0], look: room.look,
        depth: 22, width: 12.25, walnut: 0x44372c,
        THREE, roomGroup: new THREE.Group(),
        document: { createElement: () => ({ getContext: () => ({
          fillRect() {}, strokeRect() {}, fillText() {},
          measureText: text => ({ width: text.length * 16 }),
        }) }) },
        floorMat: helper, galleryBench: helper, displayTable: helper,
        box: helper, woodBookshelf: helper, brassReadingLamp: helper,
        horizontalExhibit: (...args) => { screenItems.push(args[0]); return helper(...args); },
        markFixture: helper, placeReadingBooks: helper, sungkaDisplay: helper, chessDisplay: helper,
        posterBoard: helper, cylinder: helper, sphere: helper, torus: helper, label: helper,
        cone: helper, furnitureText: helper, furnitureShape: helper, readingLight: helper,
        weatherStationShelf: helper, sunshineRecorder: helper, satellitePedestal: helper,
        newsletterDisplay: helper, newsletterRack: helper,
      });
      if (room.id === "rs-maps") {
        assert.deepEqual(screenItems, items.filter(item => Number.isInteger(item.tabletop)).sort((a, b) => a.tabletop - b.tabletop));
        assert.equal(items.filter(item => item.display === "research-poster").length, items.length ? 3 : 0);
        assert.equal(screenItems.length, items.length ? 4 : 0);
        if (items.length) assert.equal(screenItems[0].title, "Elevation Map of Albay, Philippines");
      }
    }
  });
}


test("the Newsletter room exhibits exactly ten covers and the library includes all 184 pages", () => {
  const room = rooms.find(room => room.id === "newsletter");
  assert.equal(room.items.length, 10);
  assert.deepEqual(room.items.map(item => item.newsletterId), featuredNewsletters);
  assert.equal(new Set(featuredNewsletters).size, 10);
  assert.equal(newsletterIssues.length, 24);
  assert.equal(new Set(newsletterIssues.map(issue => issue.id)).size, 24);
  let totalPages = 0;
  for (const issue of newsletterIssues) {
    assert.ok(issue.author && issue.caption, issue.title);
    for (let page = 1; page <= issue.pageCount; page++) {
      assert.ok(existsSync(newsletterPage(issue, page)), `Missing ${issue.id} page ${page}`);
      totalPages++;
    }
  }
  assert.equal(totalPages, 184);
});


test("books preserve every submitted page in the correct reading order", () => {
  for (const issue of newsletterIssues) {
    const [cover, ...interior] = bookSpreads(issue);
    assert.ok(cover.closed && cover.right.page === 1);
    const expected = Array.from({ length: issue.pageCount }, (_, index) => index + 1);
    if (issue.aspect > 1) {
      assert.deepEqual(interior.map(spread => spread.left.page), expected);
      for (const spread of interior) {
        assert.equal(spread.left.page, spread.right.page);
        assert.equal(spread.left.half, "left");
        assert.equal(spread.right.half, "right");
      }
    } else {
      assert.deepEqual([cover.right.page, ...interior.flatMap(spread =>
        [spread.left?.page, spread.right?.page].filter(Boolean))], expected);
    }
  }
});

test("the raised collection offers a separate book for each issue", () => {
  const room = rooms.find(room => room.id === "newsletter");
  const books = [];
  room.furnish({
    depth: 28.5, width: 12.25, displayTable() {}, woodBookshelf() {},
    newsletterDisplay() {}, floorMat() {}, galleryBench() {},
    newsletterRack: issues => books.push(...issues.map(issue => issue.id)),
  });
  assert.deepEqual(books, newsletterIssues.map(issue => issue.id));
});
