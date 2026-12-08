import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../site/vendor/three.module.min.js";
import { createPerformanceTV } from "../site/performance-tv.js";
import readingRoom from "../site/rooms/reading-room.js";
import { existsSync } from "node:fs";

test("the supplied performance reel is present in the local museum", () => {
  assert.ok(existsSync(new URL(`../site/${readingRoom.performanceVideo}`, import.meta.url)));
});

function setup() {
  const events = {};
  const video = { paused: true, readyState: 0, HAVE_CURRENT_DATA: 2,
    addEventListener: (name, fn) => { events[name] = fn; },
    load() {}, play() { this.paused = false; return Promise.resolve(); }, pause() { this.paused = true; } };
  const status = {}, input = { addEventListener() {} };
  const dialog = { open: false, showModal() { this.open = true; },
    querySelector: selector => selector === "video" ? video : selector === "input[type=file]" ? input : status };
  const pen = { createLinearGradient: () => ({ addColorStop() {} }), fillRect() {}, strokeRect() {}, fillText() {} };
  const document = { createElement: () => ({ getContext: () => pen }) };
  const targets = [];
  const tv = createPerformanceTV({ THREE, parent: new THREE.Group(), z: -23.6, document, dialog,
    registerTarget: t => targets.push(t), onOpen() {} });
  return { tv, video, events, dialog, status, targets };
}

test("TV waits for the supplied video and uses a large 16:9 screen", () => {
  const { tv, video } = setup();
  assert.equal(video.src, undefined, "no missing-file request before a video is supplied");
  assert.equal(video.loop, true);
  assert.equal(video.muted, true);
  assert.equal(video.playsInline, true);
  assert.ok(Math.abs(tv.screen.geometry.parameters.width / tv.screen.geometry.parameters.height - 16 / 9) < .001);
});

test("TV plays a supplied clip, loops it, pauses away from the room, and respects global mute", () => {
  const { tv, video, events } = setup();
  tv.setSource("./media/class-performances.mp4");
  tv.update(true, true);
  events.loadeddata();
  assert.equal(video.paused, false);
  assert.equal(tv.screen.material.map.isVideoTexture, true);
  assert.equal(video.loop, true);
  tv.update(false, true);
  assert.equal(video.paused, true);
  video.muted = false;
  tv.update(true, false);
  assert.equal(video.muted, true);
});

test("TV interaction opens controls and a bad video returns to the placeholder", () => {
  const { tv, events, dialog, status, targets } = setup();
  targets[0].userData.interaction.activate();
  assert.equal(dialog.open, true);
  events.error();
  assert.match(status.textContent, /could not be played/);
  assert.equal(tv.screen.material.map.isCanvasTexture, true);
});

test("reading-room shelves, benches, and game table leave the picture wall and center aisle clear", () => {
  const fixtures = [];
  const capture = (x, z) => fixtures.push({ x, z });
  readingRoom.furnish({ depth: 24, width: 12.25, floorMat() {}, woodBookshelf: capture,
    displayTable: capture, galleryBench: capture, sungkaDisplay: capture, chessDisplay: capture });
  assert.ok(fixtures.length > 0 && fixtures.every(p => p.x < -2));
});
