import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import * as THREE from "../site/vendor/three.module.min.js";

const source = readFileSync(new URL("../site/museum.js", import.meta.url), "utf8");
function implementation(name) {
  const start = source.indexOf(`  function ${name}(`);
  assert.ok(start >= 0, name);
  const end = source.indexOf("\n  function ", start + 1);
  return source.slice(start, end);
}

function simulation() {
  const context = {
    THREE, roomGroup: new THREE.Group(), visitors: [], depth: 18,
    brass: 0xb89856, upperY: 6.24, upperFixtures: [], lobbyFixtures: [],
    reduceMotion: { matches: false }, roamingAnimals: [], worldTime: 0,
    groundLevel: () => 0, soundEnabled: false,
    Audio: class { constructor(url) { this.src = url; } },
  };
  const names = ["addMesh", "box", "cylinder", "tallPlanter", "addVisitor", "animateVisitors",
    "markFixture", "addRoamingAnimal", "animateAnimals"];
  // Run the production geometry and animation functions with real Three.js objects.
  runInNewContext(names.map(implementation).join("\n"), context);
  return context;
}

test("Hann's visitor designs move on both floors and preserve the guide's clipboard pose", () => {
  const c = simulation();
  for (const floorY of [0, 6.24]) {
    const route = [{ x: 0, z: 0, pause: 0 }, { x: 0, z: 5, pause: 0 }];
    const visitor = c.addVisitor(0, route, 0, { armPose: [-.72, 0], height: 6,
      topColor: 0x31506f, bottomColor: 0x171719 });
    visitor.elevation = () => floorY;
    const initialZ = visitor.group.position.z;
    for (let i = 0; i < 60; i++) c.animateVisitors(1 / 60, [visitor]);
    assert.ok(visitor.group.position.z > initialZ);
    assert.ok(Math.abs(visitor.group.position.y - floorY) < .06);
    assert.equal(visitor.arms[0].rotation.x, -.72);
    assert.equal(visitor.arms[1].rotation.x, 0);
  }
});

test("outdoor dog and cats, including the upstairs cat, animate without invalid geometry", () => {
  const c = simulation();
  c.addRoamingAnimal(c.roomGroup, false, [[0, 0], [0, 5]]);
  c.addRoamingAnimal(c.roomGroup, true, [[0, 0], [0, 5]], { eyeColor: 0x4da3ff });
  c.addRoamingAnimal(c.roomGroup, true, [[2, 0], [2, 5]], {
    groundY: () => 6.24, secondFloorOnly: true, color: 0x171719,
  });
  assert.equal(c.roamingAnimals.length, 3);
  for (const pet of c.roamingAnimals) pet.pause = 0;
  for (let i = 0; i < 120; i++) { c.worldTime += 1 / 60; c.animateAnimals(1 / 60); }
  for (const pet of c.roamingAnimals) assert.ok(pet.animal.position.z > 0);
  assert.equal(c.roamingAnimals[2].animal.position.y, 6.24);
  for (const pet of c.roamingAnimals) {
    for (const state of pet.cat ? ["sit", "groom", "sleep"] : ["sit"]) {
      pet.state = state; pet.stateTimer = 10;
      c.animateAnimals(1 / 60);
      pet.animal.traverse(object => {
        assert.ok([...object.position, ...object.scale].every(Number.isFinite));
      });
    }
  }
});

test("Hann's tall plants are built and registered for collisions on each floor", () => {
  const c = simulation();
  c.tallPlanter(c.roomGroup, -13.45, 12.5, 0, c.lobbyFixtures);
  c.tallPlanter(c.roomGroup, -13.45, 12.5);
  assert.deepEqual(c.roomGroup.children.map(group => group.position.y), [0, 6.24]);
  assert.equal(c.lobbyFixtures.length, 1);
  assert.equal(c.upperFixtures.length, 1);
  assert.ok(c.roomGroup.children.every(group => group.children.length >= 16));
});

test("the redesigned guide finishes the existing tour upstairs to RS Maps", () => {
  const c = simulation();
  const status = { hidden: true, textContent: "" };
  const mapWing = { index: 0 };
  Object.assign(c, {
    docentCrowd: [], docentActive: false, stairHalf: 2.9, stairBottom: 3.18, stairTop: -10.15,
    siteObjects: [], wings: [mapWing], rooms: [{ name: "RS Maps" }],
    byId: id => id === "tour-status" ? status : { open: false },
    playLine() {}, activateWing: wing => { assert.equal(wing, mapWing); },
  });
  const landmarks = source.match(/  const tourLandmarks = \[[\s\S]*?\n  \];/)[0];
  const functions = ["interactiveObject", "tourHeight", "startDocent", "buildDocent"];
  runInNewContext(`${landmarks}\n${functions.map(implementation).join("\n")}`, c);
  c.buildDocent(c.roomGroup);
  assert.equal(c.siteObjects.length, 1);
  c.siteObjects[0].userData.interaction.activate();
  assert.equal(c.docentActive, true);
  assert.equal(status.hidden, false);
  for (let i = 0; i < 4000 && c.docentActive; i++) c.animateVisitors(.1, c.docentCrowd);
  assert.equal(c.docentActive, false);
  assert.match(status.textContent, /Tour complete/);
  assert.ok(c.docent.group.position.y > 6);
});
