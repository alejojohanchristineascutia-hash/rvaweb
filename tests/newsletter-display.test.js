import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import * as THREE from "../site/vendor/three.module.min.js";
import newsletter from "../site/rooms/newsletter.js";
import { featuredNewsletters, newsletterIssues } from "../site/rooms/newsletter-catalog.js";
import { createNewsletterDisplay } from "../site/newsletter-display.js";
import { createNewsletterRack } from "../site/newsletter-rack.js";

test("ten featured book sculptures have distinct positions with a clear center aisle", () => {
  const displays = [], library = [];
  newsletter.furnish({ depth: newsletter.minDepth, width: 12.25,
    newsletterDisplay: (issue, x, z, index) => displays.push({ issue, x, z, index }),
    floorMat() {}, galleryBench() {}, displayTable() {}, woodBookshelf() {},
    newsletterRack: issues => library.push(...issues),
  });
  assert.equal(displays.length, 10);
  assert.deepEqual(displays.map(d => d.issue.id), featuredNewsletters);
  assert.equal(new Set(displays.map(d => `${d.x}/${d.z}`)).size, 10);
  for (const d of displays) {
    assert.ok(Math.abs(d.x) - 3.25 / 2 - .48 > 1.15, "walking aisle");
    assert.ok(-d.z + 1.85 < newsletter.minDepth - 4, "space for rear library");
  }
  assert.deepEqual(library.map(b => b.id), newsletterIssues.map(b => b.id));
});

test("all 24 covers are upright, elevated, unobstructed by chairs, and open the correct issue", () => {
  const parent = new THREE.Group(), pages = [], targets = [], opened = [];
  createNewsletterRack({ THREE, parent, issues: newsletterIssues, x: 0, z: -24.3,
    queueTexture: (cover, url) => pages.push({ cover, url }),
    registerTarget: cover => targets.push(cover), onOpen: id => opened.push(id),
  });
  assert.equal(pages.length, 24);
  assert.deepEqual(pages.map(p => p.cover.userData.newsletterId), newsletterIssues.map(i => i.id));
  for (const { cover, url } of pages) {
    assert.ok(cover.position.y > 1.19);
    assert.ok(cover.position.y + cover.geometry.parameters.height / 2 < 3.9, "clear of ceiling beams");
    assert.ok(Math.abs(cover.rotation.x) < .2, "covers face visitors");
    assert.ok(existsSync(new URL(url)));
  }
  for (const target of targets) target.userData.interaction.activate();
  assert.deepEqual(opened, newsletterIssues.map(i => i.id));
  newsletter.furnish({ depth: 28.5, newsletterDisplay() {}, newsletterRack() {}, floorMat() {},
    galleryBench() { assert.fail("No bench may cross the newsletter aisle"); } });
});

for (const id of featuredNewsletters) {
  test(`${id}: sculptural pages turn in place and the book still opens its reader`, async () => {
    const issue = newsletterIssues.find(book => book.id === id);
    const parent = new THREE.Group(), pages = [], targets = [], opened = [], loads = [];
    let animate;
    const display = createNewsletterDisplay({ THREE, parent, issue, x: -3.32, z: -4.2, index: 0,
      queueTexture: (mesh, url) => pages.push({ mesh, url }),
      loadTexture: async url => {
        assert.ok(existsSync(new URL(url)), url);
        loads.push(url);
        const texture = new THREE.Texture();
        texture.name = url;
        return texture;
      },
      registerAnimation: update => { animate = update; },
      reduceMotion: () => false,
      registerTarget: target => targets.push(target), onOpen: id => opened.push(id),
    });
    assert.equal(display.userData.newsletterId, id);
    assert.equal(pages.length, 2);
    for (const { mesh, url } of pages) {
      assert.ok(existsSync(new URL(url)), url);
      assert.ok(url.includes(`/issues/${id}/`));
      if (issue.aspect > 1) {
        const uv = mesh.geometry.attributes.uv;
        const values = Array.from({ length: uv.count }, (_, i) => uv.getX(i));
        assert.equal(Math.max(...values) - Math.min(...values), .5);
      }
    }
    assert.ok(pages[0].url.endsWith("/01.webp"));
    assert.ok(pages[1].url.endsWith(issue.aspect > 1 ? "/01.webp" : "/02.webp"));
    const [left, right] = pages.map(({ mesh }) => mesh.userData.interaction);
    await left.activate();
    assert.equal(loads.length, 0, "the first spread has no previous pages");
    await right.activate();
    const [leftPage, rightPage] = pages.map(({ mesh }) => mesh);
    animate(1);
    animate(1.6);
    assert.ok(leftPage.material.map.name.endsWith(issue.aspect > 1 ? "/02.webp" : "/03.webp"));
    assert.ok(rightPage.material.map.name.endsWith(issue.aspect > 1 ? "/02.webp" : "/04.webp"));
    assert.deepEqual(opened, [], "clicking a page keeps the visitor in the gallery");
    await left.activate();
    animate(2);
    animate(2.6);
    assert.ok(leftPage.material.map.name.endsWith("/01.webp"));
    assert.ok(rightPage.material.map.name.endsWith(issue.aspect > 1 ? "/01.webp" : "/02.webp"));
    right.keyboardActivate();
    targets.find(target => !pages.some(({ mesh }) => mesh === target)).userData.interaction.activate();
    assert.deepEqual(opened, [id, id]);
    display.traverse(object => assert.ok([...object.position, ...object.scale].every(Number.isFinite)));
  });
}
