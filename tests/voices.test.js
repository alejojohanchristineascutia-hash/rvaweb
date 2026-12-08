import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { dialogueLines } from "../site/museum-config.js";

const source = readFileSync(new URL("../site/museum.js", import.meta.url), "utf8");
const start = source.indexOf("  function playLine(");
const end = source.indexOf("\n  function updateSoundscape(", start);

function player() {
  const elements = { "voice-name": {}, "voice-text": {} };
  const recordings = [];
  class Audio {
    constructor(url) { this.url = url; this.events = {}; recordings.push(this); }
    addEventListener(name, handler) { this.events[name] = handler; }
    play() { return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  const c = { entered: true, dialogueLines, performance: { now: () => 1000 },
    captionUntil: 0, captionRevision: 0, captionBox: { hidden: true }, listened: new Map(),
    activeVoice: undefined, soundEnabled: true, byId: id => elements[id], Audio };
  runInNewContext(source.slice(start, end), c);
  return { c, elements, recordings };
}

test("every NPC dialogue has a nonempty local MP3", () => {
  for (const key of Object.keys(dialogueLines)) {
    const path = new URL(`../site/audio/${key}.mp3`, import.meta.url);
    assert.ok(existsSync(path), key);
    assert.ok(readFileSync(path).length > 1000, key);
  }
});

test("longer expressive speech keeps captions visible and blocks ambient interruptions", () => {
  const { c, recordings, elements } = player();
  c.playLine("docent", "Museum guide", true);
  assert.equal(elements["voice-text"].textContent, dialogueLines.docent);
  recordings[0].duration = 9;
  recordings[0].events.loadedmetadata();
  assert.ok(c.captionUntil >= 10600);
  c.performance.now = () => 20000;
  c.playLine("guest", "Visitor");
  assert.equal(recordings.length, 1);
  recordings[0].events.ended();
  assert.equal(c.activeVoice, undefined);
});

test("explicit conversations replace prior speech and ignore its stale callbacks", () => {
  const { c, recordings, elements } = player();
  c.playLine("docent", "Museum guide", true);
  c.playLine("kid", "Child", true);
  assert.equal(recordings[0].paused, true);
  const deadline = c.captionUntil;
  recordings[0].duration = 30;
  recordings[0].events.loadedmetadata();
  recordings[0].events.ended();
  assert.equal(c.activeVoice, recordings[1]);
  assert.equal(c.captionUntil, deadline);
  assert.equal(elements["voice-text"].textContent, dialogueLines.kid);
});

test("muted interactions retain dialogue captions without playing speech", () => {
  const { c, recordings, elements } = player();
  c.soundEnabled = false;
  c.playLine("bibingka", "Bibingka vendor", true);
  assert.equal(recordings.length, 0);
  assert.equal(c.captionBox.hidden, false);
  assert.equal(elements["voice-text"].textContent, dialogueLines.bibingka);
});
