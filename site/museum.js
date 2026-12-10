import { title, subtitle, dialogueLines, moonGateLocation } from "./museum-config.js?v=moon-gate";
import { rooms } from "./rooms/index.js?v=poster-previews";
import { drawMuseumMap } from "./museum-map.js?v=moon-gate";
import { createWeatherRadar, radarProducts } from "./weather-radar.js?v=weather-station";
import { createWeatherSounding } from "./weather-sounding.js";
import { createNewsletterReader } from "./newsletter-reader.js";
import { bindMovementPad, findWalkingRoute } from "./museum-navigation.js";
import { createNewsletterDisplay } from "./newsletter-display.js";
import { createNewsletterRack } from "./newsletter-rack.js";
import { createPerformanceTV } from "./performance-tv.js";
import { exteriorWalkSegments } from "./gallery-clearance.js";
import { addGardenSculpture, sculptureLocation } from "./garden-sculpture.js";
import { artworkCredit, exhibitWall, gardenExhibits, instruments, paintCreditWall, renderGardenCredits } from "./garden-exhibits.js";

const byId = (id) => document.getElementById(id);
renderGardenCredits(byId("garden-credits-groups"));
byId("garden-artwork-credit").textContent = artworkCredit;
for (const [name, description] of instruments) {
  const term = document.createElement("dt");
  term.textContent = name;
  const detail = document.createElement("dd");
  detail.textContent = description;
  byId("garden-instrument-list").append(term, detail);
}
byId("garden-balloon-launch").addEventListener("click", () => {
  byId("garden-instruments").close();
  engine?.teleport("weather-station");
  byId("weather-station").showModal();
});
const view = byId("view");
const welcome = byId("welcome");
const directory = byId("directory");
const artwork = byId("artwork");
const showNewsletter = createNewsletterReader(byId("newsletter-reader"), () => engine?.isSoundEnabled());
const roomSelect = byId("rooms");
const artImage = byId("art-image");
const prompt = byId("prompt");
const movementGuide = byId("guide");
const touch = matchMedia("(pointer: coarse)").matches;
const viewed = new Set();
const keys = new Set();
let currentRoom = -1;
let currentLocation = "Front Plaza";

let engine;
let returnToDirectory = false;

byId("welcome-title").textContent = title;
byId("welcome-subtitle").textContent = subtitle;
welcome.addEventListener("cancel", (event) => event.preventDefault());
const mapRooms = [];
for (const floor of [0, 1]) {
  const section = document.createElement("optgroup");
  section.label = floor ? "Second Floor" : "Ground floor · Grand Lobby";
  const plan = document.createElement("section");
  plan.className = "floor-plan";
  const heading = document.createElement("h3");
  heading.textContent = section.label;
  const grid = document.createElement("div");
  grid.className = "floor-grid";
  const stairs = document.createElement("span");
  stairs.className = "floor-stairs";
  stairs.textContent = floor ? "Grand Staircase ↓" : "Grand Staircase ↑";
  grid.append(stairs);
  for (const [index, room] of rooms.entries()) {
    if (room.placement.floor !== floor) continue;
    section.append(new Option(room.name, index));
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = room.name;
    button.style.gridColumn = room.placement.side < 0 ? "1" : "3";
    button.style.gridRow = room.placement.z < 0 ? "1" : "2";
    button.addEventListener("click", () => {
      roomSelect.value = index;
      renderDirectory();
    });
    mapRooms[index] = button;
    grid.append(button);
  }
  plan.append(heading);
  if (!floor) {
    const garden = document.createElement("p");
    garden.textContent = "Rear Garden";
    plan.append(garden);
  }
  plan.append(grid);
  if (!floor) {
    const entrance = document.createElement("p");
    entrance.textContent = "Front Plaza · Entrance";
    plan.append(entrance);
  }
  byId("floor-plans").append(plan);
  roomSelect.append(section);
}
roomSelect.addEventListener("change", renderDirectory);

function updateLocation() {
  byId("walk-location").textContent = currentLocation;
  byId("minimap-location").textContent = currentLocation;
}

function renderDirectory() {
  byId("directory-location").textContent = "You are here · " + currentLocation;
  for (const [index, button] of mapRooms.entries()) {
    button.setAttribute("aria-pressed", String(index === Number(roomSelect.value)));
    if (index === currentRoom) button.setAttribute("aria-current", "location");
    else button.removeAttribute("aria-current");
  }
  const list = byId("exhibits");
  list.replaceChildren();
  const { id, items } = rooms[Number(roomSelect.value)];
  if (id === "newsletter" || id === "reading-room") {
    const library = document.createElement("button");
    library.className = "newsletter-library-link";
    library.textContent = "Choose a newsletter book";
    library.addEventListener("click", () => openNewsletter());
    list.append(library);
  }
  if (id === "reading-room") {
    const watch = document.createElement("button");
    watch.textContent = "Watch performance TV";
    watch.addEventListener("click", () => { directory.close(); engine?.openPerformanceTV(); });
    list.append(watch);
  }
  if (!items.length) {
    const status = document.createElement("p");
    status.textContent = "This gallery has no exhibits yet.";
    list.append(status);
  }
  for (const item of items) {
    const button = document.createElement("button");
    button.textContent = (viewed.has(item.url) ? "✓  " : "") + item.title;
    button.addEventListener("click", () => openArtwork(item));
    list.append(button);
  }
}

function releaseMovement() {
  keys.clear();
  engine?.stopControls();
  if (document.pointerLockElement) document.exitPointerLock();
}

function openDirectory() {
  releaseMovement();
  if (currentRoom >= 0) roomSelect.value = currentRoom;
  renderDirectory();
  if (welcome.open) welcome.close();
  directory.showModal();
}

function openNewsletter(issueId, spread = 0, syncSpread) {
  releaseMovement();
  const fromDirectory = directory.open;
  if (fromDirectory) directory.close();
  showNewsletter(issueId, (closedIssueId, closedSpread) => {
    if (closedIssueId === issueId) syncSpread?.(closedSpread);
    if (fromDirectory) {
      renderDirectory();
      directory.showModal();
    }
  }, spread);
}

function openArtwork(item) {
  if (item.newsletterId) {
    viewed.add(item.url);
    openNewsletter(item.newsletterId);
    return;
  }
  releaseMovement();
  viewed.add(item.url);
  returnToDirectory = directory.open;
  if (returnToDirectory) directory.close();
  byId("art-title").textContent = item.title;
  byId("art-origin").textContent = item.folder;
  byId("art-error").textContent = "";
  artImage.alt = item.title;
  artImage.hidden = false;
  artImage.src = item.url;
  byId("original").href = item.pdfUrl ?? item.url;
  byId("original").textContent = item.pdfUrl ? "Open original PDF ↗" : "Open original image ↗";
  artwork.showModal();
}

artImage.addEventListener("error", () => {
  if (!artwork.open) return;
  artImage.hidden = true;
  byId("art-error").textContent = "This image could not be loaded.";
});
artwork.addEventListener("close", () => {
  if (returnToDirectory) {
    renderDirectory();
    directory.showModal();
  }
});
for (const button of document.querySelectorAll("[data-close]")) {
  button.addEventListener("click", () => button.closest("dialog").close());
}
const museumMap = byId("museum-map");
const mapFloorButtons = museumMap.querySelectorAll("[data-map-floor]");
let mapFloor = 0;
const minimap = byId("map-button");
const minimapCanvas = byId("minimap-canvas");
const minimapHint = byId("minimap-hint");
const musicButton = byId("sound-toggle");
const musicPanel = byId("music-controls");
const musicSlider = byId("music-volume");
let minimapFrame = "";

function updateMinimap() {
  if (!engine || minimap.hidden || document.hidden || document.querySelector("dialog[open]")) return;
  const visitor = engine.position();
  const frame = [visitor.floor, Math.round(visitor.x * 2), Math.round(visitor.z * 2),
    Math.round(visitor.yaw * 16), minimapCanvas.clientWidth].join("/");
  if (frame === minimapFrame) return;
  minimapFrame = frame;
  engine.drawMap(minimapCanvas, visitor.floor, visitor, true);
}

function showMusicControls(open) {
  musicPanel.hidden = !open;
  musicButton.setAttribute("aria-expanded", String(open));
  if (open) {
    releaseMovement();
    musicSlider.focus();
  }
}

musicButton.addEventListener("click", () => showMusicControls(musicPanel.hidden));
musicPanel.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  showMusicControls(false);
  musicButton.focus();
});
document.addEventListener("pointerdown", event => {
  if (!musicPanel.hidden && !musicPanel.contains(event.target) && !musicButton.contains(event.target)) {
    showMusicControls(false);
  }
});
musicSlider.addEventListener("input", () => {
  const level = Number(musicSlider.value);
  byId("music-level").value = `${level}%`;
  engine?.setMusicVolume(level / 100);
});

function showMapFloor(floor) {
  mapFloor = floor;
  const visitor = engine.position();
  for (const button of mapFloorButtons) {
    button.setAttribute("aria-pressed", String(Number(button.dataset.mapFloor) === floor));
  }
  const galleries = rooms.filter(room => room.placement.floor === floor).map(room => room.name);
  const landmarks = floor ? "Second Floor, grand staircase, and garden stairs." :
    "Front Plaza, Moon Gate, Grand Lobby, grand staircase, reflecting pool, and the Weather Station.";
  byId("map-galleries").textContent = `${galleries.join(", ")}. ${landmarks}`;
  byId("map-location").textContent = `You are here: ${currentLocation} · ${visitor.floor ? "Second floor" : "Ground floor"}`;
  const buttons = engine.drawMap(byId("map-canvas"), floor, visitor).map(destination => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "map-destination";
    button.setAttribute("aria-label", `Teleport to ${destination.name}`);
    button.title = destination.name;
    for (const property of ["left", "top", "width", "height"]) {
      button.style[property] = `${destination[property]}px`;
    }
    button.addEventListener("click", () => {
      releaseMovement();
      engine.teleport(destination.id);
      museumMap.close();
    });
    return button;
  });
  byId("map-destinations").replaceChildren(...buttons);
}

minimap.addEventListener("click", () => {
  if (!engine) return;
  minimapHint.hidden = true;
  minimap.classList.remove("map-highlight");
  releaseMovement();
  museumMap.showModal();
  showMapFloor(engine.position().floor);
});
for (const button of mapFloorButtons) {
  button.addEventListener("click", () => showMapFloor(Number(button.dataset.mapFloor)));
}
window.addEventListener("resize", () => {
  if (museumMap.open) showMapFloor(mapFloor);
});

byId("directory-button").addEventListener("click", openDirectory);
byId("lobby-button").addEventListener("click", () => {
  releaseMovement();
  engine?.loadRoom(-1);
});
byId("browse").addEventListener("click", openDirectory);
const quickGuide = byId("museum-quick-guide");
byId("enter").addEventListener("click", () => {
  welcome.close();
  engine?.startSound();
  quickGuide.showModal();
});
quickGuide.addEventListener("click", () => quickGuide.close());
quickGuide.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  event.preventDefault();
  event.stopPropagation();
  quickGuide.close();
});
quickGuide.addEventListener("close", () => {
  releaseMovement();
  minimap.hidden = false;
  updateMinimap();
  minimapHint.hidden = false;
  minimap.classList.add("map-highlight");
  window.setTimeout(() => {
    minimapHint.hidden = true;
    minimap.classList.remove("map-highlight");
  }, 8000);
  movementGuide.hidden = false;
  window.setTimeout(() => { movementGuide.hidden = true; }, 6000);
});
byId("visit").addEventListener("click", () => {
  if (!engine) return;
  engine.guideTo(Number(roomSelect.value));
  directory.close();
});
updateLocation();
byId("enter").disabled = true;
byId("visit").disabled = true;
byId("welcome-help").textContent = "Preparing the exhibition…";
if (welcome.open) welcome.close();
welcome.showModal();
byId("startup").hidden = true;
byId("directory-button").disabled = false;
const entranceProgress = byId("entrance-progress");
const entranceStatus = byId("welcome-help");

try {
  const THREE = await import("./vendor/three.module.min.js");
  entranceStatus.textContent = "Building the plaza and galleries…";
  engine = createGallery(THREE);
  entranceProgress.value = 1;
  byId("graphics-option").hidden = false;
  await engine.prepareGraphics(() => {
    entranceProgress.value = 2;
    entranceStatus.textContent = "Preparing the first view…";
  });
  entranceProgress.value = 3;
  entranceProgress.hidden = true;
  byId("lobby-button").hidden = false;
  musicButton.hidden = false;
  window.setInterval(updateMinimap, 125);
  const timeSelect = byId("time-of-day");
  timeSelect.value = "night";
  timeSelect.hidden = false;
  timeSelect.addEventListener("change", () => {
    releaseMovement();
    engine.setTimeOfDay(timeSelect.value);
  });
  byId("enter").disabled = false;
  byId("visit").disabled = false;
  byId("visitor-controls").hidden = false;
  byId("touch-actions").hidden = !touch;
  movementGuide.textContent = touch
    ? "Drag to look · Tap Jump · Hold Sprint while moving · Tap a sign or exhibit"
    : "WASD to walk · Space to jump · Mouse or arrow keys to look · E to interact · Esc to release mouse";
  byId("welcome-help").hidden = true;
} catch (error) {
  console.error(error);
  entranceProgress.hidden = true;
  byId("welcome-help").textContent =
    "The 3D view could not start. Check that your browser supports WebGL and has graphics acceleration enabled. You can still browse every exhibit.";
  byId("browse").hidden = false;
  byId("enter").hidden = true;
  movementGuide.textContent = "Use Exhibits to browse the collection.";
  movementGuide.hidden = false;
}

function createGallery(THREE) {
  // A point light with zero contribution does not need the direct-light BRDF.
  // Retaining its shader slot avoids recompiling materials as lights enter the view.
  const lightingChunk = THREE.ShaderChunk.lights_fragment_begin;
  const pointLoop = lightingChunk.indexOf("PointLight pointLight;");
  if (pointLoop >= 0) {
    const directCall = lightingChunk.indexOf("RE_Direct(", pointLoop);
    if (directCall >= 0) THREE.ShaderChunk.lights_fragment_begin = lightingChunk.slice(0, directCall) +
      "if ( directLight.visible ) " + lightingChunk.slice(directCall);
  }
  const constrainedDevice = touch || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4);
  const renderer = new THREE.WebGLRenderer({
    antialias: !constrainedDevice,
    powerPreference: touch ? "default" : "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  view.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd0be9d);
  scene.fog = new THREE.FogExp2(0xd8c9af, 0.0085);
  const ambient = new THREE.HemisphereLight(0xffefce, 0xa49780, 1.69);
  scene.add(ambient);
  const fill = new THREE.DirectionalLight(0xffe6c5, 1.15);
  fill.position.set(-34, 35, 19);
  fill.castShadow = false;
  fill.shadow.mapSize.set(1024, 1024);
  Object.assign(fill.shadow.camera, { left: -51, right: 51, top: 44, bottom: -44, near: 1, far: 114 });
  fill.shadow.normalBias = .046;
  fill.shadow.bias = -.00016;
  scene.add(fill);
  const camera = new THREE.PerspectiveCamera(68, 1, 0.08, 205);
  camera.rotation.order = "YXZ";
  const ray = new THREE.Raycaster();
  ray.far = 7;
  const center = new THREE.Vector2();
  const pointer = new THREE.Vector2();
  const viewFrustum = new THREE.Frustum();
  const viewProjection = new THREE.Matrix4();
  const animationBounds = new THREE.Sphere();
  const textures = new THREE.TextureLoader();
  const blankExhibitTexture = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  blankExhibitTexture.colorSpace = THREE.SRGBColorSpace;
  blankExhibitTexture.needsUpdate = true;
  const exhibitTextures = new Map();
  const entranceTextures = [];
  let pendingExhibitTextures = 0;
  let nextTextureStart = 0;
  const lowGraphics = byId("low-graphics");
  let nextFrame = 0;
  const clock = new THREE.Clock();
  const width = 12.25;
  const height = 5.35;
  const cream = 0xf2e8d5, brass = 0xb89856, walnut = 0x44372c;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const hallX = 17, hallZ = 15, upperY = 6.24, atriumX = 10.24, atriumSouth = 8.30;
  const stairHalf = 2.90, stairBottom = 3.18, stairTop = -10.15;
  const columnRows = [-12.30, -.25, 12.3];
  const lobbyVisitors = [];
  const galleryAnimations = [];
  const newsletterHints = [];
  const newsletterHintPoint = new THREE.Vector3();
  const staticBatchMeshes = [];
  let performanceTV;
  const wings = rooms.map((room, index) => {
    const panelCount = room.placement.layout === "photo"
      ? Math.min(8, room.items.filter(item => item.display === "panel").length)
      : 0;
    const displayCount = room.items.filter(item => !["research-poster", "tabletop-only"].includes(item.display)).length - panelCount;
    const photoLanes = Math.ceil(Math.max(0, displayCount - 1) / 2);
    const depth = room.placement.layout === "photo"
      ? 3.78 + Math.max(0, photoLanes - 1) * room.look.spacing + 2.5
      : 5.9 + Math.ceil(Math.max(0, displayCount - 1) / 2) * 3.12;
    return {
      ...room.placement, index, fixtures: [], targets: [], visitors: [], textureQueue: [], viewPoints: [],
      depth: Math.max(11.8, depth, room.minDepth ?? 0),
    };
  });
  let surface = "plaza";
  let standFromBench;
  let jumpOffset = 0, jumpTime = null;
  let depth, roomGroup, targets, visitors, accent, textureQueue;
  let litWing;
  let pitch = 0, yaw = 0;
  let nextInteractionCheck = 0;

  function resize() {
    const { innerWidth, innerHeight } = window;
    const normalRatio = Math.min(window.devicePixelRatio, constrainedDevice ? 1 : 1.25);
    renderer.setPixelRatio(lowGraphics.checked ? Math.min(normalRatio, .75) : normalRatio);
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  lowGraphics.addEventListener("change", resize);
  resize();

  function inView(x, y, z, radius) {
    animationBounds.center.set(x, y, z);
    animationBounds.radius = radius;
    return viewFrustum.intersectsSphere(animationBounds);
  }

  function buildStaticBatches() {
    scene.updateMatrixWorld(true);
    const batches = new Map();
    const position = new THREE.Vector3();
    for (const mesh of staticBatchMeshes) {
      const { geometry, material } = mesh;
      position.setFromMatrixPosition(mesh.matrixWorld);
      // Keep each batch local so Three.js can still frustum-cull distant sectors.
      const sector = [Math.floor(position.x / 24), Math.floor(position.z / 24)];
      const key = JSON.stringify([
        sector, geometry.type, geometry.parameters, material.color.getHex(), material.side,
        mesh.castShadow, mesh.receiveShadow,
      ], (_, value) => typeof value === "number" ? Number(value.toFixed(12)) : value);
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(mesh);
    }
    for (const meshes of batches.values()) {
      if (meshes.length < 2) continue;
      const [first] = meshes;
      const batch = new THREE.InstancedMesh(first.geometry, first.material, meshes.length);
      batch.castShadow = first.castShadow;
      batch.receiveShadow = first.receiveShadow;
      meshes.forEach((mesh, index) => {
        batch.setMatrixAt(index, mesh.matrixWorld);
        mesh.removeFromParent();
      });
      batch.computeBoundingSphere();
      scene.add(batch);
    }
    staticBatchMeshes.length = 0;
  }

  function addMesh(geometry, color, parent = roomGroup, lit = false) {
    const material = lit
      ? new THREE.MeshStandardMaterial({ color, roughness: .72 })
      : new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  }

  function box(w, h, d, x, y, z, color, parent, lit = true) {
    const mesh = addMesh(new THREE.BoxGeometry(w, h, d), color, parent, lit);
    mesh.position.set(x, y, z);
    return mesh;
  }

  function label(text, w, h, parent, size = 32, weatherSign = false, detail = "") {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = Math.max(64, Math.round(768 * h / w));
    const pen = canvas.getContext("2d");
    if (weatherSign) {
      const enamel = pen.createLinearGradient(0, 0, canvas.width, canvas.height);
      enamel.addColorStop(0, "#122432");
      enamel.addColorStop(1, "#265450");
      pen.fillStyle = enamel;
    } else {
      pen.fillStyle = "#212722";
    }
    pen.fillRect(0, 0, canvas.width, canvas.height);
    if (weatherSign) {
      const centerY = canvas.height / 2;
      pen.strokeStyle = "#a4cdcb44";
      pen.lineWidth = 1.5;
      for (const side of [0, canvas.width]) {
        for (let ring = 0; ring < 4; ring++) {
          pen.beginPath();
          pen.ellipse(side, centerY, 31 + ring * 15, 11 + ring * 7, 0, 0, 2 * Math.PI);
          pen.stroke();
        }
      }
      // A small cloud and wind strokes sit clear of the room name.
      pen.strokeStyle = "#e6cd96";
      pen.lineWidth = 2.4;
      pen.lineCap = "round";
      pen.beginPath();
      pen.moveTo(30, centerY + 2);
      pen.bezierCurveTo(23, centerY + 2, 23, centerY - 9, 32, centerY - 9);
      pen.bezierCurveTo(34, centerY - 21, 50, centerY - 21, 54, centerY - 10);
      pen.bezierCurveTo(65, centerY - 13, 70, centerY + 2, 58, centerY + 2);
      pen.closePath();
      pen.moveTo(34, centerY + 9);
      pen.lineTo(58, centerY + 9);
      pen.moveTo(41, centerY + 15);
      pen.lineTo(51, centerY + 15);
      pen.stroke();
    }
    pen.strokeStyle = "#b89856";
    pen.lineWidth = 2;
    pen.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
    pen.fillStyle = "#f5e7c8";
    pen.font = size + "px Georgia";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    const detailLines = detail ? detail.split("\n") : [];
    const multiline = detailLines.length > 1;
    pen.fillText(text, canvas.width / 2, canvas.height * (multiline ? .27 : detail ? .36 : .5),
      canvas.width - (weatherSign ? 158 : 42));
    if (detail) {
      pen.font = `${multiline ? 36 : 24}px system-ui`;
      pen.fillStyle = "#d8e6df";
      detailLines.forEach((line, index) => pen.fillText(line, canvas.width / 2,
        canvas.height * (multiline ? .56 + index * .17 : .76), canvas.width - (weatherSign ? 158 : 62)));
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sign = addMesh(new THREE.PlaneGeometry(w, h), 0xffffff, parent);
    sign.material.map = texture;
    return sign;
  }

  function newsletterPlaque(item, mount, width, top) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = item.plaqueHeight ?? 320;
    const scale = canvas.height / 320;
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#272923";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.strokeStyle = "#bd9c60";
    pen.lineWidth = 5;
    pen.strokeRect(10, 10, 1060, canvas.height - 20);
    pen.textBaseline = "top";

    function paragraph(text, top, font, color, lineHeight) {
      pen.font = font;
      pen.fillStyle = color;
      let line = "";
      for (const word of text.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word;
        if (line && pen.measureText(candidate).width > 1000) {
          pen.fillText(line, 39, top);
          top += lineHeight;
          line = word;
        } else {
          line = candidate;
        }
      }
      pen.fillText(line, 39, top, 1000);
      return top + lineHeight;
    }

    const titleEnd = paragraph(item.title, 27 * scale, `bold ${43 * scale}px Georgia`, "#f7e7c8", 47 * scale);
    const credit = item.credit ?? item.author;
    const creditEnd = credit
      ? paragraph(`${item.creditLabel ?? "Created by"} ${credit}`, titleEnd + 8 * scale, `bold ${32 * scale}px system-ui`, "#efcd91", 40 * scale)
      : titleEnd;
    if (item.caption) paragraph(item.caption, creditEnd + 13 * scale, `${32 * scale}px system-ui`, "#f1ece1", 42 * scale);

    const cardHeight = width * canvas.height / canvas.width;
    const card = addMesh(new THREE.PlaneGeometry(width, cardHeight), 0xffffff, mount);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    card.material.map = texture;
    card.material.toneMapped = false;
    card.position.set(0, top - cardHeight / 2, .11);
    card.userData.interaction = { title: `Read ${item.title}`, activate: () => openArtwork(item) };
    targets.push(card);
  }

  function frameExhibit(item, mount, maxW, maxH, trim, plaqueOffset = .23, detail, antiqueWood = false) {
    const w = detail?.w ?? Math.min(maxW, maxH * item.aspect);
    const h = detail?.h ?? Math.min(maxH, maxW / item.aspect);
    const frame = box(w + (antiqueWood ? .24 : .18), h + (antiqueWood ? .24 : .18), antiqueWood ? .12 : .10,
      0, 0, 0, antiqueWood ? 0x513522 : trim, mount);
    frame.userData.interaction = { title: item.title, activate: () => openArtwork(item) };
    targets.push(frame);
    if (antiqueWood) {
      box(w + .15, h + .15, .022, 0, 0, .065, 0xb28b54, mount);
      box(w + .085, h + .085, .018, 0, 0, .083, 0x68462d, mount);
      for (const side of [-1, 1]) for (const vertical of [-1, 1]) {
        const rosette = addMesh(new THREE.SphereGeometry(.038, 8, 6), 0xc19a5b, mount, true);
        rosette.position.set(side * (w / 2 + .085), vertical * (h / 2 + .085), .094);
        rosette.scale.set(1, 1, .35);
      }
    } else {
      box(w + .085, h + .085, .017, 0, 0, .053, 0xe1d4b7, mount);
    }
    const sheet = addMesh(new THREE.PlaneGeometry(w, h), 0xc7bba6, mount, antiqueWood);
    sheet.position.z = antiqueWood ? .096 : .065;
    if (detail?.crop) {
      const [u,v,spanU,spanV] = detail.crop;
      const uv = sheet.geometry.attributes.uv;
      for(let i=0;i<uv.count;i++) uv.setXY(i,u+uv.getX(i)*spanU,v+uv.getY(i)*spanV);
    }
    if ((item.newsletterId || item.credit || item.author || item.caption) && plaqueOffset > 0) {
      newsletterPlaque(item, mount, item.plaqueWidth ?? Math.min(maxW + .15, 3.40), -h / 2 - .14);
    } else if (plaqueOffset > 0) {
      const plaque = label(item.title.slice(0,75),Math.min(2.45,maxW),.235,mount,43);
      plaque.position.set(0,-h/2-plaqueOffset,.10);
    }
    queueExhibitTexture(sheet,item.previewUrl ?? item.url);
  }

  function pinboardExhibit(item, mount, maxW, maxH, trim) {
    const w = Math.min(maxW, maxH * item.aspect);
    const h = Math.min(maxH, maxW / item.aspect);
    if (trim !== undefined) box(w + .16, h + .16, .075, 0, 0, 0, trim, mount);
    const image = addMesh(new THREE.PlaneGeometry(w, h), 0xf3ead9, mount);
    image.position.z = .06;
    image.userData.interaction = { title: item.title, activate: () => openArtwork(item) };
    targets.push(image);
    queueExhibitTexture(image, item.previewUrl ?? item.url);

    for (const side of [-1, 1]) {
      const pin = addMesh(new THREE.SphereGeometry(.043, 10, 8), side < 0 ? 0xb34c3b : 0xb89856, mount);
      pin.position.set(side * w * .42, h * .43, .095);
    }

    const plaqueW = Math.min(3.05, Math.max(1.7, w));
    const plaqueH = .42;
    const plaqueY = -h / 2 - .23;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = Math.round(canvas.width * plaqueH / plaqueW);
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#212722";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.strokeStyle = "#b89856";
    pen.lineWidth = 2;
    pen.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
    pen.fillStyle = "#f5e7c8";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    const fontSize = 43;
    pen.font = `${fontSize}px Georgia`;
    const lines = [];
    let line = "";
    for (const word of item.title.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && pen.measureText(candidate).width > canvas.width - 48) {
        lines.push(line);
        line = word;
      } else line = candidate;
    }
    if (line) lines.push(line);
    const lineHeight = fontSize * 1.02;
    const firstY = (canvas.height - lines.length * lineHeight) / 2 + lineHeight / 2;
    lines.forEach((line, index) => pen.fillText(line, canvas.width / 2, firstY + index * lineHeight));
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const title = addMesh(new THREE.PlaneGeometry(plaqueW, plaqueH), 0xffffff, mount);
    title.material.map = texture;
    title.position.set(0, plaqueY, .06);
  }

  function queueExhibitTexture(mesh, url) {
    mesh.material.toneMapped = false;
    // Use the same shader before and after the real image arrives.
    mesh.material.map ??= blankExhibitTexture;
    textureQueue.push({ mesh, url, material: mesh.material });
  }

  function loadExhibitTexture({ material, url }) {
    pendingExhibitTextures++;
    getExhibitTexture(url).then(texture => {
      material.map = texture;
      material.color.set(0xffffff);
    }).catch(() => {
      material.color.set(0x897562);
    }).finally(() => {
      pendingExhibitTextures--;
    });
  }

  function getExhibitTexture(url) {
    if (exhibitTextures.has(url)) return exhibitTextures.get(url);
    const pending = textures.loadAsync(url).then(async texture => {
      const image = texture.image;
      const maxSize = Math.min(1024, renderer.capabilities.maxTextureSize);
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      if (scale < 1) {
        const width = Math.max(1, Math.round(image.width * scale));
        const height = Math.max(1, Math.round(image.height * scale));
        const bitmap = typeof createImageBitmap === "function" ? await createImageBitmap(image, {
          resizeWidth: width, resizeHeight: height, resizeQuality: "high", imageOrientation: "flipY",
        }).catch(() => null) : null;
        if (bitmap) {
          texture.image = bitmap;
          texture.flipY = false;
        } else {
          const thumbnail = document.createElement("canvas");
          thumbnail.width = width;
          thumbnail.height = height;
          thumbnail.getContext("2d").drawImage(image, 0, 0, width, height);
          texture.image = thumbnail;
        }
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      texture.needsUpdate = true;
      renderer.initTexture(texture);
      return texture;
    }).catch(error => {
      exhibitTextures.delete(url);
      throw error;
    });
    exhibitTextures.set(url,pending);
    return pending;
  }

  function cylinder(top, base, h, color, parent) {
    return addMesh(new THREE.CylinderGeometry(top, base, h, 12), color, parent, true);
  }

  function sphere(radius, color, parent = roomGroup) {
    return addMesh(new THREE.SphereGeometry(radius, 20, 16), color, parent, true);
  }

  function torus(radius, tube, color, parent = roomGroup) {
    return addMesh(new THREE.TorusGeometry(radius, tube, 10, 48), color, parent, true);
  }

  function planter(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    roomGroup.add(group);
    cylinder(.31, .22, .51, walnut, group).position.y = .255;
    cylinder(.32, .32, .037, brass, group).position.y = .51;
    cylinder(.028, .044, .76, 0x55412d, group).position.y = .86;
    for (let i = 0; i < 8; i++) {
      const angle = i * 2.4;
      const leaf = addMesh(new THREE.SphereGeometry(1, 7, 5), i % 2 ? 0x48603d : 0x344e34, group, true);
      leaf.position.set(Math.sin(angle) * (.18 + .04 * (i % 3)), .86 + i * .075, Math.cos(angle) * .22);
      leaf.scale.set(.12, .3, .075);
      leaf.rotation.set(.5, angle, .65);
    }
    markFixture(galleryFixtures, x, z, .72, .72);
  }

  function tallPlanter(parent, x, z, floorY = upperY, fixtureList = upperFixtures) {
    const group = new THREE.Group();
    group.position.set(x, floorY, z);
    parent.add(group);
    cylinder(.45, .33, .68, 0x92704f, group).position.y = .34;
    cylinder(.47, .47, .055, brass, group).position.y = .68;
    cylinder(.075, .10, 1.38, 0x594630, group).position.y = 1.32;
    for (let i = 0; i < 13; i++) {
      const angle = i * Math.PI * 2 / 13;
      const leaf = addMesh(new THREE.SphereGeometry(1, 8, 6), i % 3 ? 0x435c3e : 0x587047, group, true);
      leaf.position.set(Math.cos(angle) * .34, 1.48 + (i % 4) * .17, Math.sin(angle) * .34);
      leaf.scale.set(.16, .55, .11);
      leaf.rotation.set(.30, angle, Math.cos(angle) * -.55);
    }
    markFixture(fixtureList, x, z, 1.25, 1.25);
  }

  function addVisitor(index, customRoute, paletteIndex, design) {
    const group = new THREE.Group();
    roomGroup.add(group);
    const coats = [0x31435a, 0x895546, 0x57533b, 0x755871];
    const skin = design?.skinColor ?? [0xb57c5c, 0x895b41, 0xcc9878, 0x69432e][index % 4];
    const coat = design?.topColor ?? coats[(index + paletteIndex) % coats.length];
    const pants = design?.bottomColor ?? (index % 2 ? 0x292f39 : 0x473c32);
    const heightScale = design?.height ? design.height / 7 : 1;
    const legacyScale = [1, .94, 1.03, .9][index % 4];
    group.scale.set(design?.height ? 1 : legacyScale, heightScale * (design?.height ? 1 : legacyScale), design?.height ? 1 : legacyScale);
    const body = cylinder(.203, .154, .42, coat, group);
    body.position.y = 1.13;
    body.scale.z = .69;
    if (design?.jacketColor) {
      for (const side of [-1, 1]) box(.085, .34, .025, side * .112, 1.13, .145, design.jacketColor, group);
    }
    cylinder(.055, .064, .13, skin, group).position.y = 1.385;
    const head = addMesh(new THREE.SphereGeometry(.121, 12, 9), skin, group, true);
    head.position.y = 1.51;
    head.scale.set(.88, 1.18, .94);
    const hair = addMesh(new THREE.SphereGeometry(.123, 12, 8, 0, Math.PI * 2, 0, Math.PI * .51), 0x282222, group, true);
    hair.position.y = 1.556;
    hair.scale.set(.94, .83, 1);
    const hairColor = design?.hairColor ?? 0x211b19;
    hair.material.color.setHex(hairColor);
    const hairStyle = design?.hair ?? "short";
    if (hairStyle !== "short") {
      const longHair = hairStyle === "long-pony" || hairStyle === "long" || hairStyle === "tied-back";
      const curlyLength = hairStyle === "curly" && design?.curlLength === "long";
      if (hairStyle !== "side-swept") {
        const backHair = addMesh(new THREE.SphereGeometry(1, 10, 8), hairColor, group, true);
        backHair.position.set(0, longHair || curlyLength ? 1.25 : hairStyle === "curly" ? 1.31 : 1.37, -.045);
        backHair.scale.set(hairStyle === "curly" ? (curlyLength ? .19 : .155) : .125,
          longHair || curlyLength ? .40 : hairStyle === "curly" ? .30 : .25,
          hairStyle === "curly" ? .125 : .10);
      }
      if (hairStyle === "side-swept") {
        const crown = addMesh(new THREE.SphereGeometry(1, 12, 8), hairColor, group, true);
        crown.position.set(-.018, 1.61, -.005);
        crown.scale.set(.16, .09, .14);
        for (let i = 0; i < 4; i++) {
          const path = new THREE.CatmullRomCurve3([
            new THREE.Vector3(.12, 1.65 - i * .009, .025),
            new THREE.Vector3(.095, 1.65 - i * .02, .09),
            new THREE.Vector3(.025, 1.62 - i * .022, .125),
            new THREE.Vector3(-.055, 1.58 - i * .025, .115),
            new THREE.Vector3(-.13, 1.535 - i * .025, .065),
          ]);
          addMesh(new THREE.TubeGeometry(path, 18, .028, 6, false), hairColor, group, true);
        }
      }
      if (hairStyle === "curly" || hairStyle === "wavy") {
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI * 2 / 12;
          const curl = addMesh(new THREE.SphereGeometry(hairStyle === "curly" ? .042 : .032, 7, 6), hairColor, group, true);
          curl.position.set(Math.cos(a) * .113, 1.60 + Math.sin(i * 2.2) * .026, Math.sin(a) * .075);
        }
      }
      if (hairStyle === "curly" && curlyLength) {
        const darkCurl = 0x211915, curlHighlight = 0x30231d;
        for (let i = 0; i < 9; i++) {
          const strandX = -.16 + i * .04;
          const points = [];
          for (let step = 0; step <= 14; step++) {
            const t = step / 14;
            const phase = t * Math.PI * 6 + i * 1.17;
            points.push(new THREE.Vector3(
              strandX + Math.sin(phase) * .018,
              1.48 - t * .61,
              -.13 + Math.cos(phase) * .015
            ));
          }
          const curl = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 28, .022, 5, false);
          addMesh(curl, i % 3 === 0 ? curlHighlight : darkCurl, group, true);
        }
        for (const side of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            const points = [
              new THREE.Vector3(side * (.075 + i * .018), 1.53, .065),
              new THREE.Vector3(side * (.13 + i * .014), 1.39, .07),
              new THREE.Vector3(side * (.17 + i * .012), 1.19, .035),
              new THREE.Vector3(side * (.15 + i * .014), .99, .015),
              new THREE.Vector3(side * (.19 + i * .01), .89 + i * .025, -.015),
            ];
            const curl = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 20, .024, 5, false);
            addMesh(curl, i === 1 ? curlHighlight : darkCurl, group, true);
          }
        }
      }
      if (hairStyle === "pony" || hairStyle === "long-pony" || hairStyle === "tied-back") {
        const pony = addMesh(new THREE.SphereGeometry(1, 9, 7), hairColor, group, true);
        pony.position.set(hairStyle === "tied-back" ? 0 : .035, longHair ? 1.18 : 1.37, -.15);
        pony.scale.set(.065, longHair ? .43 : .25, .07);
      }
      if (design?.bow) {
        for (const side of [-1, 1]) {
          const loop = addMesh(new THREE.SphereGeometry(1, 8, 6), 0xf4eee3, group, true);
          loop.position.set(side * .075, 1.55, -.155);
          loop.scale.set(.075, .045, .028);
        }
        const knot = addMesh(new THREE.SphereGeometry(.027, 8, 6), 0xf4eee3, group, true);
        knot.position.set(0, 1.55, -.17);
      }
    }
    if (design?.bangs && design.bangs !== "swept") {
      if (design.bangs === "curtain") {
        for (const side of [-1, 1]) {
          const path = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 1.645, .085),
            new THREE.Vector3(side * .035, 1.625, .12),
            new THREE.Vector3(side * .078, 1.57, .125),
            new THREE.Vector3(side * .12, 1.515, .09),
          ]);
          addMesh(new THREE.TubeGeometry(path, 12, .026, 6, false), hairColor, group, true);
        }
      } else {
        const bangSides = design.bangs === "side" ? [1] : [-1, 1];
        for (const side of bangSides) {
          const bang = addMesh(new THREE.SphereGeometry(1, 8, 6), hairColor, group, true);
          bang.position.set(side * (design.bangs === "side" ? .025 : .037), 1.58, .095);
          bang.scale.set(design.bangs === "side" ? .10 : .058, .052, .045);
        }
      }
    }
    const hips = cylinder(.145, .143, .13, pants, group);
    hips.position.y = .885;
    hips.scale.z = .68;
    if (design?.bottom === "skirt" || design?.bottom === "dress") {
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(.17, .25, .36, 10), new THREE.MeshStandardMaterial({ color: design.bottom === "dress" ? coat : pants, roughness: .92 }));
      skirt.position.set(0, .69, 0);
      group.add(skirt);
      if (design.pleated) {
        for (let i = 0; i < 14; i++) {
          const angle = i * Math.PI * 2 / 14;
          const pleat = new THREE.Mesh(new THREE.CylinderGeometry(.174, .255, .36, 3, 1, true, angle, .12),
            new THREE.MeshStandardMaterial({ color: i % 2 ? 0x1b1b1e : 0x29292c, roughness: .94, side: THREE.DoubleSide }));
          pleat.position.copy(skirt.position);
          group.add(pleat);
        }
        const waistband = new THREE.Mesh(new THREE.CylinderGeometry(.177, .177, .052, 14),
          new THREE.MeshStandardMaterial({ color: pants, roughness: .9 }));
        waistband.position.y = .885;
        group.add(waistband);
      }
    }
    const legs = [], arms = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(.10 * side, .87, 0);
      group.add(leg);
      const shorts = design?.bottom === "shorts";
      const legClothing = cylinder(shorts ? .062 : .071, shorts ? .044 : .048, shorts ? .42 : .77, pants, leg);
      legClothing.position.y = shorts ? -.22 : -.39;
      if (shorts) {
        const shin = cylinder(.041, .035, .38, skin, leg);
        shin.position.y = -.60;
        const knee = addMesh(new THREE.SphereGeometry(.041, 8, 6), skin, leg, true);
        knee.position.y = -.405;
      }
      if (design?.bottom === "skirt" || design?.bottom === "dress") {
        legClothing.visible = false;
        cylinder(.045, .038, .49, skin, leg).position.y = -.52;
      }
      const sock = design?.socks ? cylinder(.043, .041, .13, 0xf0eee8, leg) : null;
      if (sock) sock.position.y = -.68;
      box(.112, .085, .205, 0, -.795, .05, design?.shoeColor ?? 0x211d1c, leg);
      if (design?.heels) box(.046, .115, .064, 0, -.825, -.043, design.shoeColor, leg);
      if (design?.bottom === "skirt" || design?.bottom === "dress") legClothing.visible = false;
      legs.push(leg);

      const arm = new THREE.Group();
      arm.position.set(.195 * side, 1.296, 0);
      arm.rotation.z = side * .14;
      group.add(arm);
      const sleeveless = design?.sleeves === "none";
      const exposedShoulder = design?.sleeves === "off-shoulder" && side < 0;
      const sleeveColor = design?.jacketColor ?? coat;
      if (sleeveless || exposedShoulder || design?.shortSleeves || design?.puffSleeves) {
        cylinder(.051, .034, .37, skin, arm).position.y = -.175;
        if (!(sleeveless || exposedShoulder)) {
          const sleeve = cylinder(design?.puffSleeves ? .078 : .062, .052, design?.puffSleeves ? .14 : .16, sleeveColor, arm);
          sleeve.position.y = -.055;
          if (design?.puffSleeves) {
            const puff = addMesh(new THREE.SphereGeometry(1, 8, 6), sleeveColor, arm, true);
            puff.position.set(0, -.025, 0);
            puff.scale.set(.074, .075, .069);
          }
        }
      } else {
        cylinder(.051, .034, .37, sleeveColor, arm).position.y = -.175;
      }
      const hand = addMesh(new THREE.SphereGeometry(.039, 8, 6), skin, arm, true);
      hand.position.y = -.379;
      arms.push(arm);
    }

    if (design?.stripes?.length) {
      design.stripes.forEach((stripe, i) => {
        const band = box(.245, .043, .018, 0, 1.04 + i * .085, .146, stripe, group);
        band.material.roughness = .86;
      });
    }
    if (design?.asymmetricBlouse) {
      const neckline = new THREE.Shape();
      neckline.moveTo(-.21, 1.315);
      neckline.lineTo(.20, 1.325);
      neckline.lineTo(.18, 1.215);
      neckline.lineTo(-.095, 1.245);
      neckline.closePath();
      const frontDrape = addMesh(new THREE.ShapeGeometry(neckline), coat, group);
      frontDrape.position.z = .15;
      frontDrape.material.side = THREE.DoubleSide;
      for (const stripeY of [1.30, 1.265]) {
        const strapLine = box(.065, .014, .027, -.155, stripeY, .135, 0x171719, group);
        strapLine.rotation.z = -.25;
      }
      const brooch = addMesh(new THREE.SphereGeometry(.022, 8, 6), 0xd5c08a, group, true);
      brooch.position.set(-.16, 1.34, .16);
      const gem = addMesh(new THREE.SphereGeometry(.012, 8, 6), 0xf3e8d2, group, true);
      gem.position.set(-.16, 1.34, .18);
    }
    if (design?.plaid) {
      for (const y of [1.00, 1.12, 1.24]) box(.245, .023, .017, 0, y, .148, design.plaid, group);
      for (const x of [-.072, .0, .072]) box(.022, .31, .018, x, 1.13, .149, design.plaid, group);
      box(.17, .23, .018, 0, 1.12, .17, 0xf1ede3, group);
    }
    if (design?.collar) {
      if (design.collar === "rectangle") {
        for (const side of [-1, 1]) box(.065, .052, .025, side * .042, 1.337, .15, design.collarColor ?? coat, group);
      } else for (const side of [-1, 1]) {
          const collar = new THREE.Mesh(new THREE.ConeGeometry(.052, .10, 3), new THREE.MeshStandardMaterial({ color: design.collarColor ?? coat, roughness: .9 }));
          collar.position.set(side * .052, 1.335, .145);
          collar.rotation.z = side * Math.PI;
          group.add(collar);
        }
    }
    if (design?.buttonUp) {
      box(.037, .29, .018, 0, 1.13, .155, design.placketColor ?? coat, group);
      for (const y of [1.23, 1.16, 1.09, 1.02]) {
        addMesh(new THREE.SphereGeometry(.008, 6, 5), design.buttonColor ?? 0xe9e1d1, group, true)
          .position.set(0, y, .169);
      }
    }
    if (design?.glasses) {
      for (const side of [-1, 1]) {
        const frameColor = design.glassesColor ?? (design.glasses === "clear" ? 0xaaa99f : 0x242322);
        if (design.glassesShape === "rect" || design.glassesShape === "rounded-rect") {
          const frame = new THREE.Group();
          frame.position.set(side * .059, 1.515, .115);
          group.add(frame);
          const frameWidth = design.glassesShape === "rounded-rect" ? .115 : .103;
          const frameHeight = design.glassesShape === "rounded-rect" ? .085 : .079;
          for (const edge of [-1, 1]) {
            box(frameWidth - .018, .013, .012, 0, edge * (frameHeight / 2 - .0065), 0, frameColor, frame);
            box(.013, frameHeight - .018, .012, edge * (frameWidth / 2 - .0065), 0, 0, frameColor, frame);
          }
          if (design.glassesShape === "rounded-rect") {
            for (const xSide of [-1, 1]) for (const ySide of [-1, 1]) {
              const corner = addMesh(new THREE.SphereGeometry(.009, 7, 6), frameColor, frame);
              corner.position.set(xSide * (frameWidth / 2 - .009), ySide * (frameHeight / 2 - .009), 0);
              corner.scale.set(1, 1, .6);
            }
          }
        } else {
          const frame = addMesh(new THREE.TorusGeometry(.052, .009, 5, 14), frameColor, group);
          frame.position.set(side * .059, 1.515, .115);
          if (design.glassesShape === "cat-eye") frame.scale.set(1.14, .92, 1);
        }
        const lensColor = design.glasses === "sunglasses" ? 0x24242a : 0xc6d5d5;
        let lensGeometry;
        if (design.glassesShape === "rounded-rect") {
          const width = .094, height = .064, radius = .014;
          const shape = new THREE.Shape();
          shape.moveTo(-width / 2 + radius, -height / 2);
          shape.lineTo(width / 2 - radius, -height / 2);
          shape.quadraticCurveTo(width / 2, -height / 2, width / 2, -height / 2 + radius);
          shape.lineTo(width / 2, height / 2 - radius);
          shape.quadraticCurveTo(width / 2, height / 2, width / 2 - radius, height / 2);
          shape.lineTo(-width / 2 + radius, height / 2);
          shape.quadraticCurveTo(-width / 2, height / 2, -width / 2, height / 2 - radius);
          shape.lineTo(-width / 2, -height / 2 + radius);
          shape.quadraticCurveTo(-width / 2, -height / 2, -width / 2 + radius, -height / 2);
          lensGeometry = new THREE.ShapeGeometry(shape);
        } else {
          lensGeometry = new THREE.CircleGeometry(.046, 12);
        }
        const lens = addMesh(lensGeometry, lensColor, group);
        lens.position.set(side * .059, 1.515, .113);
        lens.material.transparent = true;
        lens.material.opacity = design.glasses === "sunglasses" ? .82 : .18;
      }
      box(.035, .012, .015, 0, 1.518, .116, design.glassesColor ?? 0x33302d, group);
    }

    // Custom floor routes let the gallery visitors travel between rooms.
    const side = index % 2 ? 1 : -1;
    const lane = side * (index < 2 ? 1.64 : 2.52);
    const alcove = side * (index < 2 ? 2.06 : 3.26);
    const far = -depth + 2.25;
    const route = customRoute ?? [
      { x: lane, z: -1.8, pause: .5 },
      { x: lane, z: far, pause: .4 },
      { x: alcove, z: far + 1.2, pause: 2.8, face: side * Math.PI / 2 },
      { x: alcove, z: -3.75, pause: 3.3, face: side * Math.PI / 2 },
    ];
    const from = index % route.length;
    const next = (from + 1) % route.length;
    const initialProgress = index === 0 ? .37 : 0;
    group.position.set(
      THREE.MathUtils.lerp(route[from].x, route[next].x, initialProgress), -.033,
      THREE.MathUtils.lerp(route[from].z, route[next].z, initialProgress)
    );
    group.rotation.y = Math.atan2(route[next].x - route[from].x, route[next].z - route[from].z);
    const visitor = { group, legs, arms, route, next, pause: index * .65, phase: index, speed: .85 + .08 * index,
      armPose: design?.armPose };
    visitors.push(visitor);
    return visitor;
  }

  function animateVisitors(dt, crowd, wander = false) {
    for (const visitor of crowd) {
      const { group, legs, arms, route, speed } = visitor;
      const point = route[visitor.next];
      const dx = point.x - group.position.x, dz = point.z - group.position.z;
      const walking = visitor.pause <= 0;
      const angle = walking ? Math.atan2(dx, dz) : visitor.face ?? group.rotation.y;
      const turn = angle - group.rotation.y;
      group.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 7);
      if (walking) {
        const distance = Math.hypot(dx, dz);
        const step = speed * (visitor.pace ?? 1) * dt;
        if (distance <= step) {
          group.position.x = point.x;
          group.position.z = point.z;
          visitor.pause = point.pause ?? 0;
          visitor.face = point.face;
          const reached = visitor.next;
          if (wander) {
            const direction = visitor.direction ?? 1;
            visitor.direction = visitor.followTarget
              ? visitor.followTarget.direction ?? direction
              : Math.random() < .25 ? -direction : direction;
            visitor.pause = point.view
              ? Math.max(5, visitor.pause)
              : visitor.pause * (.40 + Math.random() * .75);
            visitor.pace = visitor.followTarget
              ? visitor.followTarget.pace ?? 1
              : .85 + Math.random() * .35;
            visitor.next = (reached + visitor.direction + route.length) % route.length;
          } else {
            visitor.next = (reached + 1) % route.length;
          }
          visitor.onWaypoint?.(reached);
        } else {
          group.position.x += dx * step / distance;
          group.position.z += dz * step / distance;
        }
        visitor.phase += step * 10;
      } else {
        visitor.pause -= dt;
      }
      const swing = walking ? Math.sin(visitor.phase) * .30 * (visitor.gait ?? 1) : 0;
      group.position.y = (visitor.elevation?.(group.position.x, group.position.z) ?? 0)
        -.03 + (walking && !reduceMotion.matches ? Math.abs(Math.sin(visitor.phase)) * .021 : 0);
      for (let i = 0; i < 2; i++) {
        legs[i].rotation.x = THREE.MathUtils.lerp(legs[i].rotation.x, i ? swing : -swing, dt * 15);
        arms[i].rotation.x = visitor.armPose?.[i] ?? -legs[i].rotation.x * .63;
      }
    }
  }
  function furnishRoom(room, look) {
    box(width + .25, .16, depth + .35, 0, -.09, -depth / 2, 0xada18f);
    box(width + .25, .16, depth + .35, 0, height + .04, -depth / 2, 0xe7d9c0);
    for (const side of [-1, 1]) {
      box(.22, height, depth, side * width / 2, height/2, -depth / 2, look.wall);
      box(.115, .91, depth, side * (width / 2 - .105), .455, -depth / 2, accent);
      box(.12, .045, depth, side * (width / 2 - .11), .93, -depth / 2, brass);
      box(.16, .13, depth, side * (width / 2 - .12), .065, -depth / 2, walnut);
      box(.26, .24, depth, side * (width / 2 - .15), height - .13, -depth / 2, walnut);
      box(.065, .038, depth, side * (width / 2 - .31), height - .245, -depth / 2, brass);
      box(.065, .007, depth - .48, side * 4.33, -.005, -depth / 2, 0x6e5740);
      if (room.id !== "photography" && !(room.id === "artworks" && side > 0)) {
        planter(side * (width / 2 - 1.1), -1.17);
      }
      if (room.id !== "photography" && room.id !== "rs-maps") planter(side * (width / 2 - 1.1), -depth + 1.02);
    }
    paving(roomGroup, "marble", width - .45, depth - .12, 0, -.002, -depth / 2, 2.18);
    for (const side of [-1, 1]) {
      const wallBase = box(.014, .33, depth - 1.18, side * (width / 2 - .17), .72, -depth / 2, shell);
      dress(wallBase, "weave", 1, Math.max(2, Math.round(depth / 3)));
    }
    for (let z = -2.5; z > -depth + .8; z -= 4.15) {
      box(6.7, .17, 2.05, 0, height - .08, z, walnut);
      box(6.55, .185, 1.89, 0, height - .08, z, brass);
      box(6.38, .18, 1.72, 0, height - .096, z, look.beam, roomGroup, false);
      for (const side of [-1, 1]) {
        box(.12, height - .31, .20, side * (width / 2 - .13), (height - .31) / 2, z + 1.15, cream);
        box(.17, .08, .24, side * (width / 2 - .15), 3.99, z + 1.15, brass);
      }
    }
    if (!room.items.length) {
      const sign = label("Exhibition in preparation", 3.0, .42, roomGroup, 43);
      sign.position.set(-width / 2 + .135, 2.08, -depth / 2);
      sign.rotation.y = Math.PI / 2;
    }
  }

  function wingPoint(wing, x, y, z) {
    return new THREE.Vector3(wing.side * (hallX - z), wing.floor * upperY + y, wing.z + wing.side * x);
  }

  function wingAt(floor, x, z) {
    return wings.find((wing) => wing.floor === floor && x * wing.side > hallX - .35 &&
      Math.abs(z - wing.z) <= (x * wing.side < hallX + .34 ? 1.34 : width / 2 - .34) &&
      x * wing.side < hallX + wing.depth - .32);
  }

  const lobbyFixtures = [];
  const upperFixtures = [];
  let galleryFixtures;
  let galleryLighting;

  function markFixture(list, x, z, w, d) {
    list.push({ x, z, halfW: w / 2 + .48, halfD: d / 2 + .48 });
  }

  function touchesFixture(list, x, z) {
    return list.some(f => Math.abs(x - f.x) < f.halfW && Math.abs(z - f.z) < f.halfD);
  }

  function floorMat(w, d, x, z, color) {
    const rug = addMesh(new THREE.PlaneGeometry(w, d), color, roomGroup, true);
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(x, .012, z);
    dress(rug, "weave", Math.round(w), Math.round(d));
    for (const side of [-1, 1]) {
      box(.045, .008, d, x + side * (w / 2 - .09), .018, z, color);
    }
  }

  function galleryBench(x, z, span, rotation = 0) {
    const seat = new THREE.Group();
    seat.position.set(x, .014, z);
    seat.rotation.y = rotation;
    roomGroup.add(seat);
    dress(box(span, .105, .68, 0, .49, 0, carvedWood, seat), "timber", 3, 1);
    dress(box(span - .15, .048, .52, 0, .557, 0, shell, seat), "weave", 3, 1);
    for (const side of [-1, 1]) {
      box(.15, .46, .56, side * (span / 2 - .15), .24, 0, walnut, seat);
    }
    const along = Math.abs(rotation) > .5;
    markFixture(galleryFixtures, x, z, along ? .68 : span, along ? span : .68);
    registerSeat(seat, targets, span, .72, "Sit on bench");
  }

  function registerSeat(seat, collection, width, depth, title) {
    const target = new THREE.Mesh(new THREE.BoxGeometry(width, .9, depth),
      new THREE.MeshBasicMaterial({ visible: false }));
    target.position.y = .55;
    target.userData.interaction = { title, landmark: true, activate: () => {
      if (jumpTime !== null) return;
      const exit = new THREE.Vector3();
      for (const [across, forward] of [[0,.85],[0,1.15],[0,1.55],[0,1.95],[0,-.85],[0,-1.15],
        [width / 2 + .4,0],[-width / 2 - .4,0]]) {
        seat.localToWorld(exit.set(across, 0, forward));
        const destination = safePlace(exit.x, exit.z);
        if (!destination) continue;
        standFromBench = exit.setY(destination.y + 1.67);
        break;
      }
      if (exit !== standFromBench) return;
      releaseMovement();
      const direction = seat.getWorldDirection(new THREE.Vector3());
      camera.position.copy(seat.localToWorld(new THREE.Vector3(0, 1.16, .08)));
      yaw = Math.atan2(-direction.x, -direction.z);
      pitch = .02;
    } };
    seat.add(target);
    collection.push(target);
  }

  function pictureWash(mount, w, h, color, front = false) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const pen = c.getContext("2d");
    const paint = pen.createRadialGradient(64, 39, 2, 64, 55, 65);
    paint.addColorStop(0, "#fff9");
    paint.addColorStop(.48, "#fff5");
    paint.addColorStop(1, "#fff0");
    pen.fillStyle = paint;
    pen.fillRect(0, 0, 128, 128);
    const panel = addMesh(new THREE.PlaneGeometry(w, h), color, mount);
    panel.material.map = new THREE.CanvasTexture(c);
    panel.material.transparent = true;
    panel.material.depthWrite = false;
    panel.material.opacity = .48;
    panel.position.set(0, front ? 0 : .14, front ? .075 : -.105);
  }

  function displayTable(x, z, w, d, tableTop, style) {
    const table = new THREE.Group();
    table.position.set(x, 0, z);
    roomGroup.add(table);
    dress(box(w, .106, d, 0, tableTop - .053, 0, carvedWood, table), "timber", Math.round(w), 1);
    const slab = style === "cabinet";
    if (slab) {
      dress(box(w - .20, tableTop - .19, d - .14, 0, (tableTop - .055) / 2, 0, carvedWood, table), "timber", Math.round(w), 1);
      for (const y of [.26, .47, .68]) {
        const faces = box(w - .27, .155, .065, 0, y, d / 2 - .048, carvedWood, table);
        dress(faces, "timber", Math.round(w), 1);
        for (const side of [-1, 1]) box(.15, .038, .066, side * w * .23, y, d / 2, brass, table);
      }
    } else {
      for (const side of [-1, 1]) {
        box(.135, tableTop - .1, d - .20, side * (w / 2 - .18), (tableTop - .1) / 2, 0, walnut, table);
      }
      box(w - .36, .064, d - .23, 0, .24, 0, walnut, table);
    }
    markFixture(galleryFixtures, x, z, w, d);
    return table;
  }

  function horizontalExhibit(item, x, z, y, w, d, angle, url = item.previewUrl ?? item.url) {
    const stand = new THREE.Group();
    stand.position.set(x, y, z);
    stand.rotation.x = angle;
    roomGroup.add(stand);
    const aspect = url === item.spreadUrl ? 1380 / 900 : item.aspect;
    const imageW = Math.min(w, d * aspect);
    const imageD = Math.min(d, w / aspect);
    const screen = Number.isInteger(item.tabletop);
    const panel = box((screen ? w : imageW) + .16, .076, (screen ? d : imageD) + .13,
      0, -.035, 0, screen ? 0x182621 : walnut, stand);
    panel.userData.interaction = {title:item.title, activate:() => openArtwork(item)};
    targets.push(panel);
    const art = addMesh(new THREE.PlaneGeometry(imageW, imageD), 0xf1e5cf, stand);
    art.rotation.x = -Math.PI / 2;
    art.position.y = .008;
    queueExhibitTexture(art, url);
  }

  function brassReadingLamp(x, z, y) {
    cylinder(.145, .168, .04, brass).position.set(x, y + .022, z);
    cylinder(.018, .023, .39, brass).position.set(x, y + .21, z);
    const shade = cylinder(.11, .232, .186, 0xa88245);
    shade.position.set(x, y + .438, z);
    cylinder(.179, .174, .021, 0xffe2a2, roomGroup).position.set(x, y + .352, z);
    glow(roomGroup, 0xffd375, x, y + .340, z, .65, .26);
  }

  function woodBookshelf(x, z, rotation = -Math.PI / 2, tall = false, issues = []) {
    const shelf = new THREE.Group();
    shelf.position.set(x, 0, z);
    shelf.rotation.y = rotation;
    roomGroup.add(shelf);
    const top = tall ? 2.55 : 1.08;
    dress(box(2.78, .06, .62, 0, top, 0, carvedWood, shelf), "timber", 3, 1);
    dress(box(2.74, top - .2, .065, 0, (top + .04) / 2, -.275, carvedWood, shelf),
      "timber", 3, tall ? 3 : 1);
    const levels = tall ? [.13, .55, 1.08, 1.57, 2.06] : [.13, .55];
    for (const y of levels) box(2.73, .056, .56, 0, y, 0, carvedWood, shelf);
    for (const x of [-1.34, 1.34]) box(.086, top - .05, .59, x, (top + .04) / 2, 0, walnut, shelf);
    for (const y of tall ? [.13, .55, 1.57, 2.06] : [.13]) {
      for (let i = 0; i < 12; i++) {
        const h = .22 + (i % 4) * .025;
        const book = box(.068 + (i % 3) * .014, h, .29, -1.17 + i * .15, y + .03 + h / 2, .11,
          [0x86564d, 0x7a8061, 0x55475e, 0xb1906d, 0xbca381][(i + Math.round(y * 10)) % 5], shelf);
        book.rotation.z = i % 4 === 0 ? -.065 : 0;
      }
    }
    for (const [index, issue] of issues.entries()) {
      const bookX = (index - (issues.length - 1) / 2) * .36;
      const bookHeight = .32;
      const bookWidth = bookHeight * (issue.aspect > 1 ? issue.aspect / 2 : issue.aspect);
      box(bookWidth, bookHeight, .06, bookX, 1.27, .18, walnut, shelf);
      const cover = addMesh(new THREE.PlaneGeometry(bookWidth, bookHeight), 0xe0ccaa, shelf);
      cover.position.set(bookX, 1.27, .213);
      if (issue.aspect > 1) {
        const uv = cover.geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setX(i, .5 + uv.getX(i) / 2);
      }
      queueExhibitTexture(cover, new URL(`./artworks/03%20Newsletter/issues/${issue.id}/01.webp`, import.meta.url).href);
      cover.userData.interaction = { title: `Read ${issue.title}`, activate: () => openNewsletter(issue.id) };
      targets.push(cover);
    }
    markFixture(galleryFixtures, x, z, .65, 2.78);
  }

  function chessDisplay(x, z, y) {
    const board = new THREE.Group();
    board.position.set(x, y, z);
    roomGroup.add(board);
    const square = .102;
    const cream = 0xe6cf9f, dark = 0x3e3029;
    box(.91, .048, .91, 0, .024, 0, walnut, board);
    for (let row = 0; row < 8; row++) {
      for (let file = 0; file < 8; file++) {
        const px = (file - 3.5) * square, pz = (row - 3.5) * square;
        box(square, .009, square, px, .052, pz, (file + row) % 2 ? dark : cream, board);
        if (row > 1 && row < 6) continue;
        const pawn = row === 1 || row === 6;
        const color = row < 2 ? dark : cream;
        const height = pawn ? .072 : [.086, .095, .102, .126, .118, .102, .095, .086][file];
        cylinder(.027, .033, .017, color, board).position.set(px, .065, pz);
        cylinder(.013, .023, height - .026, color, board).position.set(px, .06 + height / 2, pz);
        if (!pawn && (file === 0 || file === 7)) {
          box(.037, .024, .037, px, .057 + height, pz, color, board);
        } else {
          const crown = addMesh(new THREE.SphereGeometry(pawn ? .016 : .020, 8, 6), color, board, true);
          crown.position.set(px, .057 + height, pz);
        }
      }
    }
  }

  function sungkaDisplay(x, z) {
    const display = new THREE.Group();
    display.position.set(x, 1.12, z);
    display.rotation.y = Math.PI / 2;
    roomGroup.add(display);
    dress(box(1.85, .075, .50, 0, .0375, 0, carvedWood, display), "timber", 2, 1);
    for (const side of [-1, 1]) {
      cylinder(.16, .16, .009, 0x422719, display).position.set(side * .74, .079, 0);
      for (let i = 0; i < 7; i++) {
        const cupX = (i - 3) * .166;
        cylinder(.067, .067, .009, 0x422719, display).position.set(cupX, .079, side * .125);
        for (const seed of [-1, 1]) {
          const shellPiece = addMesh(new THREE.SphereGeometry(.025, 6, 4), shell, display, true);
          shellPiece.position.set(cupX + seed * .025, .096, side * .125);
          shellPiece.scale.y = .53;
        }
      }
    }
    const sign = label("Sungka", .62, .18, display, 36);
    sign.position.set(0, .18, -.19);
    const target = new THREE.Mesh(new THREE.BoxGeometry(1.85, .30, .50),
      new THREE.MeshBasicMaterial({ visible: false }));
    target.userData.interaction = { title: "About sungka", activate: () => takePlace(
      "Sungka",
      "Sungka is a Filipino game played by two people. Players take turns moving shells around the small cups and collecting them in the larger cups at either end."
    ) };
    display.add(target);
    targets.push(target);
  }

  function posterBoard(item, x, z, scale = 1) {
    const easel = new THREE.Group();
    easel.position.set(x, 0, z);
    easel.rotation.y = x > 0 ? -.23 : .23;
    roomGroup.add(easel);
    box(1.78,.087,.91,0,.055,.10,walnut,easel);
    const mount = new THREE.Group();
    mount.position.set(0,1.59,-.06);
    mount.rotation.x = -.15;
    easel.add(mount);
    dress(box(1.72,2.04,.082,0,-.02,-.115,carvedWood,mount),"timber",2,2);
    frameExhibit(item,mount,1.50,1.59,0xc39b71,.21);
    for(const side of [-1,1]) box(.09,1.82,.13,side*.71,.94,-.19,walnut,easel).rotation.x=.12;
    markFixture(galleryFixtures,x,z,1.99,1.14);
  }

  function placeReadingBooks(issues, centerX, centerZ, y) {
    const bookWidth = .45, bookDepth = .63;
    for (const [index, issue] of issues.entries()) {
      const column = index % 6;
      const row = Math.floor(index / 6);
      const x = centerX + (column - 2.5) * .52;
      const z = centerZ + (row - .5) * .70;
      const bind = 0x2b4035;
      box(bookWidth + .03, .028, bookDepth + .035, x, y + .016, z, bind);
      box(bookWidth - .012, .081, bookDepth - .018, x, y + .067, z, 0xe0ccaa);
      box(bookWidth + .03, .024, bookDepth + .035, x, y + .12, z, bind);
      box(.025, .115, bookDepth + .025, x - bookWidth / 2, y + .065, z, bind);
      const cover = addMesh(new THREE.PlaneGeometry(bookWidth, bookDepth), 0xe0ccaa);
      cover.position.set(x, y + .134, z);
      cover.rotation.x = -Math.PI / 2;
      if (issue.aspect > 1) {
        const uv = cover.geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setX(i, .5 + uv.getX(i) / 2);
      }
      queueExhibitTexture(cover, new URL(`./artworks/03%20Newsletter/issues/${issue.id}/01.webp`, import.meta.url).href);
      cover.userData.interaction = { title: `Pick up ${issue.title}`, activate: () => openNewsletter(issue.id) };
      targets.push(cover);
    }
  }

  function makeGalleryFurniture(wing, room, look) {
    // Helpers keep fixtures, interactions, and texture loading in the shared engine.
    function furnitureText(text, w, h, x, y, z, rotationY = 0, fontSize = 34) {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = Math.max(512, Math.round(canvas.width * h / w));
      const pen = canvas.getContext("2d");
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.fillStyle = "#f4e8d1";
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      let size = fontSize;
      let lines = [];
      do {
        pen.font = `bold ${size}px Georgia`;
        lines = [];
        let line = "";
        for (const word of text.split(/\s+/)) {
          const candidate = line ? `${line} ${word}` : word;
          if (line && pen.measureText(candidate).width > canvas.width - 36) {
            lines.push(line);
            line = word;
          } else line = candidate;
        }
        if (line) lines.push(line);
        size -= 2;
      } while (lines.length * size * 1.18 > canvas.height - 30 && size > 14);
      pen.font = `bold ${size}px Georgia`;
      const lineHeight = size * 1.18;
      const startY = (canvas.height - lines.length * lineHeight) / 2 + lineHeight / 2;
      lines.forEach((line, index) => pen.fillText(line, canvas.width / 2, startY + index * lineHeight));
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const sign = addMesh(new THREE.PlaneGeometry(w, h), 0xffffff, roomGroup);
      sign.material.map = texture;
      sign.material.transparent = true;
      sign.material.depthWrite = false;
      sign.position.set(x, y, z);
      sign.rotation.y = rotationY;
      return sign;
    }

    function furnitureShape(points, x, y, z, color) {
      const shape = new THREE.Shape();
      points.forEach(([px, py], index) => {
        if (index === 0) shape.moveTo(px, py); else shape.lineTo(px, py);
      });
      shape.closePath();
      const mesh = addMesh(new THREE.ShapeGeometry(shape), color, roomGroup, true);
      mesh.position.set(x, y, z);
      mesh.rotation.x = -Math.PI / 2;
      return mesh;
    }

    const furnitureSphere = (radius, x, y, z, color) => {
      const mesh = addMesh(new THREE.SphereGeometry(radius, 16, 12), color, roomGroup, true);
      mesh.position.set(x, y, z);
      return mesh;
    };
    const furnitureCone = (radius, h, x, y, z, color, segments = 8) => {
      const mesh = addMesh(new THREE.ConeGeometry(radius, h, segments), color, roomGroup, true);
      mesh.position.set(x, y, z);
      return mesh;
    };
    const readingLight = (color, x, y, z, intensity = 1, distance = 3) => {
      const light = new THREE.PointLight(color, intensity, distance, 2);
      light.position.set(x, y, z);
      roomGroup.add(light);
      return light;
    };
    const newsletterDisplay = (issue, x, z, index) => {
      const sculpture = createNewsletterDisplay({ THREE, parent: roomGroup, issue, x, z, index,
        queueTexture: queueExhibitTexture, loadTexture: getExhibitTexture,
        registerTarget: object => targets.push(object), registerAnimation: update => galleryAnimations.push(update),
        reduceMotion: () => reduceMotion.matches, touch, onOpen: openNewsletter });
      newsletterHints.push({ object: sculpture, hint: touch
        ? "Tap a page to turn it · Tap the frame to open the reader"
        : "Click a page to turn it · E opens the reader" });
      newsletterPlaque({ title: issue.title, author: issue.author, newsletterId: issue.id }, sculpture, 2.55, .96);
      markFixture(galleryFixtures, x, z, 3.25, 2.75);
      return sculpture;
    };
    const newsletterRack = (issues, x, z) => {
      const rack = createNewsletterRack({ THREE, parent: roomGroup, issues, x, z,
        queueTexture: queueExhibitTexture, registerTarget: object => {
          targets.push(object);
          newsletterHints.push({ object, hint: touch ? "Tap a book cover to read" : "Click a book cover or aim and press E to read" });
          object.userData.interaction.prompt = touch ? `Tap · ${object.userData.interaction.title}`
            : `Click or E · ${object.userData.interaction.title}`;
        }, onOpen: openNewsletter });
      markFixture(galleryFixtures, x, z - .90, 10.8, 2.6);
      return rack;
    };
    room.furnish({
      room, look, hero: room.items[0], depth, width, walnut, THREE, roomGroup, document,
      floorMat, galleryBench, displayTable, box, woodBookshelf,
      brassReadingLamp, horizontalExhibit, posterBoard, placeReadingBooks, cylinder, torus, label, sungkaDisplay, chessDisplay,
      // Existing rooms use (radius, color, parent); Hann's furniture uses coordinates.
      sphere: (...args) => args.length >= 5 ? furnitureSphere(...args) : sphere(...args),
      cone: furnitureCone, furnitureText, furnitureShape, readingLight, newsletterDisplay, newsletterRack,
      weatherStationShelf: (x, z) => makeWeatherStationShelf(x, z, look),
      sunshineRecorder: (x, z) => makeSunshineRecorder(x, z),
      satellitePedestal: (x, z) => makeSatellitePedestal(x, z),
      markFixture: (...args) => markFixture(galleryFixtures, ...args),
    });
  }

  function makeWeatherStationShelf(x, z, look) {
    const shelf = new THREE.Group();
    shelf.position.set(x, .22, z);
    shelf.scale.setScalar(1.10);
    roomGroup.add(shelf);
    markFixture(galleryFixtures, x, z, 2.12, .88);

    box(1.48, 2.12, .10, 0, 1.37, .36, look.panel, shelf);
    for (const y of [.67, 1.34, 2.01]) {
      box(1.58, .075, .66, 0, y, 0, walnut, shelf);
      box(1.58, .09, .055, 0, y + .02, -.31, look.trim, shelf);
    }
    const shelfLabel = (text, px, py, w = .52) => {
      const plaque = label(text, w, .085, shelf, 30);
      plaque.position.set(px, py, -.338);
      plaque.rotation.y = Math.PI;
    };

    const tube = cylinder(.035, .035, .48, 0xe5e8df, shelf);
    tube.position.set(-.43, .98, -.12);
    const mercury = cylinder(.012, .012, .29, 0xb8524b, shelf);
    mercury.position.set(-.47, .89, -.12);
    const bulb = cylinder(.05, .05, .075, 0xb8524b, shelf);
    bulb.position.set(-.43, .75, -.12);
    shelfLabel("THERMOMETER", -.43, .69);

    const thermographBase = box(.38, .075, .30, .22, .74, -.10, 0x6b5944, shelf);
    thermographBase.material.emissive.set(0x17120d);
    const drum = cylinder(.125, .125, .24, 0xe5e8df, shelf);
    drum.position.set(.22, .96, -.12);
    drum.rotation.x = Math.PI / 2;
    const chartFace = addMesh(new THREE.TorusGeometry(.09, .006, 6, 24), 0xb8524b, shelf, true);
    chartFace.position.set(.22, .96, -.245);
    const stylus = box(.18, .018, .018, .30, .88, -.27, 0xb89856, shelf);
    stylus.rotation.z = -.18;
    const stylusTip = cylinder(.018, .018, .045, 0x273341, shelf);
    stylusTip.position.set(.38, .87, -.27);
    shelfLabel("THERMOGRAPH", .28, .69);

    const dial = cylinder(.22, .22, .055, 0xc6a968, shelf);
    dial.position.set(.28, 1.68, .28);
    dial.rotation.x = -Math.PI / 2;
    shelfLabel("BAROMETER", .31, 1.36);
    const dialCenter = cylinder(.035, .035, .062, 0x273341, shelf);
    dialCenter.position.set(.28, 1.68, .245);
    dialCenter.rotation.x = -Math.PI / 2;
    box(.15, .014, .018, .28, 1.72, .22, 0x273341, shelf);

    const vaneMast = cylinder(.022, .022, .30, 0xb89856, shelf);
    vaneMast.position.set(-.20, 1.54, -.12);
    const vaneArrow = box(.40, .035, .055, -.20, 1.72, -.12, 0xb89856, shelf);
    vaneArrow.rotation.y = -.18;
    box(.12, .15, .045, -.37, 1.73, -.12, look.trim, shelf);
    shelfLabel("WIND VANE", -.31, 1.36);

    const anemometerMast = cylinder(.023, .023, .43, 0xb89856, shelf);
    anemometerMast.position.set(-.19, 2.27, -.12);
    for (let i = 0; i < 3; i++) {
      const angle = i * Math.PI * 2 / 3;
      const arm = box(.20, .025, .025, -.19, 2.50, -.08, 0xb89856, shelf);
      arm.rotation.y = angle;
      const cup = cylinder(.065, .045, .075, 0xe5e8df, shelf);
      cup.position.set(-.19 + Math.cos(angle) * .16, 2.50, -.08 + Math.sin(angle) * .16);
    }
    shelfLabel("ANEMOMETER", -.18, 2.03);
  }

  function makeBookPedestal(x, z) {
    markFixture(galleryFixtures, x, z, 1.12, .92);
    const book = (w, d, y, cover) => {
      box(w, .13, d, x, y, z, cover);
      box(w - .08, .055, d - .08, x, y + .012, z, 0xe7dcc2);
      box(w, .018, d, x, y + .068, z, cover);
    };
    book(1.02, .68, .075, 0x7b4039);
    book(.90, .62, .235, 0x52614e);
    book(.98, .65, .395, 0x4a5368);
    book(.82, .58, .555, 0x8d6845);
    book(.94, .62, .715, 0x43526a);
    book(.78, .54, .875, 0x7b4039);
  }

  function makeSunshineRecorder(x, z) {
    makeBookPedestal(x, z);

    cylinder(.035, .05, .22, 0xb89856).position.set(x, 1.04, z);
    const cradle = addMesh(new THREE.TorusGeometry(.23, .018, 8, 28), 0xb89856, roomGroup, true);
    cradle.position.set(x, 1.33, z);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(.18, 18, 14),
      new THREE.MeshPhysicalMaterial({ color: 0xc9e8f1, emissive: 0x8dc8e8, emissiveIntensity: .48,
        transparent: true, opacity: .68, roughness: .08, metalness: 0 }));
    orb.position.set(x, 1.34, z);
    roomGroup.add(orb);
    const recorderGlow = new THREE.PointLight(0xc9e8ff, .32, 2.2, 2);
    recorderGlow.position.set(x, 1.34, z);
    roomGroup.add(recorderGlow);

    const cardHolder = box(.34, .035, .22, x, 1.08, z - .26, 0xc6a968);
    cardHolder.rotation.x = -.12;
  }

  function makeSatellitePedestal(x, z) {
    makeBookPedestal(x, z);
    const satellite = new THREE.Group();
    satellite.position.set(x, 1.18, z);
    roomGroup.add(satellite);
    const satelliteBody = box(.46, .32, .42, 0, 0, 0, 0xc6a968, satellite);
    satelliteBody.rotation.y = -.16;
    satelliteBody.material.emissive.set(0x765c2e);
    satelliteBody.material.emissiveIntensity = .22;
    const satelliteGlow = new THREE.PointLight(0xb9dfff, .34, 2.8, 2);
    satellite.add(satelliteGlow);
    for (const side of [-1, 1]) {
      box(.26, .06, .12, side * .34, 0, 0, 0xb89856, satellite);
      const solarPanel = box(.72, .38, .09, side * .70, 0, 0, 0x315f86, satellite);
      solarPanel.material.emissive.set(0x397ca8);
      solarPanel.material.emissiveIntensity = .18;
      for (let line = -1; line <= 1; line++) {
        box(.72, .014, .014, side * .70, line * .095, 0, 0x91b4c6, satellite);
      }
    }
    const antenna = cylinder(.02, .02, .36, 0xe5e8df, satellite);
    antenna.position.set(.25, .22, 0);
    antenna.rotation.z = -.72;
    const anchor = satellite.getWorldPosition(new THREE.Vector3());
    galleryAnimations.push((time) => {
      if (!inView(anchor.x, anchor.y, anchor.z, 2)) return;
      satellite.position.set(x + Math.cos(time * .7) * .10,
        1.18 + Math.sin(time * 1.25) * .045, z + Math.sin(time * .7) * .08);
      satellite.rotation.y = Math.sin(time * .55) * .28;
      satellite.rotation.z = Math.sin(time * .8) * .08;
    });
  }

  function displayMount(x, y, z, rotation) {
    const mount = new THREE.Group();
    mount.position.set(x, y, z);
    mount.rotation.y = rotation;
    roomGroup.add(mount);
    return mount;
  }

  function addWingViewpoint(wing, item, localX, localZ, face) {
    const point = wingPoint(wing, localX, 0, localZ);
    wing.viewPoints.push({ x: point.x, z: point.z, face, view: true, title: item.title, zone: "view", pause: 7 });
  }

  function wallExhibit(wing, item, side, z, layout, index, look) {
    const photo = layout === "photo";
    const salon = layout === "salon";
    const plots = layout === "plots";
    const w = photo ? 2.84 : salon ? [2.65, 2.02, 2.41][index % 3] : plots ? 2.62 : 2.55;
    const h = photo ? 2.11 : salon ? 2.10 : plots ? 1.90 : 1.86;
    const y = salon ? (index % 2 ? 2.08 : 3.28) : 2.18;
    const mount = displayMount(side * (width / 2 - (photo ? .43 : .30)), y, z, -side * Math.PI / 2);
    const bayW = photo ? 3.20 : plots ? 2.88 : 2.95;
    const bayH = photo ? 2.92 : 2.82;
    box(bayW, bayH, .073, 0, .083, -.171, look.panel, mount);
    if (photo) {
      for (const edge of [-1, 1]) {
        box(.11, bayH, .31, edge * (bayW / 2 - .055), .083, -.030, 0x415c70, mount);
      }
      box(bayW, .13, .34, 0, bayH / 2 + .06, -.025, 0x415c70, mount);
      box(.064, .061, .42, 0, bayH / 2, .10, look.trim, mount);
      const spot = cylinder(.062, .089, .18, 0xe1ecf6, mount);
      spot.position.set(0, bayH / 2 - .035, .286);
      spot.rotation.x = -.53;
      const lens = addMesh(new THREE.CircleGeometry(.075, 12), 0xf6faff, mount);
      lens.rotation.x = Math.PI / 2 - .53;
      lens.position.set(0, bayH / 2 - .118, .326);
      pictureWash(mount, bayW - .09, bayH - .15, look.beam);
    } else {
      box(plots ? .78 : .47, .055, .13, 0, 1.28, .018, look.beam, mount, false);
      if (!plots) pictureWash(mount, bayW - .13, bayH - .16, look.beam);
    }
    frameExhibit(item, mount, w, h, salon ? 0x68462d : look.trim, .23, undefined, salon);
    addWingViewpoint(wing, item, side * (width / 2 - 1.25), z, wing.side * side > 0 ? 0 : Math.PI);
  }

  function artworkWallLamp(side, z, y, pointsUp) {
    const mount = displayMount(side * (width / 2 - .18), y, z, -side * Math.PI / 2);
    box(.25, .37, .055, 0, 0, -.10, 0x493327, mount);
    box(.055, .18, .10, 0, -.035, -.005, 0xb28b54, mount);
    const shade = addMesh(new THREE.ConeGeometry(.16, .20, 10), 0xe6d6b6, mount, true);
    shade.position.set(0, pointsUp ? -.085 : .085, .12);
    if (pointsUp) shade.rotation.z = Math.PI;
    const bulb = addMesh(new THREE.SphereGeometry(.065, 10, 8), 0xffdf9c, mount, true);
    bulb.position.set(0, pointsUp ? -.035 : .035, .16);
    const artworkLight = new THREE.PointLight(0xffd28a, 1.25, 3.0, 2);
    artworkLight.position.set(0, pointsUp ? -.035 : .035, .18);
    mount.add(artworkLight);
  }

  function freestandingPhotoPanel(frontItems, backItems, z, look) {
    const panel = new THREE.Group();
    panel.position.set(0, 0, z);
    roomGroup.add(panel);

    box(3.45, 3.42, .09, 0, 1.94, 0, look.wall, panel);
    for (const x of [-1.70, 1.70]) box(.055, 3.42, .11, x, 1.94, 0, look.trim, panel);
    for (const x of [-1.48, 1.48]) {
      box(.075, .48, .11, x, .24, 0, look.trim, panel);
      box(.32, .085, .78, x, .045, 0, walnut, panel);
    }
    markFixture(galleryFixtures, 0, z, 3.55, .84);

    for (const [faceItems, side] of [[frontItems, 1], [backItems, -1]]) {
      faceItems.forEach((item, slot) => {
        const stacked = faceItems.length > 1;
        const artworkY = stacked ? (slot ? 1.35 : 3.0) : 2.04;
        const artworkHeight = stacked ? .58 : 1.60;
        const mount = new THREE.Group();
        mount.position.set(0, artworkY, side * .081);
        mount.rotation.y = side < 0 ? Math.PI : 0;
        panel.add(mount);
        frameExhibit(item, mount, 2.50, artworkHeight, look.trim, stacked ? .06 : .19);
        pictureWash(mount, 2.50, artworkHeight, look.beam, true);

      });
    }
  }

  function editorialDetails(hero, z, look) {
    const group = displayMount(0, 1.29, z + .305, 0);
    const names = ["Upper detail", "Center detail", "Lower detail"];
    for (let i = 0; i < names.length; i++) {
      const detail = new THREE.Group();
      detail.position.x = (i - 1) * 1.47;
      group.add(detail);
      frameExhibit(hero, detail, 1.26, .49, look.trim, .0, {
        w: 1.26, h: .49, label: names[i], crop: [.09, .16 + (2-i) * .25, .82, .166],
      });
    }
  }

  function photographyEntrancePlaque(room) {
    const description = document.createElement("canvas");
    description.width = 900;
    description.height = 600;
    const pen = description.getContext("2d");
    pen.fillStyle = "#212722";
    pen.fillRect(0, 0, description.width, description.height);
    pen.strokeStyle = "#b89856";
    pen.lineWidth = 5;
    pen.strokeRect(10, 10, description.width - 20, description.height - 20);
    pen.textBaseline = "top";
    pen.fillStyle = "#f5e7c8";
    pen.font = "bold 42px Georgia";
    pen.fillText(room.descriptionTitle ?? room.name, 38, 30);
    pen.fillStyle = "#e5dece";
    pen.font = "22px system-ui";
    let top = 104;
    for (const paragraph of room.description.split(/\n\s*\n/)) {
      let line = "";
      for (const word of paragraph.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word;
        if (line && pen.measureText(candidate).width > 820) {
          pen.fillText(line, 38, top);
          top += 32;
          line = word;
        } else {
          line = candidate;
        }
      }
      if (line) pen.fillText(line, 38, top);
      top += 44;
    }
    const sign = addMesh(new THREE.PlaneGeometry(2.0, 1.34), 0xffffff, roomGroup);
    const descriptionTexture = new THREE.CanvasTexture(description);
    descriptionTexture.colorSpace = THREE.SRGBColorSpace;
    sign.material.map = descriptionTexture;
    sign.material.color.set(0xffffff);
    sign.material.needsUpdate = true;
    sign.position.set(-3.9, 1.67, -.16);
    sign.rotation.y = Math.PI;

    const instrumentHeader = label("Meteorological Instruments", 1.74, .28, roomGroup, 32);
    instrumentHeader.position.set(3.9, 3.48, -.16);
    instrumentHeader.rotation.y = Math.PI;
  }

  function photographyTelescope(x, z) {
    markFixture(galleryFixtures, x, z, .92, .82);
    const brass = 0xb89856;
    const feet = [
      [-.48, .09, .30], [.48, .09, .30], [0, .09, -.48],
    ];
    const pivot = new THREE.Vector3(x, 1.43, z);
    for (const [dx, y, dz] of feet) {
      const foot = new THREE.Vector3(x + dx, y, z + dz);
      const span = new THREE.Vector3().subVectors(pivot, foot);
      const leg = cylinder(.025, .038, span.length(), 0x44372c);
      leg.position.copy(foot).add(pivot).multiplyScalar(.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), span.normalize());
    }
    cylinder(.12, .14, .20, brass).position.set(x, 1.43, z);

    const scope = new THREE.Group();
    scope.position.set(x, 1.79, z - .18);
    scope.rotation.x = -1.05;
    roomGroup.add(scope);
    const tube = cylinder(.105, .135, .88, 0x33475a, scope);
    tube.position.y = .02;
    const frontRim = cylinder(.16, .16, .07, brass, scope);
    frontRim.position.y = .44;
    const objective = cylinder(.125, .125, .016, 0x9bc8d8, scope);
    objective.position.y = .485;
    const eyepiece = cylinder(.065, .075, .20, brass, scope);
    eyepiece.position.y = -.52;
    const finder = cylinder(.025, .035, .38, brass, scope);
    finder.position.set(.18, .08, 0);
    finder.rotation.z = -.18;
    const finderLens = cylinder(.035, .035, .015, 0x9bc8d8, scope);
    finderLens.position.set(.18, -.12, 0);
    box(.34, .045, .24, x, 1.37, z, 0x44372c);
  }

  function displayGallery(wing, room, look) {
    const items = room.items;
    const requestedPanelItems = items.filter(item => item.display === "panel");
    const panelItems = wing.layout === "photo" ? requestedPanelItems.slice(0, 8) : [];
    const wallItems = items.filter(item => item.display !== "panel")
      .concat(requestedPanelItems.slice(8));
    const hero = wallItems[0];
    const z = -depth;
    const back = displayMount(0, 2.44, z + .28, 0);
    box(width, height, .22, 0, height / 2, z, look.wall, wing.group);
    box(6.96, 4.31, .08, 0, 2.24, z + .16, look.panel);
    for (const side of [-1, 1]) {
      box(.084, 4.18, .057, side * 3.41, 2.24, z + .212, look.trim);
      box(.72, 3.70, .055, side * 4.17, 2.10, z + .152, look.panel);
    }
    const name = label(room.name, 4.54, .402, roomGroup, 54, true);
    name.position.set(0, 4.92, z + .25);
    makeGalleryFurniture(wing, room, look);
    if (room.id === "reading-room") {
      name.position.y = 5.02;
      performanceTV = createPerformanceTV({ THREE, parent: roomGroup, z: z + .40,
        document, dialog: byId("performance-tv"), registerTarget: object => targets.push(object),
        onOpen: releaseMovement, source: room.performanceVideo });
      items.filter(item => item.wall !== "left").forEach((item, index) => {
        const itemZ = -4.4 - index * 4.85;
        const mount = displayMount(width / 2 - .30, 2.65, itemZ, -Math.PI / 2);
        frameExhibit(item, mount, 3.15, 2.30, look.trim);
        addWingViewpoint(wing, item, width / 2 - 1.45, itemZ, 0);
      });
      items.filter(item => item.wall === "left").forEach((item, index) => {
        const itemZ = -3.8 - index * 3.15;
        const mount = displayMount(-width / 2 + .30, 2.92, itemZ, Math.PI / 2);
        frameExhibit(item, mount, 2.65, 1.60, look.trim);
        addWingViewpoint(wing, item, -width / 2 + 1.45, itemZ, 0);
      });
      return;
    }
    if (room.id === "newsletter") {
      name.position.y = 4.98;
      const welcomeSign = label("TEN STORIES, OPEN TO EXPLORE", 7.6, .5, roomGroup, 43);
      welcomeSign.position.set(0, 4.50, z + .29);
      const librarySign = label("The full collection · 24 issues to read & flip", 7.2, .36, roomGroup, 35);
      librarySign.position.set(0, 4.05, z + .29);
      return;
    }
    if (wing.layout === "photo" && room.description) {
      photographyEntrancePlaque(room);
      planter(-2.08, -.48);
      planter(2.45, -.60);
      photographyTelescope(-(width / 2 - 1.1), -1.17);
    }
    if (!hero && !panelItems.length) return;

    if (room.id === "rs-maps") {
      const maps = items.filter(item => item.display === "screen");
      const boardColor = 0x936d4d;
      const backBoardZ = z + .31;
      box(7.62, 3.50, .09, 0, 2.34, backBoardZ, boardColor);
      box(7.78, .08, .14, 0, 4.14, backBoardZ, look.trim);
      box(7.78, .10, .14, 0, .57, backBoardZ, look.trim);
      for (const side of [-1, 1]) box(.10, 3.68, .14, side * 3.84, 2.34, backBoardZ, look.trim);
      const backPinboard = displayMount(0, 2.34, backBoardZ - .005, 0);
      if (maps[0]) pinboardExhibit(maps[0], backPinboard, 5.75, 2.08);
      if (maps[0]) addWingViewpoint(wing, maps[0], 0, -depth + 1.45, wing.side * Math.PI / 2);

      const sideBoardZ = -depth / 2;
      for (const side of [-1, 1]) {
        const sideBoardWidth = side > 0 ? 10.8 : 11.2;
        const sideBoardX = side * (width / 2 - .26);
        box(.09, 3.56, sideBoardWidth, sideBoardX, 2.40, sideBoardZ, boardColor);
        box(.14, .10, sideBoardWidth + .16, sideBoardX, 4.23, sideBoardZ, look.trim);
        box(.14, .10, sideBoardWidth + .16, sideBoardX, .57, sideBoardZ, look.trim);
        for (const end of [-1, 1]) {
          box(.14, 3.76, .10, sideBoardX, 2.40, sideBoardZ + end * (sideBoardWidth / 2 + .03), look.trim);
        }
      }
      const wallPosters = items.filter(item => item.display === "research-poster");
      let posterIndex = 0;
      maps.slice(1).forEach((map, index) => {
        const item = Number.isInteger(map.tabletop) ? wallPosters[posterIndex++] ?? map : map;
        const side = index % 2 ? 1 : -1;
        const lane = Math.floor(index / 2);
        const itemZ = sideBoardZ + (lane - 1) * (side > 0 ? 3.3 : 3.4);
        const mount = displayMount(side * (width / 2 - .26), 2.42, itemZ, -side * Math.PI / 2);
        pinboardExhibit(item, mount, 2.90, 2.15, item === map ? undefined : look.trim);
        addWingViewpoint(wing, item, side * (width / 2 - 1.25), itemZ, wing.side * side > 0 ? 0 : Math.PI);
      });
      return;
    }

    const poster = wing.layout === "poster";
    if (hero) {
      if (wing.layout === "spotlight") back.position.y = 2.82;
      frameExhibit(hero, back, poster ? 6.20 : 5.56, poster ? 2.89 : 2.50, look.trim,
        .23, undefined, room.id === "artworks");
      if (room.id !== "artworks") addWingViewpoint(wing, hero, 0, -depth + 1.45, wing.side * Math.PI / 2);
      box(poster ? 2.60 : 1.77, .055, .13, 0, 1.56, .012, look.beam, back, false);
      pictureWash(back, 6.2, 3.86, look.beam);
      if (wing.layout === "spotlight") editorialDetails(hero, z, look);
    }

    if (wing.layout === "photo" && panelItems.length) {
      const panelFaces = [[[], []], [[], []]];
      panelItems.forEach((item, index) => {
        const face = index % 4;
        panelFaces[Math.floor(face / 2)][face % 2][Math.floor(index / 4)] = item;
      });
      for (let i = 0; i < 2; i++) {
        freestandingPhotoPanel(panelFaces[i][0], panelFaces[i][1], i ? -12.0 : -6.2, look);
      }
    }

    const boardCount = wing.layout === "poster" ? Math.min(3, wallItems.length - 1) : 0;
    for (let i = 0; i < boardCount; i++) {
      const boardX = i % 2 ? -2.10 : 2.10;
      const boardZ = -5.65 - 3.62 * i;
      posterBoard(wallItems[i+1], boardX, boardZ);
      addWingViewpoint(wing, wallItems[i+1], boardX, boardZ + 1.22, wing.side * Math.PI / 2);
    }
    const sideItems = wallItems.slice(1 + boardCount);
    if (room.id === "artworks") {
      // Center each piece in a wall bay between the decorative pilasters.
      const bayCenters = [-3.425, -7.575, -11.725, -15.875];
      for (const side of [-1, 1]) {
        const wallName = side < 0 ? "left" : "right";
        const exhibits = sideItems.filter(item => item.wall === wallName);
        const centers = exhibits.length > bayCenters.length
          ? exhibits.map((_, lane) => THREE.MathUtils.lerp(bayCenters[0], bayCenters.at(-1), lane / (exhibits.length - 1)))
          : bayCenters;
        exhibits.forEach((item, lane) => {
          wallExhibit(wing, item, side, centers[lane], wing.layout, lane, look);
        });
        exhibits.forEach((_, lane) => {
          const pointsUp = lane % 2 === 0;
          artworkWallLamp(side, centers[lane], pointsUp ? 1.82 : 3.42, pointsUp);
        });
      }
      return;
    }
    const groupedPlots = wing.layout === "plots";
    const remainingWallItems = sideItems.slice(Math.min(room.freestandingCount || 0, sideItems.length));
    const pairSpan = Math.ceil(remainingWallItems.length / 2);
    remainingWallItems.forEach((item, i) => {
      const spreadFreedWall = Boolean(room.freestandingCount) && remainingWallItems.length > 1;
      const lane = spreadFreedWall
        ? i / (remainingWallItems.length - 1) * (depth - 7.4)
        : item.wall === "right" ? i : groupedPlots ? i % pairSpan : Math.floor(i / 2);
      const side = (item.wall === "right" || (groupedPlots ? i >= pairSpan : i % 2)) ? 1 : -1;
      const z = spreadFreedWall ? -3.7 - lane : -3.78 - lane * look.spacing;
      wallExhibit(wing, item, side, z, wing.layout, i, look);
    });
  }

  const shellBox = new THREE.BoxGeometry(1, 1, 1);
  function batchStaticBoxes(group, parts = group.children, useSectors = false) {
    const batches = new Map();
    const previouslyBatched = new Set(useSectors ? staticBatchMeshes : []);
    const local = new THREE.Matrix4().copy(group.matrixWorld).invert();
    const position = new THREE.Vector3();
    for (const mesh of parts) {
      if (!mesh.isMesh || mesh.isInstancedMesh || mesh.geometry.type !== "BoxGeometry" || mesh.userData.interaction ||
          previouslyBatched.has(mesh) || !mesh.material.visible || mesh.material.transparent ||
          mesh.material.emissive?.getHex()) continue;
      const material = mesh.material;
      if (useSectors) position.setFromMatrixPosition(mesh.matrixWorld);
      const sector = useSectors ? `${Math.floor(position.x / 14)},${Math.floor(position.z / 14)}` : "";
      const key = [material.type, material.color.getHex(), material.side, material.roughness,
        material.metalness, material.map?.uuid, material.bumpMap?.uuid, material.bumpScale,
        mesh.castShadow, mesh.receiveShadow, sector].join("/");
      if (!batches.has(key)) batches.set(key, []);
      batches.get(key).push(mesh);
    }
    const size = new THREE.Vector3();
    for (const parts of batches.values()) {
      if (parts.length < 2) continue;
      const [first] = parts;
      const batch = new THREE.InstancedMesh(shellBox, first.material, parts.length);
      batch.castShadow = first.castShadow;
      batch.receiveShadow = first.receiveShadow;
      parts.forEach((part, index) => {
        const { width, height, depth } = part.geometry.parameters;
        const transform = useSectors ? new THREE.Matrix4().multiplyMatrices(local, part.matrixWorld) : part.matrix;
        if (!useSectors) part.updateMatrix();
        batch.setMatrixAt(index, transform.scale(size.set(width, height, depth)));
        part.removeFromParent();
        part.geometry.dispose();
      });
      batch.computeBoundingSphere();
      group.add(batch);
    }
  }

  function buildWing(wing) {
    const { index, floor, side, z, layout } = wing;
    const room = rooms[index];
    const look = room.look;
    roomGroup = new THREE.Group();
    roomGroup.name = room.name;
    roomGroup.position.set(side * hallX, floor * upperY, z);
    roomGroup.rotation.y = -side * Math.PI / 2;
    scene.add(roomGroup);
    wing.group = roomGroup;
    depth = wing.depth;
    accent = look.panel;
    galleryFixtures = wing.fixtures;
    visitors = wing.visitors;
    targets = wing.targets;
    textureQueue = wing.textureQueue;
    furnishRoom(room, look);
    batchStaticBoxes(roomGroup);
    box(1.78, .92, .12, 2.80, 1.52, .20, walnut, roomGroup);
    const description = label(room.name, 1.65, .76, roomGroup, 57, false, room.entranceDescription);
    description.position.set(2.80, 1.52, .272);
    const returnSign = label(floor ? "Second Floor" : "Grand Lobby", 2.61, .33, roomGroup, 43);
    returnSign.position.set(0, 3.78, -.23);
    returnSign.rotation.y = Math.PI;
    wing.exhibits = new THREE.Group();
    wing.group.add(wing.exhibits);
    roomGroup = wing.exhibits;
    displayGallery(wing, room, look);
    const doorX = side * hallX;
    wing.doorBounds = new THREE.Box3(
      new THREE.Vector3(doorX - .5, floor * upperY - .15, z - 1.85),
      new THREE.Vector3(doorX + .5, floor * upperY + 3.65, z + 1.85)
    );
  }

  function syncWingVisibility() {
    const { x, z } = camera.position;
    const currentWing = wings[currentRoom];
    const canSeeLobby = !currentWing || viewFrustum.intersectsBox(currentWing.doorBounds);
    const outsideFront = z > hallZ + .6;
    for (const wing of wings) {
      if (wing === currentWing) {
        wing.exhibits.visible = true;
        continue;
      }
      let visible = canSeeLobby && viewFrustum.intersectsBox(wing.doorBounds);
      if (visible && outsideFront) {
        // A room seen from the plaza must line up with the open central arch as well as its own doorway.
        const a = x + (wing.doorBounds.min.x - x) * (z - hallZ) / (z - wing.doorBounds.max.z);
        const b = x + (wing.doorBounds.max.x - x) * (z - hallZ) / (z - wing.doorBounds.min.z);
        const c = x + (wing.doorBounds.min.x - x) * (z - hallZ) / (z - wing.doorBounds.min.z);
        const d = x + (wing.doorBounds.max.x - x) * (z - hallZ) / (z - wing.doorBounds.max.z);
        visible = Math.min(a, b, c, d) <= 4.05 && Math.max(a, b, c, d) >= -4.05;
      }
      wing.exhibits.visible = visible;
    }
  }

  function syncGalleryLighting(wing) {
    if (galleryLighting && litWing === wing) return;
    litWing = wing;
    if (!galleryLighting) {
      galleryLighting = [new THREE.PointLight(0xffffff,0,12,2),new THREE.PointLight(0xffffff,0,12,2)];
      scene.add(...galleryLighting);
    }
    const balanced = wing && (wing.layout === "plots" || wing.layout === "maps");
    galleryLighting.forEach((light,i) => {
      light.intensity = wing ? (balanced ? 24 : 16) : 0;
      if (wing) {
        light.color.set(rooms[wing.index].look.beam);
        light.position.copy(wingPoint(wing,0,4.13,-wing.depth * (.34+i*.38)));
      }
    });
  }

  const texturePosition = new THREE.Vector3();
  let tourTextureWing;

  function streamWingTextures(now) {
    if (pendingExhibitTextures >= (lowGraphics.checked ? 1 : 2) || now < nextTextureStart) return;
    const player = camera.position;
    const activeWing = wings[currentRoom];
    let wing = activeWing?.textureQueue.length ? activeWing : undefined;
    if (!wing) {
      // Prefetch visible rooms from the approach, with a shorter radius for rooms behind the visitor.
      let bestPriority = Infinity;
      for (const candidate of wings) {
        if (!candidate.textureQueue.length || Math.abs(player.y - (candidate.floor * upperY + 1.67)) > 2.2) continue;
        const distance = (player.x - candidate.side * hallX) ** 2 + (player.z - candidate.z) ** 2;
        if (distance >= (candidate.exhibits.visible ? 26 ** 2 : 13 ** 2)) continue;
        const priority = distance + (candidate.prefetchedTextures ?? 0) * 28;
        if (priority >= bestPriority) continue;
        bestPriority = priority;
        wing = candidate;
      }
      wing ??= tourTextureWing?.textureQueue.length ? tourTextureWing : undefined;
    }
    if (!wing) return;
    let nearest = 0;
    let distance = Infinity;
    wing.textureQueue.forEach(({ mesh }, index) => {
      const candidate = player.distanceToSquared(texturePosition.setFromMatrixPosition(mesh.matrixWorld));
      if (candidate < distance) {
        nearest = index;
        distance = candidate;
      }
    });
    const [entry] = wing.textureQueue.splice(nearest, 1);
    if (wing !== activeWing) wing.prefetchedTextures = (wing.prefetchedTextures ?? 0) + 1;
    nextTextureStart = now + (wing === activeWing ? 100 : 150);
    loadExhibitTexture(entry);
  }

  function randomStream(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  const materialThemes = {
    limestone: { base: "#d0c4ad", light: "#efe1c7", dark: "#8a7963", type: "block" },
    plaza: { base: "#a3957f", light: "#dfc9a4", dark: "#625849", type: "block" },
    marble: { base: "#cfbca2", light: "#f0dec2", dark: "#8c796d", type: "marble" },
    timber: { base: "#785138", light: "#ad8256", dark: "#372319", type: "grain" },
    roof: { base: "#7e4434", light: "#b78058", dark: "#49291f", type: "roof" },
    weave: { base: "#b68d5b", light: "#e4c696", dark: "#7e5632", type: "weave" },
    grass: { base: "#51664a", light: "#819466", dark: "#304b3a", type: "grass" },
  };
  const surfaces = new Map();
  const surfaceVariants = new Map();

  function texturePair(name) {
    if (surfaces.has(name)) return surfaces.get(name);
    const { base, light, dark, type } = materialThemes[name];
    const pixels = 256;
    function draw(relief) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = pixels;
      const pen = canvas.getContext("2d");
      const rng = randomStream(8241);
      const mid = relief ? "#777" : base;
      const high = relief ? "#aaa" : light;
      const low = relief ? "#444" : dark;
      pen.fillStyle = mid;
      pen.fillRect(0, 0, pixels, pixels);
      if (type === "block" || type === "roof") {
        const row = type === "roof" ? 32 : 64;
        for (let y = 0; y < pixels; y += row) {
          const offset = y % (row * 2) ? 64 : 0;
          for (let x = -offset; x < pixels; x += 128) {
            const gradient = pen.createLinearGradient(x, y, x + 28, y + row);
            gradient.addColorStop(0, high);
            gradient.addColorStop(.23, mid);
            gradient.addColorStop(.67, mid);
            gradient.addColorStop(1, low);
            pen.fillStyle = gradient;
            pen.globalAlpha = .35 + rng() * .27;
            pen.fillRect(x + 1, y + 1, 126, row - 2);
            pen.globalAlpha = .56;
            pen.strokeStyle = low;
            pen.strokeRect(x + .5, y + .5, 127, row - 1);
          }
        }
      }
      if (type === "marble" || type === "grain") {
        for (let i = 0; i < 49; i++) {
          const y = rng() * 335 - 70;
          pen.globalAlpha = .04 + rng() * .36;
          pen.strokeStyle = i % 3 ? low : high;
          pen.lineWidth = i % 11 === 0 ? 2.2 : .5 + rng() * .8;
          pen.beginPath();
          pen.moveTo(-6, y);
          pen.bezierCurveTo(66, y - 32, 121, y + 62, 177, y + 5);
          pen.quadraticCurveTo(218, y - 24, 263, y + 9);
          pen.stroke();
        }
        if (type === "marble") {
          pen.globalAlpha = .35;
          pen.strokeStyle = low;
          pen.strokeRect(.5, .5, 255, 255);
        }
      }
      if (type === "weave") {
        for (let y = -16; y < pixels + 16; y += 9) {
          for (let x = -16; x < pixels + 16; x += 18) {
            const stagger = Math.floor(y / 9) % 2 ? 9 : 0;
            pen.globalAlpha = .67;
            pen.strokeStyle = low;
            pen.lineWidth = 3.4;
            pen.strokeRect(x + stagger, y, 17, 8);
            pen.globalAlpha = .56;
            pen.strokeStyle = high;
            pen.lineWidth = 1;
            pen.strokeRect(x + stagger + 1.5, y + 1.5, 14, 5);
          }
        }
      }
      pen.lineWidth = 1;
      for (let i = 0; i < 2900; i++) {
        pen.fillStyle = rng() > .46 ? low : high;
        pen.globalAlpha = .02 + rng() * (type === "grass" ? .38 : .16);
        pen.fillRect(rng() * pixels, rng() * pixels, .7 + rng() * 2.9, .6 + rng() * 1.9);
      }
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      if (!relief) texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    }
    const pair = [draw(false), draw(true)];
    surfaces.set(name, pair);
    return pair;
  }

  function dress(mesh, name, rx, ry) {
    const key = [name, rx, ry].join("/");
    if (!surfaceVariants.has(key)) {
      const [color, bump] = texturePair(name).map((image) => image.clone());
      for (const image of [color, bump]) {
        image.repeat.set(rx, ry);
        image.needsUpdate = true;
      }
      surfaceVariants.set(key, new THREE.MeshStandardMaterial({
        map: color, bumpMap: bump, bumpScale: name === "grass" ? .09 : .065,
        roughness: name === "marble" ? .49 : .83, userData: { finish: name },
      }));
    }
    mesh.material = surfaceVariants.get(key);
    return mesh;
  }

  function paving(parent, name, w, d, x, y, z, tile) {
    const mesh = addMesh(new THREE.PlaneGeometry(w, d), 0xffffff, parent, true);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.userData.terrainPaving = true;
    return dress(mesh, name, Math.max(1, Math.round(w / tile)), Math.max(1, Math.round(d / tile)));
  }

  function haloTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const pen = canvas.getContext("2d");
    const gradient = pen.createRadialGradient(32, 32, 1, 32, 32, 31);
    gradient.addColorStop(0, "#fff");
    gradient.addColorStop(.27, "#ffffff95");
    gradient.addColorStop(1, "#ffffff00");
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }

  const glowTexture = haloTexture();

  function glow(parent, color, x, y, z, size, opacity) {
    const material = new THREE.SpriteMaterial({
      map: glowTexture, color, opacity, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false, toneMapped: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.position.set(x, y, z);
    sprite.scale.set(size, size, 1);
    parent.add(sprite);
    return sprite;
  }

  function createSky() {
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(155, 36, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, transparent: true,
        uniforms: { nightOpacity: { value: 1 } },
        vertexShader: `
          varying vec3 direction;
          void main() {
            direction = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          }`,
        fragmentShader: `
          varying vec3 direction;
          uniform float nightOpacity;
          void main() {
            float h = pow(max(0., direction.y), .64);
            vec3 nightSky = mix(vec3(.15,.20,.29),vec3(.015,.036,.084),h);
            gl_FragColor = vec4(nightSky,nightOpacity);
          }`,
      })
    );
    sky.frustumCulled = false;
    sky.renderOrder = -10;
    return sky;
  }

  function createStars(parent) {
    const rng = randomStream(9513);
    const positions = [];
    for (let i = 0; i < 165; i++) {
      const angle = rng() * 2 * Math.PI, y = .15 + rng() * .83;
      const horizontal = Math.sqrt(1 - y * y);
      positions.push(140 * horizontal * Math.cos(angle), 140 * y, 140 * horizontal * Math.sin(angle));
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    const stars = new THREE.Points(geometry, new THREE.PointsMaterial({
      color: 0xfff2d8, size: 1.55, sizeAttenuation: false, transparent: true, opacity: .75, fog: false,
    }));
    parent.add(stars);
  }

  const siteObjects = [];
  const gardenVisitors = [];
  const parkBlocks = [];
  const roamingAnimals = [];
  const warmObjects = new THREE.Group();
  const skyNight = new THREE.Group();
  const lanterns = [];
  const lamps = [];
  const siteLights = [];
  const poolRings = [];
  let water, fountainOn = true, worldTime = 0, parolTime = 0;
  const outdoorStone = 0xcdc0a8, carvedWood = 0x67462e, shell = 0xe5ccb0;

  function takePlace(name, text, action, actionLabel) {
    releaseMovement();
    byId("place-title").textContent = name;
    byId("place-body").textContent = text;
    const button = byId("place-action");
    button.hidden = !action;
    button.onclick = action ? () => action(button) : null;
    if (action) button.textContent = actionLabel ?? (fountainOn ? "Pause fountain" : "Start fountain");
    byId("place-card").showModal();
  }

  function marker(parent, x, z, angle, name, text, action, actionLabel) {
    const stand = new THREE.Group();
    stand.position.set(x, 0, z);
    stand.rotation.y = angle;
    parent.add(stand);
    box(.62, .10, .54, 0, .04, 0, darkStone, stand);
    box(.12, 1.13, .12, 0, .58, 0, brass, stand);
    box(1.13, .56, .10, 0, 1.24, 0, carvedWood, stand);
    const sign = label(name, 1.08, .48, stand, 48);
    sign.position.set(0, 1.24, .056);
    const target = new THREE.Mesh(new THREE.BoxGeometry(1.22, .96, .24), new THREE.MeshBasicMaterial({ visible: false }));
    target.position.y = 1.35;
    target.userData.interaction = { title: name, activate: () => takePlace(name, text, action, actionLabel), landmark: true };
    stand.add(target);
    siteObjects.push(target);
  }

  const darkStone = 0x45534b;
  function lightMarker(parent, x, y, z, radius, intensity, color = 0xffc886) {
    const light = new THREE.PointLight(color, 0, radius, 2);
    light.position.set(x, y, z);
    parent.add(light);
    siteLights.push({ light, intensity, range: new THREE.Sphere(new THREE.Vector3(), radius) });
  }

  function placeBollard(parent, x, z) {
    cylinder(.12, .16, .82, darkStone, parent).position.set(x, .41, z);
    cylinder(.155, .155, .13, darkStone, parent).position.set(x, .85, z);
    const glowBody = cylinder(.104, .104, .22, 0xffdc9b, parent);
    glowBody.position.set(x, .70, z);
    glowBody.material.emissive.set(0xffa74e);
    glowBody.material.emissiveIntensity = 0;
    const halo = glow(warmObjects, 0xffb34d, x, .74, z, 1.4, .28);
    const pool = addMesh(new THREE.PlaneGeometry(3.9, 3.9), 0xffffff, warmObjects);
    pool.material = new THREE.MeshBasicMaterial({
      map: glowTexture, color: 0xffaf5d, transparent: true, opacity: .15, depthWrite: false,
      blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2,
    });
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, .033, z);
    lamps.push({ glowBody, halo });
  }

  function placeLamppost(parent, x, z, lightsPaving = false) {
    const post = new THREE.Group();
    post.name = "Outdoor lamppost";
    post.position.set(x, 0, z);
    parent.add(post);
    const iron = 0x26342e, trim = 0x9c784b;
    cylinder(.23, .31, .20, darkStone, post).position.y = .105;
    cylinder(.14, .19, .33, iron, post).position.y = .326;
    cylinder(.073, .10, 2.38, iron, post).position.y = 1.63;
    cylinder(.116, .12, .05, trim, post).position.y = .55;
    cylinder(.13, .13, .055, trim, post).position.y = 2.81;
    cylinder(.19, .13, .16, iron, post).position.y = 2.907;
    cylinder(.222, .175, .070, iron, post).position.y = 3.012;

    const glass = addMesh(new THREE.CylinderGeometry(.214, .163, .364, 6), 0xffd49a, post, true);
    glass.position.y = 3.225;
    glass.material.emissive.set(0xffae59);
    lamps.push({ glowBody: glass });
    for (let edge = 0; edge < 6; edge++) {
      const angle = edge * Math.PI / 3;
      const start = new THREE.Vector3(.164 * Math.sin(angle), 3.038, .164 * Math.cos(angle));
      const end = new THREE.Vector3(.218 * Math.sin(angle), 3.407, .218 * Math.cos(angle));
      const bar = cylinder(.017, .017, start.distanceTo(end), iron, post);
      bar.position.copy(start).lerp(end, .5);
      bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.sub(start).normalize());
    }
    cylinder(.239, .246, .072, iron, post).position.y = 3.417;
    cylinder(.103, .255, .177, iron, post).position.y = 3.526;
    addMesh(new THREE.SphereGeometry(.071, 9, 6), trim, post, true).position.y = 3.65;
    staticBatchMeshes.push(...post.children.filter(mesh => mesh !== glass));
    glow(post, 0xffb764, 0, 3.26, 0, 2.20, .31);

    const pool = addMesh(new THREE.PlaneGeometry(6.1, 6.1), 0xffffff, parent);
    pool.material = new THREE.MeshBasicMaterial({
      map: glowTexture, color: 0xffad64, transparent: true, opacity: .23, depthWrite: false,
      blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2,
    });
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, .044, z);
    pool.userData.terrainPaving = true;
    if (lightsPaving) lightMarker(post, 0, 3.24, 0, 9.8, 21, 0xffc68b);
    parkBlocks.push({ x, z, rx: .35, rz: .35 });
  }

  function shadeScreen(parent, x, y, z, w, h, face, shutter = false) {
    const map = document.createElement("canvas");
    map.width = 256;
    map.height = 192;
    const pen = map.getContext("2d");
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) {
        const shade = (row * 13 + col * 7) % 16;
        const gradient = pen.createLinearGradient(col * 42.67, row * 48, col * 42.67 + 28, row * 48 + 32);
        gradient.addColorStop(0, `rgb(${247 - shade}, ${235 - shade}, ${203 - shade})`);
        gradient.addColorStop(.63, "#d9bfa2");
        gradient.addColorStop(1, "#ad8d6f");
        pen.fillStyle = gradient;
        pen.fillRect(col * 42.67, row * 48, 42.67, 48);
      }
    }
    pen.lineWidth = 4.5;
    pen.strokeStyle = "#5e422f";
    for (let col = 0; col <= 6; col++) {
      pen.beginPath(); pen.moveTo(col * 42.67, 0); pen.lineTo(col * 42.67, 192); pen.stroke();
    }
    for (let row = 0; row <= 4; row++) {
      pen.beginPath(); pen.moveTo(0, row * 48); pen.lineTo(256, row * 48); pen.stroke();
    }
    const texture = new THREE.CanvasTexture(map);
    texture.colorSpace = THREE.SRGBColorSpace;
    const frame = box(w + .19, h + .19, .13, x, y, z, carvedWood, parent);
    const panel = addMesh(new THREE.PlaneGeometry(w, h), 0xffffff, parent, true);
    panel.position.set(x, y, z + face * .072);
    panel.rotation.y = face < 0 ? Math.PI : 0;
    panel.material.map = texture;
    panel.material.emissive.set(0xffbc76);
    panel.material.emissiveMap = texture;
    panel.material.emissiveIntensity = 0;
    lamps.push({ glowBody: panel });
    if (shutter) {
      const vent = box(w + .08, .42, .12, x, y - h * .5 - .29, z, carvedWood, parent);
      dress(vent, "weave", 2, 1);
      box(w + .25, .08, .23, x, y - h * .5 - .52, z, outdoorStone, parent);
    }
    return frame;
  }

  function arch(parent, x, z, half, spring, face) {
    const depth = .43;
    const pieces = 13;
    for (const s of [-1, 1]) {
      const pier = box(.55, spring, depth, x + s * (half + .25), spring / 2, z, outdoorStone, parent);
      dress(pier, "limestone", 1, 2);
      box(.84, .24, .64, pier.position.x, .13, z, outdoorStone, parent);
      box(.76, .22, .55, pier.position.x, spring - .06, z, outdoorStone, parent);
    }
    for (let i = 0; i < pieces; i++) {
      const angle = Math.PI * (i + .5) / pieces;
      const radius = half + .23;
      const segment = box(radius * Math.PI / pieces + .022, .50, depth,
        x + radius * Math.cos(angle), spring + radius * Math.sin(angle), z, outdoorStone, parent);
      segment.rotation.z = angle - Math.PI / 2;
      dress(segment, "limestone", 1, 1);
    }
    const key = box(.44, .59, .18, x, spring + half + .26, z + face * .29, 0xae9270, parent);
    key.rotation.z = .02;
  }

  function endElevation(parent, face, top) {
    const z = face * hallZ;
    const entryCenters = face > 0 ? [0] : [-5.7, 5.7];
    const half = face > 0 ? 3.4 : 1.8;
    const spring = face > 0 ? 2.81 : 2.28;
    const cap = face > 0 ? 6.54 : 4.64;
    let edge = -hallX;
    for (const x of entryCenters) {
      const wall = box(x - half - edge, cap, .36, (edge + x - half) / 2, cap / 2, z, outdoorStone, parent);
      dress(wall, "limestone", Math.max(1, Math.round((x - half - edge) / 4)), 2);
      arch(parent, x, z + face * .19, half, spring, face);
      const fillHeight = cap - spring - half;
      if (fillHeight > .05) {
        const header = box(2 * half, fillHeight, .35, x, cap - fillHeight / 2, z, outdoorStone, parent);
        dress(header, "limestone", 2, 1);
      }
      edge = x + half;
    }
    const wall = box(hallX - edge, cap, .36, (edge + hallX) / 2, cap / 2, z, outdoorStone, parent);
    dress(wall, "limestone", 3, 2);
    if (face > 0) {
      box(2 * hallX, top - cap + .18, .34, 0, (top+cap)/2, z, 0xd5c2a7, parent).receiveShadow = true;
    } else {
      const left = 11.05, right = 14.05, lintel = upperY + 3.0;
      box(left+hallX,top-cap+.18,.34,(left-hallX)/2,(top+cap)/2,z,0xd5c2a7,parent).receiveShadow = true;
      box(hallX-right,top-cap+.18,.34,(hallX+right)/2,(top+cap)/2,z,0xd5c2a7,parent).receiveShadow = true;
      box(3.0,upperY-cap,.34,12.55,(upperY+cap)/2,z,0xd5c2a7,parent);
      box(3.0,top-lintel,.34,12.55,(top+lintel)/2,z,0xd5c2a7,parent);
      box(3.18,.22,.48,12.55,lintel,z,brass,parent);
    }
    for (const x of [-14.7, -10.1, -5.6, 5.6, 10.1, 14.7]) {
      if (face > 0 || x < 9.5) shadeScreen(parent, x, 8.43, z + face * .24, 3.45, 2.14, face, true);
      if (Math.abs(x) > 7) shadeScreen(parent, x, 3.33, z + face * .22, 2.38, 1.77, face);
    }
    for (const y of [6.88, 10.53, top + .04]) {
      if(face < 0 && y === 6.88) {
        box(28.27,.24,.63,-2.865,y,z,outdoorStone,parent);
        box(3.03,.24,.63,15.57,y,z,outdoorStone,parent);
      } else {
        const depth = face > 0 ? .32 : .63;
        const trimZ = face > 0 ? z + .155 : z;
        box(2 * hallX + .38, .24, depth, 0, y, trimZ, y === 10.53 ? carvedWood : outdoorStone, parent);
      }
    }
    const exteriorSign = label(face > 0 ? title : "Hardin ng Museo", face > 0 ? 8.75 : 5.35, .75, parent, 55);
    exteriorSign.position.set(0, face > 0 ? 10.28 : 5.58, z + face * .245);
    exteriorSign.rotation.y = face < 0 ? Math.PI : 0;
    if (face < 0) return;

    const walkway = paving(parent, "marble", 14.4, 5.7, 0, .011, hallZ + 2.8, 2.2);
    walkway.receiveShadow = true;
    for (const x of [-6.25, -3.94, 3.94, 6.25]) {
      const footing = box(1.18, .25, 1.18, x, .125, hallZ + 4.25, darkStone, parent);
      footing.castShadow = true;
      box(1.02, .35, .98, x, .42, hallZ + 4.25, outdoorStone, parent);
      cylinder(.34, .43, 5.44, 0xe2d4ba, parent).position.set(x, 3.29, hallZ + 4.25);
      box(1.02, .28, .96, x, 6.03, hallZ + 4.25, outdoorStone, parent);
      parkBlocks.push({ x, z: hallZ + 4.25, rx: .78, rz: .78 });
    }
    // All porch roof pieces terminate inside the exterior wall.
    const portico = box(14.2, .41, 5.05, 0, 6.33, hallZ + 2.525, outdoorStone, parent);
    portico.castShadow = true;
    box(14.6, .16, 5.23, 0, 6.59, hallZ + 2.615, carvedWood, parent);
    const pediment = new THREE.Shape();
    pediment.moveTo(-7.46, 0); pediment.lineTo(7.46, 0); pediment.lineTo(0, 2.55); pediment.closePath();
    const gable = addMesh(new THREE.ExtrudeGeometry(pediment, { depth: .32, bevelEnabled: false }),
      0xd7c6a8, parent, true);
    gable.position.set(0, 6.59, hallZ + 4.75);
    const roofSpan = Math.hypot(7.52, 2.6);
    for (const side of [-1, 1]) {
      const roof = dress(box(roofSpan, .24, 5.325, side * 3.75, 7.96, hallZ + 2.6625, 0x7c5046, parent), "roof", 3, 2);
      roof.rotation.z = -side * Math.atan2(2.6, 7.52);
    }
    const rosette = addMesh(new THREE.TorusGeometry(.55, .059, 9, 24), brass, parent, true);
    rosette.position.set(0, 8.28, hallZ + 5.09);
    const badge = addMesh(new THREE.CircleGeometry(.43, 24), 0x526151, parent, true);
    badge.position.set(0, 8.28, hallZ + 5.08);
    const porticoSign = label(title, 7.18, .94, parent, 43, true, subtitle);
    porticoSign.position.set(0, 7.16, hallZ + 5.10);
  }

  function buildRoofline(parent, top) {
    for (const side of [-1, 1]) {
      const roof = dress(box(hallX - atriumX + 1.05, .36, hallZ * 2 + .85,
        side * (hallX + atriumX) / 2, top + .17, 0, 0x805041, parent), "roof", 2, 9);
      roof.rotation.z = -side * .16;
      for (const face of [-1, 1]) {
        const band = box(hallX - atriumX + .76, .28, .43, side * (hallX + atriumX) / 2,
          top + .03, face * (hallZ + .38), carvedWood, parent);
        dress(band, "timber", 3, 1);
      }
    }
  }

  function parolShape(points) {
    const shape = new THREE.Shape();
    for (let i = 0; i < points * 2; i++) {
      const a = Math.PI / 2 + i * Math.PI / points, r = i % 2 ? .44 : 1;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) shape.moveTo(px, py); else shape.lineTo(px, py);
    }
    shape.closePath();
    return shape;
  }

  function makeParol(parent, x, y, z, size, color, points = 5) {
    const shape = parolShape(points);
    const star = new THREE.Group();
    star.position.set(x, y, z);
    star.scale.setScalar(size);
    parent.add(star);
    const rim = addMesh(new THREE.ExtrudeGeometry(shape, { depth: .08, bevelEnabled: false }), color, star, true);
    rim.material.emissive.set(color);
    rim.material.emissiveIntensity = .75;
    const face = addMesh(new THREE.ShapeGeometry(shape), 0xffe5ad, star);
    face.scale.setScalar(.78);
    face.position.z = .087;
    face.material.side = THREE.DoubleSide;
    const back = addMesh(new THREE.ShapeGeometry(shape), 0xffe5ad, star);
    back.scale.setScalar(.78);
    back.position.z = -.006;
    back.material.side = THREE.DoubleSide;
    const frame = addMesh(new THREE.TorusGeometry(1.02, .033, 5, 28), 0xbd6d40, star, true);
    frame.position.z = .036;
    for (const side of [-1, 1]) {
      box(.07, .63, .05, side * .28, -.96, .04, color, star);
    }
    glow(star, color, 0, .15, .0, 4.6, .44);
    return star;
  }

  function gardenTree(parent, x, z, scale, palm = false) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.scale.setScalar(scale);
    parent.add(group);
    const rng = randomStream(Math.round(900 + x * 47 + z * 23));
    const trunk = cylinder(.13, .29, palm ? 5.1 : 3.6, 0x695942, group);
    trunk.position.y = palm ? 2.54 : 1.8;
    trunk.castShadow = true;
    staticBatchMeshes.push(trunk);
    if (palm) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        const form = new THREE.Shape();
        form.moveTo(0, 0); form.quadraticCurveTo(1.15, 1.15, 2.55, -.35);
        form.quadraticCurveTo(1.30, .60, 0, 0);
        const frond = addMesh(new THREE.ShapeGeometry(form, 9), i % 2 ? 0x506c48 : 0x334e36, group, true);
        frond.material.side = THREE.DoubleSide;
        frond.position.y = 5.02;
        frond.rotation.set(-.14, a, -.12 - rng() * .13);
        frond.castShadow = i % 2 === 0;
      }
    } else {
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4, r = i < 2 ? .32 : 1.45 + .62 * rng();
        const crown = addMesh(new THREE.IcosahedronGeometry(1, 2), [0x425f44, 0x57744d, 0x667c51][i % 3], group, true);
        crown.position.set(Math.cos(a) * r, 3.4 + rng() * 1.9, Math.sin(a) * r);
        crown.scale.set(1.51 + .41 * rng(), 1.09 + .49 * rng(), 1.43 + .45 * rng());
        crown.rotation.set(rng(), rng() * 4, rng());
        crown.castShadow = i % 3 === 0;
        staticBatchMeshes.push(crown);
      }
    }
    parkBlocks.push({ x, z, rx: .50 * scale, rz: .50 * scale });
  }

  function gardenBed(parent, x, z, long) {
    const rng = randomStream(Math.round(349 + x * 17 + z * 7));
    box(3.18, .13, long, x, .058, z, outdoorStone, parent);
    box(2.91, .14, long - .29, x, .082, z, 0x4c4436, parent);
    parkBlocks.push({ x, z, rx: 1.77, rz: long / 2 + .18 });
    for (let i = 0; i < Math.round(long * 2.4); i++) {
      const plant = addMesh(new THREE.IcosahedronGeometry(1, 1),
        i % 2 ? 0x566943 : 0x435e41, parent, true);
      const px = x + (rng() - .5) * 2.38, pz = z + (rng() - .5) * (long - .55);
      plant.position.set(px, .25, pz);
      plant.scale.set(.38 + .18 * rng(), .36 + .13 * rng(), .48);
      if (i % 2) {
        const flower = addMesh(new THREE.IcosahedronGeometry(.11, 1), i % 5 ? 0xf3e8c7 : 0xe89a86, parent, true);
        flower.position.set(px, .59, pz);
      }
    }
  }

  function gardenBench(parent, x, z, angle) {
    const seat = new THREE.Group();
    seat.position.set(x, 0, z);
    seat.rotation.y = angle;
    parent.add(seat);
    dress(box(2.34, .11, .60, 0, .46, 0, carvedWood, seat), "timber", 2, 1);
    dress(box(2.28, .49, .09, 0, .76, -.26, shell, seat), "weave", 2, 1);
    for (const side of [-1, 1]) {
      box(.12, .50, .51, side * .95, .24, 0, darkStone, seat);
      box(.14, .61, .09, side * .96, .73, -.27, darkStone, seat);
    }
    const parallel = Math.abs(Math.cos(angle)) > .5;
    parkBlocks.push({ x, z, rx: parallel ? 1.37 : .56, rz: parallel ? .56 : 1.37 });
    registerSeat(seat, siteObjects, 2.28, .71, "Sit on bench");
  }

  function buildMoonGate(parent) {
    const { x, z } = moonGateLocation;
    paving(parent, "plaza", 24, 3.6, x + 9.1, .008, z + 5.0, 2.6);
    paving(parent, "marble", 14, 13, x, .016, z + .5, 2.6);

    const gate = new THREE.Group();
    gate.position.set(x, 0, z);
    parent.add(gate);
    const profile = new THREE.Shape();
    profile.moveTo(-4.63, .14);
    profile.lineTo(-4.63, 3.36);
    profile.bezierCurveTo(-4.63, 10.45, 4.63, 10.45, 4.63, 3.36);
    profile.lineTo(4.63, .14);
    profile.lineTo(3.63, .14);
    profile.lineTo(3.63, 3.36);
    profile.bezierCurveTo(3.63, 8.95, -2.47, 8.19, -2.47, 3.36);
    profile.lineTo(-2.47, .14);
    profile.closePath();
    const moon = new THREE.Mesh(new THREE.ExtrudeGeometry(profile, {
      depth: .59, steps: 1, curveSegments: 28, bevelEnabled: true,
      bevelThickness: .10, bevelSize: .10, bevelSegments: 2,
    }), new THREE.MeshStandardMaterial({
      color: 0xf4dfb3, roughness: .43, metalness: .12, emissive: 0xc2934a, emissiveIntensity: .19,
    }));
    moon.position.z = -.30;
    gate.add(moon);
    const rim = new THREE.CubicBezierCurve3(new THREE.Vector3(-4.29, 3.36, .405),
      new THREE.Vector3(-4.29, 9.98, .405), new THREE.Vector3(4.30, 9.98, .405),
      new THREE.Vector3(4.30, 3.36, .405));
    const trim = addMesh(new THREE.TubeGeometry(rim, 48, .038, 6, false), 0xd5aa5e, gate, true);
    trim.material.emissive.setHex(0xb98948);
    trim.material.emissiveIntensity = .48;
    for (const [offset, baseWidth] of [[-3.56, 2.55], [4.13, 1.41]]) {
      box(baseWidth, .21, 1.14, offset, .105, 0, darkStone, gate);
      parkBlocks.push({ x: x + offset, z, rx: baseWidth / 2 + .08, rz: .73 });
    }
    const sign = label("Moon Gate", 1.88, .32, gate, 48);
    sign.position.set(-3.56, .83, .42);
    for (const side of [-1, 1]) {
      gardenBench(parent, x + side * 6, z + 1.65, -side * Math.PI / 2);
      placeBollard(parent, x + side * 5.15, z + 4.1);
      lightMarker(parent, x + side * 3.35, .65, z + 1.45, 8, 17, 0xffdfae);
    }
  }

  function createPool(parent, x, z) {
    paving(parent, "marble", 13.5, 9.4, x, .017, z, 1.9);
    box(12.6, .20, 8.45, x, .11, z, 0x526456, parent);
    for (const sign of [-1, 1]) {
      dress(box(12.9, .41, .44, x, .20, z + sign * 4.19, outdoorStone, parent), "limestone", 4, 1);
      dress(box(.45, .41, 8.4, x + sign * 6.25, .20, z, outdoorStone, parent), "limestone", 3, 1);
    }
    parkBlocks.push({ x, z, rx: 6.70, rz: 4.60 });
    const material = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: `
        varying vec2 pos;
        void main() { pos = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `
        varying vec2 pos;
        uniform float time;
        void main() {
          vec2 p = pos - .5;
          float r = length(p * vec2(1.5, 1.));
          float wave = sin(42.*r-2.6*time) * .45 + sin(28.*p.x+16.*p.y+1.8*time)*.35;
          float shine = pow(max(0., .53 + .46*sin(43.*p.x + 1.2*time + 2.1*wave)), 11.);
          float edge = smoothstep(.23,.63,r);
          vec3 dark = mix(vec3(.17,.24,.25),vec3(.055,.14,.15),edge);
          gl_FragColor = vec4(dark + shine * vec3(.18,.145,.085) + wave * .035,1.);
        }`,
    });
    water = new THREE.Mesh(new THREE.PlaneGeometry(12.13, 7.99), material);
    water.rotation.x = -Math.PI / 2;
    water.position.set(x, .245, z);
    parent.add(water);

    cylinder(.43, .60, .55, outdoorStone, parent).position.set(x, .48, z);
    cylinder(.59, .37, .16, brass, parent).position.set(x, .80, z);
    const jetGeometry = new THREE.BufferGeometry();
    const rng = randomStream(731);
    const drops = [];
    for (let i = 0; i < 54; i++) {
      drops.push({ angle: rng() * 6.283, radius: .53 + rng() * .77, phase: rng() });
    }
    jetGeometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(drops.length * 3), 3));
    const jet = new THREE.Points(jetGeometry, new THREE.PointsMaterial({
      color: 0xc8e7dc, size: .083, map: glowTexture, alphaTest: .10, transparent: true, opacity: .79, depthWrite: false,
    }));
    jet.frustumCulled = false;
    jet.position.y = groundLevel(x,z);
    jet.userData.keepElevation = true;
    parent.add(jet);
    poolRings.push({ x, z, jet, drops });
    lightMarker(parent, x + 1.8, .54, z + 2.2, 14, 34, 0xffa958);
  }

  function buildWeatherOperations(parent, x, z) {
    const building = new THREE.Group();
    building.position.set(x, 0, z);
    building.rotation.y = weatherStationFacing;
    parent.add(building);
    const { halfWidth, halfDepth, height } = weatherStation;
    paving(parent, "plaza", halfDepth * 2 + 1.1, halfWidth * 2 + 1.1, x - .35, .016, z, 1.8);

    const wall = 0xd0dcd7, frame = 0x31494e, trim = 0x47777b;
    const front = halfDepth, doorHalf = 1.22;
    const sill = 1.02, lintel = 2.80;
    function windowBay(cx, cz, width, angle) {
      const bay = new THREE.Group();
      bay.position.set(cx, 0, cz);
      bay.rotation.y = angle;
      building.add(bay);
      box(width, sill, .20, 0, sill / 2, 0, wall, bay);
      box(width, height - lintel, .20, 0, (lintel + height) / 2, 0, wall, bay);
      for (const crossbar of [sill, lintel, (sill + lintel) / 2]) {
        box(width, .062, .23, 0, crossbar, 0, frame, bay);
      }
      for (const mullion of [-width / 2 + .04, 0, width / 2 - .04]) {
        box(.07, lintel - sill, .23, mullion, (sill + lintel) / 2, 0, frame, bay);
      }
      const glass = addMesh(new THREE.PlaneGeometry(width - .12, lintel - sill), 0x8fcbd0, bay);
      glass.position.y = (sill + lintel) / 2;
      glass.material.setValues({ side: THREE.DoubleSide, transparent: true, opacity: .20, depthWrite: false });
    }
    for (const side of [-1, 1]) {
      const edge = side * halfWidth;
      windowBay(edge, 0, halfDepth * 2, side * Math.PI / 2);
      blockWeatherStation(edge, 0, .23, halfDepth + .19);
      const bayCenter = side * (doorHalf + halfWidth) / 2;
      windowBay(bayCenter, front, halfWidth - doorHalf, 0);
      blockWeatherStation(bayCenter, front, (halfWidth - doorHalf) / 2 + .11, .24);
      box(.095, lintel, .26, side * doorHalf, lintel / 2, front, frame, building);
    }

    box(halfWidth * 2 + .2, height, .20, 0, height / 2, -halfDepth, wall, building);
    blockWeatherStation(0, -halfDepth, halfWidth + .18, .23);
    box(2 * doorHalf, height - lintel, .20, 0, (lintel + height) / 2, front, wall, building);
    box(2 * doorHalf + .12, .10, .30, 0, lintel, front, frame, building);
    box(halfWidth * 2 + .39, .22, halfDepth * 2 + .38, 0, height + .08, 0, frame, building).castShadow = true;
    box(halfWidth * 2 + .39, .16, .15, 0, height + .21, front + .19, trim, building);
    box(2.75, .12, .83, 0, lintel + .10, front + .31, trim, building);
    const sign = label("WEATHER STATION", 3.32, .51, building, 70, true);
    sign.position.set(0, height - .45, front + .12);

    const radomeX = -1.67, radomeZ = -.47;
    cylinder(.51, .67, .42, trim, building).position.set(radomeX, height + .41, radomeZ);
    const radome = addMesh(new THREE.SphereGeometry(.64, 28, 14), 0xeeeee4, building, true);
    radome.scale.y = .88;
    radome.position.set(radomeX, height + 1.01, radomeZ);
    cylinder(.64, .64, .042, 0x9aadb3, building).position.set(radomeX, height + 1.01, radomeZ);

    const solarPanel = new THREE.Group();
    solarPanel.position.set(1.25, height + .42, -.55);
    solarPanel.rotation.x = -.36;
    building.add(solarPanel);
    box(1.71, .10, 1.08, 0, 0, 0, 0x9cabae, solarPanel);
    for (const column of [-.54, 0, .54]) {
      for (const row of [-.24, .24]) {
        box(.50, .014, .44, column, .059, row, 0x274660, solarPanel);
      }
    }
    for (const unit of [-1, 1]) {
      const housing = box(.99, .039, .21, unit * 1.47, height - .14, .62, frame, building);
      housing.castShadow = false;
      box(.89, .018, .12, unit * 1.47, height - .17, .62, 0xd9e9dc, building, false);
    }
    lightMarker(parent, x, 2.78, z + .6, 8, 35, 0xe0ecff);
    lightMarker(parent, x, 2.42, z + front + .30, 6, 18, 0xd9e9ef);
  }


  function plazaInlay(parent) {
    const inlay = new THREE.Group();
    inlay.position.set(0, .018, 30.1);
    inlay.rotation.x = -Math.PI / 2;
    parent.add(inlay);
    const stone = addMesh(new THREE.CircleGeometry(3.05, 10), 0xb6a184, inlay, true);
    stone.receiveShadow = true;
    const border = addMesh(new THREE.RingGeometry(2.78, 2.87, 10), 0x63493c, inlay, true);
    border.position.z = .004;
    const star = addMesh(new THREE.ShapeGeometry(parolShape(5)), 0x965a48, inlay, true);
    star.scale.setScalar(2.5);
    star.position.z = .006;
    const center = addMesh(new THREE.ShapeGeometry(parolShape(5)), 0xe2c995, inlay, true);
    center.scale.setScalar(2.15);
    center.position.z = .008;
    const elevation = groundLevel(inlay.position.x, inlay.position.z);
    for (const mesh of inlay.children) {
      const vertices = mesh.geometry.attributes.position;
      for (let i = 0; i < vertices.count; i++) {
        const x = inlay.position.x + vertices.getX(i) * mesh.scale.x;
        const z = inlay.position.z - vertices.getY(i) * mesh.scale.y;
        vertices.setZ(i, (groundLevel(x, z) - elevation) / mesh.scale.z);
      }
      mesh.geometry.computeVertexNormals();
      mesh.geometry.computeBoundingSphere();
    }
  }

  function addRoamingAnimal(parent, cat, route, options = {}) {
    const animal = new THREE.Group();
    const color = options.color ?? (cat ? 0xb87c49 : 0xc28b56);
    const dark = options.dark ?? (cat ? 0x74482e : 0x37302c);
    const groundY = options.groundY ?? groundLevel;
    const body = addMesh(new THREE.SphereGeometry(1, 10, 8), color, animal, true);
    body.position.y = cat ? .45 : .42;
    body.scale.set(cat ? .20 : .26, cat ? .21 : .24, cat ? .43 : .40);
    const head = addMesh(new THREE.SphereGeometry(cat ? .19 : .23, 10, 8), color, animal, true);
    head.position.set(0, cat ? .61 : .64, cat ? .38 : .32);
    const nose = addMesh(new THREE.SphereGeometry(cat ? .06 : .052, 8, 6), cat ? dark : 0x171615, animal, true);
    nose.position.set(0, cat ? .56 : .575, cat ? .55 : .555);
    if (!cat) {
      const mask = addMesh(new THREE.SphereGeometry(1, 10, 8), 0x4b4541, animal, true);
      mask.position.set(0, .59, .49);
      mask.scale.set(.145, .088, .075);
      for (const side of [-1, 1]) {
        const muzzle = addMesh(new THREE.SphereGeometry(1, 8, 6), 0xe4d5bd, animal, true);
        muzzle.position.set(side * .043, .545, .535);
        muzzle.scale.set(.060, .045, .065);
        const eye = addMesh(new THREE.SphereGeometry(.030, 9, 7), 0x241d19, animal, true);
        eye.position.set(side * .091, .685, .565);
        const glint = addMesh(new THREE.SphereGeometry(.009, 6, 5), 0xf6eee2, animal, true);
        glint.position.set(side * .084, .696, .592);
        const brow = addMesh(new THREE.SphereGeometry(1, 8, 6), 0x55443a, animal, true);
        brow.position.set(side * .092, .727, .506);
        brow.scale.set(.05, .015, .025);
        const cheek = addMesh(new THREE.SphereGeometry(1, 8, 6), 0xd29b61, animal, true);
        cheek.position.set(side * .18, .59, .30);
        cheek.scale.set(.065, .09, .105);
      }
      const chest = addMesh(new THREE.SphereGeometry(1, 8, 6), 0xf0e7d6, animal, true);
      chest.position.set(0, .37, .24);
      chest.scale.set(.19, .24, .17);
      for (const side of [-1, 1]) {
        const ruff = addMesh(new THREE.SphereGeometry(.105, 8, 6), 0xf0e7d6, animal, true);
        ruff.position.set(side * .12, .43, .29);
        ruff.scale.set(.78, 1.25, .9);
      }
      const collar = addMesh(new THREE.TorusGeometry(.145, .018, 6, 18), 0x292326, animal, true);
      collar.position.set(0, .49, .245);
      collar.rotation.x = Math.PI / 2;
      const collarTrim = addMesh(new THREE.TorusGeometry(.15, .007, 5, 18), 0x9d3d49, animal, true);
      collarTrim.position.copy(collar.position);
      collarTrim.rotation.copy(collar.rotation);
      const tag = addMesh(new THREE.SphereGeometry(.026, 8, 6), 0xb89856, animal, true);
      tag.position.set(0, .43, .39);
    }
    const eyes = [];
    if (cat) {
      for (const side of [-1, 1]) {
        const eye = addMesh(new THREE.SphereGeometry(.027, 8, 6), options.eyeColor ?? 0xd5c45b, animal, true);
        eye.position.set(side * .075, .635, .522);
        eyes.push(eye);
        for (let i = -1; i <= 1; i++) {
          const y = .565 + i * .022;
          const whisker = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * .045, y, .55),
            new THREE.Vector3(side * .15, y + i * .018, .57),
            new THREE.Vector3(side * .255, y + i * .045, .575),
          ]);
          addMesh(new THREE.TubeGeometry(whisker, 6, .006, 4, false), 0xd3cfc5, animal, true);
        }
      }
    }
    const tail = new THREE.Group();
    tail.position.set(0, cat ? .51 : .46, cat ? -.35 : -.34);
    animal.add(tail);
    if (cat) {
      const tailTip = cylinder(.022, .04, .34, dark, tail);
      tailTip.position.set(0, .075, -.14);
      tailTip.rotation.x = -Math.PI * .34;
    } else {
      const tailTip = addMesh(new THREE.SphereGeometry(1, 9, 7), 0xc28b56, tail, true);
      tailTip.position.set(0, .09, -.12);
      tailTip.scale.set(.075, .09, .17);
      const tailTuft = addMesh(new THREE.SphereGeometry(.07, 8, 6), 0xd7ad7a, tail, true);
      tailTuft.position.set(0, .14, -.22);
      tailTuft.scale.set(.9, 1, 1.2);
    }
    const legs = [];
    for (const side of [-1, 1]) {
      const ear = addMesh(new THREE.ConeGeometry(cat ? .088 : .105, cat ? .21 : .30, 5), cat ? dark : color, animal, true);
      ear.position.set(side * (cat ? .122 : .15), cat ? .75 : .86, cat ? .38 : .29);
      ear.rotation.z = -side * (cat ? .16 : .18);
      if (!cat) {
        const innerEar = addMesh(new THREE.ConeGeometry(.058, .20, 5), 0x604034, animal, true);
        innerEar.position.set(side * .15, .875, .355);
        innerEar.rotation.z = -side * .18;
      }
      for (const end of [-1, 1]) {
        const leg = new THREE.Group();
        leg.position.set(side * (cat ? .14 : .15), cat ? .37 : .31, end * (cat ? .25 : .24));
        cylinder(.042, .047, cat ? .34 : .24, dark, leg).position.y = cat ? -.17 : -.12;
        animal.add(leg);
        legs.push({ leg, diagonal: side * end, end });
      }
    }
    animal.scale.setScalar(cat ? .65 : 1);
    const [x, z] = route[0];
    animal.position.set(x, groundY(x, z), z);
    parent.add(animal);
    const sound = new Audio(cat ? "./audio/cat-meow.wav" : "./audio/dog-bark.wav");
    sound.preload = "none";
    roamingAnimals.push({ animal, route, legs, tail, body, head, sound, eyes, groundY, cat, dog: !cat, state: "roam",
      stateTimer: cat ? 16 + Math.random() * 15 : 20 + Math.random() * 16,
      next: 1, direction: 1, pause: cat ? .55 : .25, speed: cat ? .9 : 1.2, stride: 0,
      soundDelay: 3 + Math.random() * 5, secondFloorOnly: options.secondFloorOnly ?? false });
  }

  function animateAnimals(dt) {
    for (const pet of roamingAnimals) {
      const { animal, route, legs, tail } = pet;
      if ((pet.cat || pet.dog) && pet.stateTimer <= 0) {
        const states = pet.cat ? ["roam", "sit", "groom", "sleep"] : ["roam", "sit"];
        let nextState = states[Math.floor(Math.random() * states.length)];
        if (nextState === pet.state) nextState = "roam";
        pet.state = nextState;
        pet.stateTimer = nextState === "roam" ? 18 + Math.random() * 22 : pet.dog ? 8 + Math.random() * 8 : 5 + Math.random() * 12;
        pet.pause = nextState === "roam" ? .15 : 0;
      }
      if (pet.cat || pet.dog) pet.stateTimer -= dt;
      const [x, z] = route[pet.next];
      const dx = x - animal.position.x, dz = z - animal.position.z;
      const distance = Math.hypot(dx, dz);
      const step = pet.speed * dt;
      const resting = (pet.cat || pet.dog) && pet.state !== "roam";
      const moving = !resting && pet.pause <= 0 && distance > step;
      if (pet.pause > 0) {
        pet.pause -= dt;
      } else if (!moving) {
        if (!resting) animal.position.set(x, pet.groundY(x, z), z);
        pet.pause = .4 + Math.random() * 2;
        if (Math.random() < .25) pet.direction *= -1;
        if (!resting) pet.next = (pet.next + pet.direction + route.length) % route.length;
      } else {
        animal.position.x += dx * step / distance;
        animal.position.z += dz * step / distance;
        animal.position.y = pet.groundY(animal.position.x, animal.position.z);
        const turn = Math.atan2(dx, dz) - animal.rotation.y;
        animal.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 7);
        pet.stride += step * 13;
      }
      for (const { leg, diagonal, end } of legs) {
        leg.rotation.x = moving ? Math.sin(pet.stride) * diagonal * .46 : 0;
        leg.visible = !(pet.cat && pet.state === "sleep");
        leg.rotation.z = pet.cat && pet.state === "groom" && diagonal < 0 ? -.65 : 0;
        if (pet.dog) {
          const seated = pet.state === "sit";
          leg.position.y = seated ? (end < 0 ? .28 : .31) : .31;
          leg.position.z = seated && end < 0 ? -.18 : end * .24;
          leg.rotation.x = seated ? (end < 0 ? -.88 : .04) : moving ? Math.sin(pet.stride) * diagonal * .30 : 0;
        }
      }
      tail.rotation.y = reduceMotion.matches ? 0 : Math.sin(worldTime * (pet.dog && pet.state === "sit" ? 9 : pet.state === "sleep" ? 1.6 : 4) + pet.speed) *
        (pet.dog ? (pet.state === "sit" ? .62 : .30) : pet.state === "sleep" ? .08 : .25);
      if (pet.dog) {
        const seated = pet.state === "sit";
        pet.body.position.y = seated ? .39 : .42;
        pet.body.rotation.x = seated ? -.22 : 0;
        pet.head.position.y = seated ? .68 : .64;
      }
      if (pet.cat) {
        pet.body.scale.set(.20, pet.state === "sleep" ? .15 : .21, pet.state === "sleep" ? .36 : .43);
        pet.head.rotation.x = pet.state === "groom" ? -.35 + Math.abs(Math.sin(worldTime * 7)) * .12 : pet.state === "sleep" ? .12 : 0;
        animal.rotation.z = pet.state === "sleep" ? -.13 : pet.state === "sit" || pet.state === "groom" ? -.05 : 0;
        for (const eye of pet.eyes) eye.visible = pet.state !== "sleep";
      }
      if (!soundEnabled || modalOpen() || (pet.secondFloorOnly ? surface !== "upper" : surface !== "plaza" && surface !== "garden")) continue;
      const proximity = Math.max(0, 1 - camera.position.distanceTo(animal.position) / 12);
      if (!proximity) continue;
      pet.soundDelay -= dt;
      if (pet.soundDelay <= 0 && performance.now() >= captionUntil) {
        pet.soundDelay = 10 + Math.random() * 12;
        pet.sound.volume = .36 * proximity;
        pet.sound.play().catch(() => {});
      }
    }
  }

  function buildPark() {
    const garden = new THREE.Group();
    scene.add(garden);
    const glowStart = warmObjects.children.length;
    paving(garden, "grass", 132, 122, 0, -.082, 0, 6);
    paving(garden, "plaza", 31.1, 27.4, 0, -.027, 30.68, 4.7);
    paving(garden, "marble", 7.2, 29.0, 0, -.013, 31.8, 2.3);
    paving(garden, "plaza", 8.4, 32, 0, -.018, -31.0, 3.7);
    paving(garden, "plaza", 34, 6.15, 0, -.023, -23.1, 3.25);
    paving(garden, "plaza", 35, 6.6, 0, -.023, -41.1, 3.25);
    const { x: sculptureX, z: sculptureZ } = sculptureLocation;
    paving(garden, "marble", 17.4, 7.8, sculptureX, -.015, sculptureZ + 2.0, 2.5);
    const sculptureWidth = addGardenSculpture(THREE, garden);
    parkBlocks.push({ x: sculptureX, z: sculptureZ, rx: sculptureWidth / 2 + .28, rz: 1.48 });
    for (const offset of [-4.8, 0, 4.8]) {
      lightMarker(garden, sculptureX + offset, 1.35, sculptureZ + 1.6, 7.4, 21, 0xffdcad);
    }
    for (const side of [-1, 1]) {
      paving(garden, "plaza", 4.0, 22.4, side * 12, -.022, -32.2, 3.4);
      paving(garden, "marble", 3.8, 10.9, side * 5.7, -.009, -19.9, 2.1);
      gardenBed(garden, side * 10.7, 29.2, 9.1);
      gardenBed(garden, side < 0 ? -21.0 : 30.8, side < 0 ? -27.5 : -31.2, 9.3);
      gardenBed(garden, side < 0 ? -19.4 : 20.7, 34.8, 7.8);
      gardenBench(garden, side * 7.72, 26.0, -side * Math.PI / 2);
      gardenBench(garden, side * 12.24, -34.4, -side * Math.PI / 2);
      gardenBench(garden, side * 15.4, -22.5, Math.PI);
      for (const [x, z, size, palm] of [
        [9.8, 20.9, .90, true], [17.3, 24.3, 1.14, false], [19.8, 41.5, 1.1, true],
        [23.2, 17.9, 1.04, true],
        [16.8, -19.8, 1.02, false], [23.2, -27.7, 1.28, false], [20.9, -44.1, 1.16, true],
        [13.8, -46.0, 1.09, false], [23.6, -48.7, 1.37, false],
      ]) {
        const nearExhibits = side < 0 && (z === -44.1 || z === -46.0);
        if (side > 0 && (z === -27.7 || z === -44.1 || z === 41.5)) continue;
        gardenTree(garden, side * x, nearExhibits ? z - 4.2 : z, size, palm);
      }
      for (const z of [23.4, 30.4, 37.6, 44.8]) placeBollard(garden, side * 4.65, z);
      for (const z of [-19.6, -25.2, -36.5, -43.6]) placeBollard(garden, side * 8.3, z);
      for (const z of [23.9, 33.2, 43.45]) placeLamppost(garden, side * 6.08, z, z === 33.2);
      for (const z of [-24.4, -41.6]) placeLamppost(garden, side * 9.28, z);
    }

    plazaInlay(garden);
    buildMoonGate(garden);
    for (const side of [-1, 1]) {
      if (side < 0) gardenBed(garden, -13.85, 36.75, 2.55);
      gardenBench(garden, side < 0 ? -8.85 : 17.8, side < 0 ? 38.75 : 40.2, -side * Math.PI / 2);
    }

    paving(garden, "plaza", 10.0, 5.8, 12.7, -.004, 40.2, 2.05);
    for (const z of [37.65, 42.7]) placeBollard(garden, 8.35, z);
    lightMarker(garden, 12.3, 1.55, 40.15, 9, 25);

    // Recess the shaded seats along the west side of the pool.
    for (const z of [-29.8, -37.8]) {
      paving(garden, "plaza", 3.4, 3.5, -14.25, -.017, z, 2);
      gardenBench(garden, -14.75, z, Math.PI / 2);
      gardenTree(garden, -17.2, z - .8, .87);
      placeBollard(garden, -13.6, z - 1.35);
    }

    createPool(garden, 0, -32.1);
    buildWeatherOperations(garden, weatherStation.x, weatherStation.z);
    lightMarker(garden, 0, 3.8, hallZ + 4.9, 21, 58);
    lightMarker(garden, -7.4, 3.6, -23.2, 19, 37);

    marker(garden, -2.75, 31.7, 0, "Museum Grounds",
      "Follow the front promenade into the Grand Lobby. The rear garden is reached through either arch beyond the staircase. Hold Shift while moving to sprint.");
    marker(garden, 5.42, 22.45, 0, "Capiz and Stone",
      "The entrance pairs a civic museum portico with capiz-style window panels, woven ventanillas and the deep eaves of bahay na bato architecture.");
    marker(garden, -9.10, -23.65, Math.PI, "Hardin ng Museo",
      "Follow the garden path around the reflecting pool to the Weather Station.");
    marker(garden, 1.45, -26.75, 0, "Reflecting Pool",
      "The fountain sends ripples across the central pool. You can pause and restart the fountain from this panel.", (button) => {
        fountainOn = !fountainOn;
        button.textContent = fountainOn ? "Pause fountain" : "Start fountain";
      });
    marker(garden, -11.0, 36.65, .3, "Garden Plantings",
      "The beds are inspired by sampaguita and gumamela plantings. Palms and broad tropical tree canopies frame the promenade.");

    const fixedDecor = [...garden.children];
    visitors = gardenVisitors;
    roomGroup = garden;
    addVisitor(0, [
      { x: -4, z: 37, pause: .7 }, { x: -4, z: 22.4, pause: 2.4 },
      { x: -2.2, z: 21.0, pause: 2.5 }, { x: -2.7, z: 38.4, pause: 1.2 },
    ], 2);
    seatPlazaVisitor(1, 17.8, 40.2, -Math.PI / 2);
    seatPlazaVisitor(3, -8.85, 38.75, Math.PI / 2);
    addVisitor(2, [
      { x: -8.0, z: -24.4, pause: 2.2 }, { x: -8, z: -39.5, pause: 1.4 },
      { x: -3.3, z: -40.0, pause: 2.3 }, { x: -10.0, z: -24.5, pause: 1.1 },
    ], 3);

    const terraceStart = garden.children.length;
    terraceCampus(garden);
    fixedDecor.push(...garden.children.slice(terraceStart));
    buildGardenExhibits(garden);
    buildGardenStair(garden);
    buildFestival(garden);
    settleGarden(garden,glowStart);
    garden.updateWorldMatrix(true, true);
    const decorMeshes = [];
    for (const part of fixedDecor) part.traverse(object => { if (object.isMesh) decorMeshes.push(object); });
    batchStaticBoxes(garden, decorMeshes, true);
    addRoamingAnimal(garden, false, [[-3.8,43.5],[-7.2,42.1],[-9.2,38.3],[-8.0,33.4],[-5.1,30.4],[-1.8,29.2],[2.8,30.1],[6.6,32.2],[8.7,36.0],[9.0,40.8],[6.8,44.1],[3.3,45.0],[-.2,43.8],[-2.5,40.8],[-5.2,37.0],[-3.6,33.2],[.5,34.0],[4.3,37.3],[3.2,41.0]]);
    addRoamingAnimal(garden, true, [[-9.6, -29.2], [-9.5, -34], [-10.2, -38], [-10.7, -33]], { eyeColor: 0x4da3ff });
    campusVisitors(garden);
    festivalWalkers(garden);
    buildWeatherStation(garden);

    addFloatingParols();
  }

  function parkPlace(x, z) {
    const outlook = z > -57 && z < -54 && x > -19.5 && x < -10.1;
    const entry = Math.abs(x) < 3.62 && z > 54.35 && z < 56.7;
    const worldEdge = Math.abs(x) < 48 && Math.abs(z) < 54.15 || outlook || entry;
    const friendly = z > 0 ? Math.abs(x) < 3.12 : Math.abs(Math.abs(x) - 5.7) < 1.55;
    const sideWalk = Math.abs(x) > 39.55;
    const outside = sideWalk || Math.abs(z) > hallZ + .45 || (friendly && Math.abs(z) >= hallZ - .31);
    if (!worldEdge || !outside) return;
    const bridge = Math.abs(x) < 1.12 && z > -36.4 && z < -27;
    if (!bridge && parkBlocks.some((b) => Math.abs(x-b.x)<b.rx && Math.abs(z-b.z)<b.rz)) return;
    if (Math.abs(x-gardenStair.x)<gardenStair.half+.23 && z>gardenStair.bottom+.15 && z<gardenStair.top) return;
    const path = sideWalk && Math.abs(z)<23 ? "covered-walk" : z>0 ? "plaza" : "garden";
    return { surface: path, y: groundLevel(x,z) + (bridge ? .39 : 0) };
  }

  const lighting = {
    day: {
      sky: 0xb6d5ed, fog: 0xc8dce9, density: .0055,
      ambient: 0xe3edff, ground: 0xb9a38b, ambientIntensity: 1.55,
      sun: 0xffd5a0, sunIntensity: 1.7, position: [-34, 25, 19],
    },
    noon: {
      sky: 0x8fc9ec, fog: 0xc2dceb, density: .0035,
      ambient: 0xe9f6ff, ground: 0xc3b5a1, ambientIntensity: 1.8,
      sun: 0xfff3dc, sunIntensity: 2.15, position: [-8, 57, 10],
    },
    night: {
      sky: 0x253449, fog: 0x253449, density: .0097,
      ambient: 0x96afd5, ground: 0x8f6951, ambientIntensity: 1.13,
      sun: 0x9cb5e5, sunIntensity: 1.30, position: [18, 29, -20],
    },
  };

  let nightStrength = 1;
  let lightingTransition;
  let lightingInitialized = false;

  function setTimeOfDay(time) {
    const preset = lighting[time];
    const colors = [
      [scene.background, preset.sky], [scene.fog.color, preset.fog],
      [ambient.color, preset.ambient], [ambient.groundColor, preset.ground],
      [fill.color, preset.sun],
    ].map(([color, target]) => ({ color, from: color.clone(), to: new THREE.Color(target) }));
    const fromPosition = fill.position.clone();
    const toPosition = new THREE.Vector3(...preset.position);
    const lerp = THREE.MathUtils.lerp;
    const from = {
      density: scene.fog.density, ambient: ambient.intensity,
      sun: fill.intensity, night: nightStrength,
    };
    const toNight = time === "night" ? 1 : 0;
    const apply = (amount) => {
      for (const { color, from, to } of colors) color.lerpColors(from, to, amount);
      scene.fog.density = lerp(from.density, preset.density, amount);
      ambient.intensity = lerp(from.ambient, preset.ambientIntensity, amount);
      fill.intensity = lerp(from.sun, preset.sunIntensity, amount);
      fill.position.lerpVectors(fromPosition, toPosition, amount);
      nightStrength = lerp(from.night, toNight, amount);
      skyNight.visible = nightStrength > 0;
      for (const { material, userData } of skyNight.children) {
        if (material.uniforms) material.uniforms.nightOpacity.value = nightStrength;
        else material.opacity = userData.nightOpacity * nightStrength;
      }
      for (const { glowBody } of lamps) glowBody.material.emissiveIntensity = lerp(.25, 1.65, nightStrength);
      for (const entry of siteLights) entry.currentIntensity = entry.intensity * lerp(.2, 1, nightStrength);
      renderer.shadowMap.needsUpdate = true;
    };
    lightingTransition = undefined;
    if (lightingInitialized && !reduceMotion.matches) {
      lightingTransition = { start: performance.now(), apply };
    } else {
      apply(1);
    }
    lightingInitialized = true;
  }

  function animateLighting() {
    if (!lightingTransition) return;
    const { start, apply } = lightingTransition;
    const elapsed = performance.now() - start;
    const amount = reduceMotion.matches ? 1 : THREE.MathUtils.smoothstep(elapsed, 0, 1400);
    apply(amount);
    if (amount === 1) lightingTransition = undefined;
  }

  function animatePark(dt) {
    animateAnimals(dt);
    parolTime += dt;
    for (const { group, baseX, baseY, baseZ, phase, rate, heading, reach, sideLane } of lanterns) {
      group.visible = inView(baseX, baseY, baseZ, reach + 3);
      if (!group.visible) continue;
      const drift = parolTime * rate + phase;
      const along = Math.sin(drift) * reach;
      const across = Math.sin(drift * .67 + heading) * reach * .25;
      group.position.set(
        baseX + (sideLane ? across * .25 : along * Math.cos(heading) - across * Math.sin(heading)),
        baseY + Math.sin(drift * .75 + phase) * .85,
        baseZ + (sideLane ? along : along * Math.sin(heading) + across * Math.cos(heading))
      );
      if (!reduceMotion.matches) {
        group.rotation.set(.035 * Math.cos(drift), .22 * Math.sin(drift * .8 + heading),
          .045 * Math.sin(drift));
      } else {
        group.rotation.set(0, 0, 0);
      }
    }
    if (water) water.material.uniforms.time.value = worldTime;
    for (const { x, z, jet, drops } of poolRings) {
      jet.visible = fountainOn && inView(x, jet.position.y + 1.4, z, 2.5);
      if (!jet.visible) continue;
      const positions = jet.geometry.attributes.position;
      drops.forEach(({ angle, phase, radius }, i) => {
        const t = (worldTime * .72 + phase) % 1;
        positions.setXYZ(i, x + Math.cos(angle) * t * radius, .82 + 4.5 * t * (1 - t) - .60 * t,
          z + Math.sin(angle) * t * radius);
      });
      positions.needsUpdate = true;
    }
  }

  function buildEnvironment() {
    skyNight.add(createSky());
    createStars(skyNight);
    const moon = addMesh(new THREE.SphereGeometry(3.6, 21, 16), 0xffecd0, skyNight);
    moon.position.set(53, 48, -93);
    moon.material.toneMapped = false;
    glow(skyNight, 0x95b3eb, 53, 48, -93, 28, .5);
    for (const child of skyNight.children) {
      child.userData.nightOpacity = child.material.opacity;
      child.material.transparent = true;
      child.material.depthWrite = false;
    }
    scene.add(skyNight, warmObjects);
    buildPark();
  }

  let atriumRoot;
  const gardenStair = { x: 12.55, half: 1.42, bottom: -30.25, top: -18.36 };

  function groundLevel(x, z) {
    const front = THREE.MathUtils.clamp((z - 20.5) / 23.2, 0, 1);
    if (front > 0) {
      const step = front * 5;
      const terraces = (Math.floor(step) + THREE.MathUtils.smoothstep(step % 1, .57, .86)) / 5;
      const pathBlend = 1 - THREE.MathUtils.smoothstep(Math.abs(x), 3.2, 4.65);
      return -2.25 * THREE.MathUtils.lerp(front, terraces, pathBlend);
    }
    if (z < -16) return -1.72 * THREE.MathUtils.smoothstep(-z, 17, 26);
    return 0;
  }

  function gradePaving(mesh) {
    const { width, height } = mesh.geometry.parameters;
    const positions = mesh.position;
    const old = mesh.geometry;
    mesh.geometry = new THREE.PlaneGeometry(width, height,
      Math.min(150, Math.ceil(width * (height > 11 ? 2.35 : 1.15))),
      Math.min(150, Math.ceil(height * (height > 11 ? 2.35 : 1.15))));
    const vertices = mesh.geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      vertices.setZ(i, groundLevel(positions.x + vertices.getX(i), positions.z - vertices.getY(i)));
    }
    mesh.geometry.computeVertexNormals();
    mesh.geometry.computeBoundingSphere();
    old.dispose();
  }

  function settleGarden(root, glowStart) {
    for (const object of root.children) {
      if (object.userData.terrainPaving) gradePaving(object);
      else if (!object.userData.keepElevation) object.position.y += groundLevel(object.position.x, object.position.z);
    }
    for (const object of warmObjects.children.slice(glowStart)) {
      object.position.y += groundLevel(object.position.x, object.position.z);
    }
  }

  function walkwayStructure(parent, x, centerZ, length, angle = 0) {
    const arcade = new THREE.Group();
    arcade.position.set(x, 0, centerZ);
    arcade.rotation.y = angle;
    parent.add(arcade);
    dress(box(5.0, .26, length, 0, 3.39, 0, carvedWood, arcade), "roof", 3, 7);
    for (const side of [-1, 1]) {
      box(.12, .24, length, side * 2.48, 3.25, 0, brass, arcade);
      for (let z = -length / 2 + .55; z < length / 2; z += 3.65) {
        const support = box(.18, 3.23, .20, side * 2.22, 1.62, z, carvedWood, arcade);
        dress(support, "timber", 1, 2);
        const worldZ = centerZ + Math.cos(angle) * z - Math.sin(angle) * side * 2.22;
        const worldX = x + Math.cos(angle) * side * 2.22 + Math.sin(angle) * z;
        parkBlocks.push({ x: worldX, z: worldZ, rx: .31, rz: .31 });
      }
    }
  }

  function bastionWalls(parent) {
    const group = new THREE.Group();
    group.userData.keepElevation = true;
    parent.add(group);
    const stone = 0xa29176;
    function wall(w, d, x, z) {
      const face = dress(box(w, 5.15, d, x, .84, z, stone, group), "limestone",
        Math.max(1, Math.round(Math.max(w, d) / 3.4)), 2);
      face.castShadow = true;
      face.receiveShadow = true;
      box(w + .24, .33, d + .24, x, 3.43, z, 0x8b795f, group);
      box(w + .35, .40, d + .35, x, -1.09, z, 0xb3a184, group);
    }
    function garita(x, z) {
      cylinder(.54, .62, 1.65, stone, group).position.set(x, 3.88, z);
      cylinder(.69, .61, .17, 0x988365, group).position.set(x, 4.69, z);
      const cap = addMesh(new THREE.ConeGeometry(.69, .89, 12), 0x896347, group, true);
      cap.position.set(x, 5.18, z);
      box(.21, .38, .075, x, 4.03, z + .56, 0x40382d, group);
    }
    const battlements = [];
    for (const side of [-1, 1]) {
      wall(1.58, 108, side * 49.1, 0);
      for (let z = -54; z < 55; z += 2.15) battlements.push([side * 49.1, z]);
      for (const end of [-1, 1]) {
        const bastion = cylinder(3.47, 4.13, 5.2, stone, group);
        bastion.position.set(side * 48.2, .62, end * 54.8);
        dress(bastion, "limestone", 4, 2);
        cylinder(3.62, 3.55, .29, 0xa08765, group).position.set(side * 48.2, 3.38, end * 54.8);
        garita(side * 47.0, end * 53.0);
      }
    }
    wall(45.9, 1.65, -26.92, 55.42);
    wall(45.9, 1.65, 26.92, 55.42);
    wall(27, 1.72, -35.5, -55.1);
    wall(57.2, 1.72, 20.25, -55.1);
    for (let x = -47; x <= 47; x += 2.15) {
      if (Math.abs(x) > 4.1) battlements.push([x, 55.42]);
      if (x < -22.4 || x > -7.9) battlements.push([x, -55.1]);
    }
    const capGeometry = new THREE.BoxGeometry(1.0, .53, 1.20);
    const caps = new THREE.InstancedMesh(capGeometry, new THREE.MeshStandardMaterial({ color: 0xa29882, roughness: .86 }), battlements.length);
    battlements.forEach(([x,z], index) => caps.setMatrixAt(index, new THREE.Matrix4().makeTranslation(x, 3.84, z)));
    group.add(caps);
    const gate = new THREE.Group();
    gate.position.y = -1.18;
    group.add(gate);
    arch(gate, 0, 55.49, 3.94, 1.78, -1);
    arch(gate, -14.8, -55.08, 5.75, 1.45, 1);
    const sign = label("Puerta del Museo", 4.3, .56, gate, 55);
    sign.position.set(0, 2.95, 55.12); sign.rotation.y = Math.PI;
    for (let i = 0; i < 10; i++) {
      const hill = addMesh(new THREE.IcosahedronGeometry(1, 2), i % 2 ? 0x687e69 : 0x597566, group, true);
      hill.scale.set(19 + i % 3 * 7, 5.1 + i % 3 * 2.7, 11.5);
      hill.position.set(-63 + i * 14, -2, -68 - (i % 2) * 9);
    }
    marker(parent, -18.3, -49.0, 0, "Baluarte Overlook",
      "The campus ramparts are inspired by the walls, bastions and garitas of Intramuros. The opening frames a view of the hills beyond the garden.");
  }

  function terraceCampus(parent) {
    paving(parent, "plaza", 4.8, 22, -8.1, -.006, 32.4, 2.8);
    paving(parent, "marble", 14, 6.4, 0, -.005, 47.0, 2.7);
    for (const side of [-1, 1]) {
      const sx = side * 42.25;
      paving(parent, "plaza", 5.65, 65, sx, -.019, 0, 3.5);
      paving(parent, "plaza", 29.2, 5.6, side * 35.25, -.013, 25.1, 3.5);
      paving(parent, "plaza", 33.8, 5.35, side * 35.1, -.013, -24.6, 3.5);
      for (const segment of exteriorWalkSegments(wings, { side, x: sx, centerZ: -.2,
        length: 24.8, roomWidth: width, hallX })) {
        walkwayStructure(parent, sx, segment.centerZ, segment.length);
      }
      for (const z of [-41, -30, 30, 41]) {
        const treeZ = side < 0 && z === -30 ? -36 : z;
        if (side < 0 && z === 30) gardenTree(parent, -22.9, 29.8, 1.06, true);
        else gardenTree(parent, side * 33.5, treeZ, 1.06 + (z < 0 ? .11 : 0), z > 0);
        if (z === -41 || z === 41) gardenTree(parent, side * 46.2, z + 4.7, 1.30, false);
      }
      for (const z of [-32,-19, 1, 18, 31]) placeBollard(parent, side * 44.8, z);
      for (const z of [25.5, 29.8, 34.15, 38.45, 42.9]) {
        box(2.45, .26, .28, side * 5.2, .10, z, outdoorStone, parent);
      }
    }
    paving(parent, "marble", 13, 11, -34, .006, 28.5, 2.2);
    for (const x of [-34.35, -29.2]) {
      const z = 32.2;
      gardenBench(parent, x, z, Math.atan2(-31.7 - x, 25.36 - z));
    }
    const sculptureX = -25.5, sculptureZ = 32.2;
    paving(parent, "marble", 4.8, 4.8, sculptureX, .013, sculptureZ, 2.2);
    const sculpture = new THREE.Group();
    sculpture.position.set(sculptureX, 0, sculptureZ);
    parent.add(sculpture);
    box(2.4, .28, 2.4, 0, .14, 0, outdoorStone, sculpture);
    cylinder(.64, .85, .78, carvedWood, sculpture).position.y = .65;
    const figure = addMesh(new THREE.TorusKnotGeometry(.91, .19, 76, 11, 2, 3), 0xb58a54, sculpture, true);
    figure.position.y = 2.00;
    figure.rotation.x = -.56;
    parkBlocks.push({ x: sculptureX, z: sculptureZ, rx: 1.43, rz: 1.43 });
    marker(parent, sculptureX + 1.65, sculptureZ + 1.45, 0, "Sculpture Court",
      "The bronze form traces three paths around an open center. Follow the covered walk to reach the rear garden.");
    lightMarker(parent, sculptureX, 1.3, sculptureZ + 1.8, 6, 14);
    paving(parent, "plaza", 4.0, 10.2, -14.8, .012, -49.0, 1.7);
    walkwayStructure(parent, -22.3, -28.2, 8.8);
    for (let i = 0; i < 3; i++) {
      const z = -27.1 + i * .56;
      box(4.0, .10, .42, 0, -.036, z, outdoorStone, parent);
    }
    const bridge = new THREE.Group();
    bridge.position.set(0, 0, -31.7);
    parent.add(bridge);
    box(2.75, .16, 9.05, 0, .32, 0, carvedWood, bridge);
    for (const side of [-1, 1]) {
      for (let z = -3.92; z <= 4.05; z += 1.30) box(.09, 1.0, .09, side * 1.31, .79, z, carvedWood, bridge);
      box(.11, .12, 8.68, side * 1.31, 1.22, 0, brass, bridge);
    }
    bastionWalls(parent);
  }

  function buildGardenStair(parent) {
    const { x, half, top, bottom } = gardenStair;
    const stair = new THREE.Group();
    stair.userData.keepElevation = true;
    parent.add(stair);
    const low = groundLevel(x, bottom);
    const count = 35, run = (top - bottom) / count;
    for (let i = 0; i < count; i++) {
      const y = low + (upperY - low) * (i + 1) / count;
      box(half * 2, .235, run + .012, x, y - .119, bottom + (i + .5) * run, outdoorStone, stair);
      box(half * 2 - .11, .023, .038, x, y + .006, bottom + i * run + .025, brass, stair);
      if (i % 4 === 0) {
        for (const side of [-1, 1]) box(.10, .98, .10, x + side * (half - .05), y + .36,
          bottom + (i + .5) * run, carvedWood, stair);
      }
    }
    for (const side of [-1, 1]) {
      const bar = box(.095, .10, Math.hypot(top - bottom, upperY - low), x + side * (half - .05),
        (upperY + low) / 2 + .87, (top + bottom) / 2, brass, stair);
      bar.rotation.x = -Math.atan2(upperY - low, top - bottom);
    }
    box(10.4, .31, 3.91, 11.1, upperY - .156, -16.48, outdoorStone, stair);
    paving(stair, "marble", 10.1, 3.73, 11.1, upperY, -16.48, 2.0);
    dress(box(10.56, .28, 4.1, 11.1, upperY + 3.12, -16.74, carvedWood, stair), "roof", 3, 2);
    for (const x of [6.05, 9.25, 14.7, 16.2]) {
      box(.19, 3.15, .19, x, upperY + 1.54, -18.16, carvedWood, stair);
    }
    for (const [center,w] of [[8.53,5.24],[15.0,2.63]]) {
      dress(box(w, .69, .13, center, upperY + .47, -18.34, 0xb69966, stair), "weave", 3, 1);
      box(w, .11, .19, center, upperY + .87, -18.34, brass, stair);
    }
  }

  function sideStairPlace(x, z, from, surface) {
    const { x: cx, half, bottom, top } = gardenStair;
    const lane = Math.abs(x - cx) <= half - .21;
    const inside = x > 6.0 && x < 16.0 && z >= top && z <= -hallZ + .31;
    const door = Math.abs(x - cx) < 1.25;
    if (surface === "balcony") {
      if (inside && z < -hallZ + .295) return { surface: "balcony", y: upperY };
      if (z >= -hallZ + .295 && door && z < -hallZ + .67) return { surface: "upper", y: upperY };
      if (!(lane && z < top && from >= top)) return null;
    } else if (surface === "upper") {
      if (door && z < -hallZ + .30 && z >= -hallZ - .48) return { surface: "balcony", y: upperY };
      return;
    } else if (surface === "garden-stairs") {
      if (!lane) return null;
      if (z < bottom) return parkPlace(x, z) || null;
    } else if (surface === "garden" && lane && from <= bottom && z > bottom) {
      // The garden approach joins the bottom tread.
    } else {
      return;
    }
    if (z >= top) return inside ? { surface: "balcony", y: upperY } : null;
    const low = groundLevel(cx, bottom);
    return { surface: "garden-stairs", y: THREE.MathUtils.lerp(low, upperY,
      THREE.MathUtils.clamp((z - bottom) / (top - bottom), 0, 1)) };
  }

  const tourLandmarks = [
    { x: -3.1, z: 10.4, pause: 4, floor: 0 },
    { x: 3.1, z: 8.6, pause: .2 },
    { x: 8.05, z: 5.65, pause: .2 },
    { x: 10.30, z: 3.25, pause: .3, floor: 0 },
    { x: 7.37, z: 4.9, pause: .1 },
    { x: 1.12, z: 4.8, pause: .1 },
    { x: 1.12, z: -11.65, pause: .3 },
    { x: 13.35, z: -11.65, pause: .1, floor: 1 },
    { x: 14.80, z: -7.25, pause: 2, floor: 1 },
    { x: 19.5, z: -7.25, pause: 9, floor: 1 },
    { x: 23.45, z: -5.42, pause: .25, floor: 1 },
    { x: 30.3, z: -5.42, pause: 8, floor: 1 },
  ];
  const docentCrowd = [];
  let docent, docentActive = false;
  const weatherWinds = {
    amihan: { name: "northeast", x: -.7, z: .7, speed: 4, temperature: 26, humidity: 72 },
    habagat: { name: "southwest", x: .7, z: -.7, speed: 6, temperature: 28, humidity: 87 },
    easterly: { name: "east", x: -1, z: 0, speed: 5, temperature: 29, humidity: 76 }
  };
  const weatherStation = { x: 25.5, z: -39.6, halfWidth: 4.4, halfDepth: 3.6, height: 3.95 };
  const weatherStationFacing = -Math.PI / 2;
  const weatherLaunch = weatherStationPoint(3.25, 6.1);
  const balloonFlightSeconds = 25;
  const launchHud = byId("weather-launch-hud");
  const launchButton = byId("launch-outdoor-balloon");
  const flightStatus = byId("balloon-flight-status");
  let weatherBalloon, weatherWind, weatherLaunchTime, windCups;
  let flightNoticeUntil = 0;
  let radarConsole, balloonSounding, soundingTexture;

  function weatherStationPoint(across, forward) {
    return { x: weatherStation.x - forward, z: weatherStation.z + across };
  }

  function placeWeatherStationObject(object, across, forward, height = 0) {
    const { x, z } = weatherStationPoint(across, forward);
    object.position.set(x, groundLevel(x, z) + height, z);
    object.rotation.y = weatherStationFacing;
  }

  function blockWeatherStation(across, forward, halfWidth, halfDepth) {
    parkBlocks.push({ ...weatherStationPoint(across, forward), rx: halfDepth, rz: halfWidth });
  }

  function interactiveObject(parent, mesh, title, activate, landmark = true) {
    mesh.userData.interaction = { title, activate, landmark };
    if (mesh.parent !== parent) parent.add(mesh);
    siteObjects.push(mesh);
  }

  function tourHeight(x,z) {
    if (x < stairHalf && z <= stairBottom && z >= stairTop) {
      return upperY * (stairBottom-z)/(stairBottom-stairTop);
    }
    return z < stairTop || x > 12.6 && z < -5 ? upperY : 0;
  }

  function startDocent(checkpoint) {
    docentActive = true;
    const stop = tourLandmarks[checkpoint];
    docent.group.position.set(stop.x, tourHeight(stop.x,stop.z), stop.z);
    docent.next = (checkpoint + 1) % tourLandmarks.length;
    docent.pause = 4;
    byId("tour-status").hidden = false;
    byId("tour-status").textContent = "Tour · Follow the guide upstairs to RS Maps.";
    playLine("docent","Museum guide",true,docent.group);
    if (byId("place-card").open) byId("place-card").close();
  }

  function buildDocent(parent) {
    roomGroup = parent;
    visitors = docentCrowd;
    docent = addVisitor(0,tourLandmarks,3,{topColor:0x31506f,bottomColor:0x171719,shoeColor:0x111111,shortSleeves:true,collar:true,buttonUp:true,armPose:[-.72,0]});
    const clipboard = new THREE.Group();
    box(.21,.29,.025,0,0,0,0x8d6845,clipboard);
    box(.18,.245,.012,0,-.012,.018,0xf1eee3,clipboard);
    box(.075,.026,.018,0,.137,.025,0xb9b7ad,clipboard);
    for (let i=0;i<3;i++) box(.12,.008,.004,0,.065-i*.045,.028,0x77746d,clipboard);
    clipboard.position.set(0,-.22,.11);
    docent.arms[0].add(clipboard);
    docent.group.position.set(tourLandmarks[0].x,0,tourLandmarks[0].z);
    docent.elevation = tourHeight;
    docent.onWaypoint = (index) => {
      if (index === 9) {
        const mapWing = wings.find(wing => rooms[wing.index].name === "RS Maps");
        tourTextureWing = mapWing;
        byId("tour-status").textContent = "Tour · Explore the exhibits in RS Maps.";
      }
      if (index === 11) {
        docentActive = false;
        byId("tour-status").textContent = "Tour complete · Use Exhibits to continue exploring.";
      }
    };
    const trigger = new THREE.Mesh(new THREE.BoxGeometry(.85,1.84,.7), new THREE.MeshBasicMaterial({visible:false}));
    trigger.position.y = .92;
    interactiveObject(docent.group, trigger, "Talk to the museum guide", () => startDocent(
      docent.group.position.y > 3 ? 9 : 0
    ));
  }

  function campusVisitors(parent) {
    roomGroup = parent;
    visitors = gardenVisitors;
    for (const route of [
      [{x:27.2,z:-24.9,pause:.3},{x:39,z:-24.9,pause:2},{x:42.25,z:-17.0,pause:.4},{x:42.25,z:5.6,pause:2}],
      [{x:17.4,z:-30.2,pause:1},{...weatherStationPoint(0, 6),pause:1},{...weatherStationPoint(0, .4),pause:9},{...weatherStationPoint(0, 2.7),pause:5}],
    ]) addVisitor(gardenVisitors.length % 4, route, 1);
    gardenVisitors.forEach((visitor) => {
      visitor.elevation = groundLevel;
      visitor.group.position.y = groundLevel(visitor.group.position.x,visitor.group.position.z) - .025;
      visitor.regularRoute = visitor.route;
    });
  }

  function seatPlazaVisitor(index, x, z, yaw) {
    const visitor = addVisitor(index, [{ x, z, pause: 0 }, { x, z: z + 1, pause: 0 }], index);
    gardenVisitors.pop();
    const { group, arms, legs } = visitor;
    group.position.set(x + .78 * Math.cos(yaw), .51 - .87 * group.scale.y, z - .78 * Math.sin(yaw));
    group.rotation.y = yaw;
    for (const leg of legs) {
      leg.rotation.x = -Math.PI / 2;
      // Reposition the lower leg and shoe beneath a bent knee.
      const knee = new THREE.Group();
      knee.position.y = -.39;
      knee.rotation.x = Math.PI / 2;
      leg.add(knee);
      for (const shoe of leg.children.filter(child => child.position.y < -.7)) {
        shoe.position.y += .39;
        knee.add(shoe);
      }
      const trousers = leg.children.find(child => child.geometry?.type === "CylinderGeometry");
      if (trousers) {
        trousers.scale.y = .5;
        trousers.position.y = -.20;
        cylinder(.052, .045, .38, trousers.material.color.getHex(), knee).position.y = -.19;
      }
    }
    for (const arm of arms) arm.rotation.x = -.36;
  }

  function buildInstrumentModels(parent) {
    const instruments = new THREE.Group();
    parent.add(instruments);

    // Cup anemometer, rain gauge, and a louvered temperature and humidity shelter.
    cylinder(.25, .33, .16, darkStone, instruments).position.y = .08;
    cylinder(.045, .073, 2.35, 0xb6c6c5, instruments).position.y = 1.26;
    const windCups = new THREE.Group();
    windCups.position.y = 2.48;
    instruments.add(windCups);
    for (let i = 0; i < 3; i++) {
      const arm = new THREE.Group();
      arm.rotation.y = i * 2 * Math.PI / 3;
      windCups.add(arm);
      box(.32, .025, .025, .16, 0, 0, 0xb6c6c5, arm);
      const cup = addMesh(new THREE.SphereGeometry(.095, 12, 8, 0, Math.PI), 0x6daeaf, arm, true);
      cup.position.x = .32;
    }
    cylinder(.14, .17, .45, 0xa5c7cd, instruments).position.set(.64, .40, .46);
    cylinder(.115, .115, .027, darkStone, instruments).position.set(.64, .63, .46);
    for (const side of [-1, 1]) {
      box(.07, .94, .07, side * .29 + .24, .49, -.66, 0xd8e5df, instruments);
    }
    const shelter = box(.78, .55, .52, .24, 1.20, -.66, 0xdae8e1, instruments);
    for (let i = 0; i < 4; i++) {
      box(.72, .029, .025, .24, 1.02 + i * .093, -.39, darkStone, instruments);
    }
    box(.88, .07, .63, .24, 1.50, -.66, 0xb5ceca, instruments);
    shelter.castShadow = true;
    box(1.22, .045, 1.44, .29, .027, -.15, 0xa8b6af, instruments);
    return { group: instruments, windCups };
  }

  function buildBalloonModel(parent) {
    const balloon = new THREE.Group();
    parent.add(balloon);
    const envelope = addMesh(new THREE.SphereGeometry(.63, 18, 14), 0xf0e7d4, balloon, true);
    envelope.scale.y = 1.26;
    cylinder(.018, .018, .78, 0xc7a478, balloon).position.y = -1.14;
    box(.31, .25, .23, 0, -1.62, 0, 0xde824c, balloon);
    box(.32, .038, .24, 0, -1.62, .124, 0xf4d3a2, balloon);
    return balloon;
  }

  function buildGardenExhibits(parent) {
    const { creditsX, instrumentsX, z } = exhibitWall;
    paving(parent, "plaza", 3.4, 10.8, gardenExhibits.x, -.020, z + 6.1, 2.4);
    paving(parent, "plaza", 21, 2.6, gardenExhibits.x, -.019, z + 3.7, 2.4);
    const makeStand = (x, width) => {
      const stand = new THREE.Group();
      stand.position.set(x, 0, z);
      parent.add(stand);
      paving(parent, "marble", width + 1.9, 3.45, x, -.016, z + 1.4, 2.2);
      box(width, .18, 1.55, 0, .09, 0, darkStone, stand);
      parkBlocks.push({ x, z, rx: width / 2 + .3, rz: 1.04 });
      lightMarker(parent, x, 2.2, z + 1.75, 7, 17);
      return stand;
    };
    const wall = makeStand(creditsX, 9.4);
    for (const x of [-4.25, 4.25]) box(.17, 2.7, .20, x, 1.45, 0, brass, wall);
    box(9.06, 4.31, .14, 0, 2.56, 0, 0x253a3c, wall);
    const canvas = document.createElement("canvas");
    paintCreditWall(canvas);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const panel = addMesh(new THREE.PlaneGeometry(8.9, 4.172), 0xffffff, wall);
    panel.position.set(0, 2.56, .078);
    panel.material.map = texture;
    panel.material.toneMapped = false;
    interactiveObject(wall, panel, "Read credits", () => {
      releaseMovement();
      byId("garden-credits").showModal();
    });

    const showcase = makeStand(instrumentsX, 6.55);
    box(6.2, .46, 1.28, 0, .40, 0, carvedWood, showcase);
    box(6.3, .09, 1.4, 0, .67, 0, brass, showcase);
    const { group } = buildInstrumentModels(showcase);
    group.position.set(-1.75, .73, -.15);
    group.scale.setScalar(1.28);
    const balloon = buildBalloonModel(showcase);
    balloon.position.set(1.69, 3.48, -.02);
    balloon.scale.setScalar(1.13);
    cylinder(.012, .012, .84, brass, showcase).position.set(1.69, 1.15, -.02);
    const sign = label("Meteorology Showcase", 5.65, .49, showcase, 51, true);
    sign.position.set(0, .94, .74);
    const target = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.9, .55),
      new THREE.MeshBasicMaterial({ visible: false }));
    target.position.set(0, 2.30, .47);
    interactiveObject(showcase, target, "Explore meteorology instruments", () => {
      releaseMovement();
      byId("garden-instruments").showModal();
    });
  }

  function buildWeatherStation(parent) {
    paving(parent, "plaza", 10.4, 7.4, weatherStation.x - 8.1, .012, weatherStation.z + 1.5, 1.8);
    const models = buildInstrumentModels(parent);
    placeWeatherStationObject(models.group, -2.7, -.7);
    windCups = models.windCups;
    blockWeatherStation(-2.44, -.7, .76, 1.03);
    for (const [index, [name, description]] of instruments.slice(0, 3).entries()) {
      const instrument = label(name, 1.15, .22, models.group, 52);
      instrument.position.set([-.02, .82, .33][index], [1.84, .77, 1.36][index], [0, .69, -.36][index]);
      interactiveObject(models.group, instrument, name, () => takePlace(name, description));
    }

    const readings = new THREE.Group();
    placeWeatherStationObject(readings, 2.7, -1.18);
    parent.add(readings);
    box(1.93, .97, .59, 0, .50, 0, darkStone, readings);
    box(2.02, .08, .71, 0, 1.0, 0, 0x698184, readings);
    const observation = label("SURFACE OBSERVATIONS", 1.81, .51, readings, 43, true, "Wind · temperature · humidity");
    observation.position.set(0, 1.34, .23);
    interactiveObject(readings, observation, "Read surface observations", () => {
      const wind = weatherWinds[byId("weather-wind").value];
      takePlace("Surface observations",
        `Simulated readings · ${wind.temperature} °C · ${wind.humidity}% relative humidity · wind from the ${wind.name} at ${wind.speed} m/s.`);
    });
    blockWeatherStation(2.7, -1.18, 1.05, .43);

    const launchRing = addMesh(new THREE.RingGeometry(.49, .56, 24), 0xf0ddac, parent);
    launchRing.rotation.x = -Math.PI / 2;
    launchRing.position.set(weatherLaunch.x, groundLevel(weatherLaunch.x, weatherLaunch.z) + .058,
      weatherLaunch.z);
    launchRing.userData.keepElevation = true;

    weatherBalloon = buildBalloonModel(parent);
    weatherBalloon.position.set(weatherLaunch.x, groundLevel(weatherLaunch.x, weatherLaunch.z) + 2.2, weatherLaunch.z);
    const launchPedestal = new THREE.Group();
    placeWeatherStationObject(launchPedestal, 2.23, 6.25);
    parent.add(launchPedestal);
    box(.40, 1.02, .34, 0, .51, 0, darkStone, launchPedestal);
    const launchSign = label("LAUNCH BALLOON", 1.6, .44, launchPedestal, 61, true);
    launchSign.position.set(0, 1.20, .22);
    interactiveObject(launchPedestal, launchSign, "Launch balloon", launchWeatherBalloon);
    blockWeatherStation(2.23, 6.25, .29, .25);

    radarConsole = buildRadarConsole(parent);
    const canvas = byId("balloon-sounding");
    balloonSounding = createWeatherSounding(canvas, byId("sounding-status"));
    soundingTexture = new THREE.CanvasTexture(canvas);
    soundingTexture.colorSpace = THREE.SRGBColorSpace;
    const monitor = new THREE.Group();
    placeWeatherStationObject(monitor, 0, -weatherStation.halfDepth + .28, 2.78);
    parent.add(monitor);
    box(1.85, 1.39, .14, 0, 0, 0, 0x283734, monitor);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.24),
      new THREE.MeshBasicMaterial({ map: soundingTexture, toneMapped: false }));
    screen.position.z = .076;
    interactiveObject(monitor, screen, "View balloon Skew-T", openSounding);
    const soundingLabel = label("BALLOON SKEW-T", 1.62, .20, monitor, 48);
    soundingLabel.position.set(0, .81, .08);

    const entrance = new THREE.Mesh(new THREE.BoxGeometry(2.24, 2.27, .10),
      new THREE.MeshBasicMaterial({ visible: false }));
    placeWeatherStationObject(entrance, 0, weatherStation.halfDepth + .08, 1.14);
    entrance.userData.keepElevation = true;
    interactiveObject(parent, entrance, "Weather Station", () => {
      releaseMovement();
      byId("weather-station").showModal();
    });
  }

  function openRadar() {
    releaseMovement();
    byId("weather-station").close();
    byId("weather-radar").showModal();
  }

  function openSounding() {
    releaseMovement();
    byId("weather-station").close();
    byId("weather-sounding").showModal();
  }

  function buildRadarConsole(parent) {
    const group = new THREE.Group();
    const forward = -weatherStation.halfDepth + .86;
    placeWeatherStationObject(group, 0, forward);
    parent.add(group);
    box(2.85, .13, .78, 0, 1.02, 0, carvedWood, group);
    for (const side of [-1, 1]) {
      box(.095, .98, .55, side * 1.15, .49, 0, darkStone, group);
    }
    blockWeatherStation(0, forward, 1.48, .45);

    const plan = byId("radar-plan"), section = byId("radar-section");
    const { update, setProduct } = createWeatherRadar(plan, section);
    const textures = [plan, section].map((canvas, i) => {
      const center = i === 0 ? -.70 : .70;
      box(1.31, .89, .13, center, 1.66, -.13, 0x283734, group);
      box(.065, .18, .067, center, 1.15, -.11, darkStone, group);
      const screen = addMesh(new THREE.PlaneGeometry(1.23, .81), 0xffffff, group);
      screen.position.set(center, 1.67, -.061);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      screen.material.map = texture;
      screen.material.toneMapped = false;
      return texture;
    });
    const sign = label("WEATHER RADAR", 1.45, .20, group, 48);
    sign.position.set(0, .91, .398);
    const target = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.28, .41),
      new THREE.MeshBasicMaterial({ visible: false }));
    target.position.set(0, 1.52, .02);
    interactiveObject(group, target, "View radar monitors", openRadar);
    const choices = document.querySelectorAll("[data-radar-product]");
    for (const button of choices) button.addEventListener("click", () => {
      const mode = button.dataset.radarProduct;
      setProduct(mode);
      textures[0].needsUpdate = true;
      for (const choice of choices) choice.setAttribute("aria-pressed", String(choice === button));
      byId("radar-product-description").textContent = radarProducts[mode].description;
      plan.setAttribute("aria-label", `Simulated ${button.textContent.toLowerCase()} radar view`);
    });
    return { update, texture: textures[0], position: group.position };
  }

  function launchWeatherBalloon() {
    if (weatherLaunchTime !== undefined) return;
    if (byId("weather-station").open) {
      byId("weather-station").close();
      teleport("weather-station");
    }
    weatherWind = weatherWinds[byId("weather-wind").value];
    balloonSounding.start(weatherWind);
    soundingTexture.needsUpdate = balloonSounding.advance(0);
    weatherLaunchTime = clock.elapsedTime;
    weatherBalloon.visible = true;
    animateWeatherBalloon(0);
    if (!reduceMotion.matches) {
      const dx = weatherLaunch.x - camera.position.x;
      const dz = weatherLaunch.z - camera.position.z;
      if (Math.hypot(dx, dz) > 1) yaw = Math.atan2(-dx, -dz);
      pitch = .22;
    }
    flightStatus.textContent = "Balloon ascending! Check the Skew-T chart inside the Weather Station to see the simulated readings update live.";
    byId("weather-report").textContent =
      `Last launch (simulated). Surface temperature ${weatherWind.temperature} °C, relative humidity ${weatherWind.humidity}%, wind from the ${weatherWind.name} at ${weatherWind.speed} m/s.`;
  }

  function animateWeatherBalloon(seconds) {
    const { x, z } = weatherLaunch;
    const drift = seconds * weatherWind.speed * .18;
    const rise = seconds * (1.24 + seconds * .054);
    weatherBalloon.position.set(x + weatherWind.x * drift, groundLevel(x, z) + 2.2 + rise,
      z + weatherWind.z * drift);
    weatherBalloon.rotation.z = reduceMotion.matches ? 0 : Math.sin(seconds * 1.9) * .075;
  }

  function updateBalloonFlight(dt) {
    const elapsed = clock.elapsedTime;
    if (weatherLaunchTime !== undefined) {
      const flight = elapsed - weatherLaunchTime;
      if (balloonSounding.advance(Math.min(flight / balloonFlightSeconds, 1))) soundingTexture.needsUpdate = true;
      if (flight >= balloonFlightSeconds) {
        weatherBalloon.visible = false;
        weatherLaunchTime = undefined;
        flightNoticeUntil = elapsed + 4;
        flightStatus.textContent = "Balloon out of sight";
      } else {
        animateWeatherBalloon(flight);
      }
    } else if (elapsed >= flightNoticeUntil && flightStatus.textContent) {
      flightStatus.textContent = "";
    }
    const { x, y, z } = camera.position;
    const outsideByPad = x < weatherStation.x - weatherStation.halfDepth &&
      Math.abs(y - groundLevel(x, z)) < 2.4 && Math.hypot(x - weatherLaunch.x, z - weatherLaunch.z) < 6;
    const flying = weatherLaunchTime !== undefined;
    if (launchHud.hidden === outsideByPad) launchHud.hidden = !outsideByPad;
    if (launchButton.hidden !== flying) launchButton.hidden = flying;
    const fov = flying && outsideByPad && !reduceMotion.matches ? 87 : 68;
    if (Math.abs(camera.fov - fov) > .08) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, fov, Math.min(1, dt * 4.5));
      camera.updateProjectionMatrix();
    }
  }

  function seatedPair(parent) {
    const alcove = new THREE.Group();
    alcove.position.set(-13.65,0,-12.17);
    parent.add(alcove);
    const screen = dress(box(4.35,2.40,.13,0,1.21,-.54,0xb68e63,alcove),"weave",3,2);
    screen.receiveShadow = true;
    box(4.5,.07,.19,0,2.42,-.55,walnut,alcove);
    const seat = dress(box(2.74,.13,.65,0,.57,0,carvedWood,alcove),"timber",3,1);
    seat.receiveShadow = true;
    dress(box(2.73,.61,.095,0,.86,-.30,shell,alcove),"weave",3,1);
    for (const x of [-1.12,1.12]) {
      box(.13,.56,.58,x,.27,0,walnut,alcove);
      box(.14,.34,.13,x,.74,.19,walnut,alcove);
      box(.13,.11,.66,x,.91,.02,walnut,alcove);
    }
    const skin = [0xb97151,0xa66950];
    for (const [index,x] of [[0,-.55],[1,.56]]) {
      const person = new THREE.Group();
      person.position.x = x;
      alcove.add(person);
      const female = index === 0;
      const outfit = female ? 0xa8263a : 0x69263b;
      const sleeves = female ? 0x242327 : 0x69263b;
      const legShade = female ? skin[index] : 0xf1ede2;
      cylinder(.193,.179,.41,outfit,person).position.set(0,.90,-.025);
      cylinder(.049,.062,.093,skin[index],person).position.set(0,1.15,-.025);
      const head = addMesh(new THREE.SphereGeometry(.132,16,12),skin[index],person,true);
      head.position.set(0,1.29,.012);
      head.scale.set(.91,1.1,.9);
      const hair = addMesh(new THREE.SphereGeometry(.134,14,10,0,Math.PI*2,0,Math.PI*.60),0x19171b,person,true);
      hair.position.set(0,1.34,-.01);
      hair.scale.set(.98,.88,1.04);
      if (female) {
        const black = 0x1b191e;
        const longHair = addMesh(new THREE.SphereGeometry(.131,14,10),black,person,true);
        longHair.position.set(0,1.125,-.108); longHair.scale.set(.95,1.88,.55);
        for (const side of [-1,1]) {
          const tress = addMesh(new THREE.SphereGeometry(.075,12,8),black,person,true);
          tress.position.set(side*.105,1.14,-.056); tress.scale.set(.54,2.34,.67);
          const lens = addMesh(new THREE.TorusGeometry(.053,.008,6,18),0x27232a,person,true);
          lens.position.set(side*.063,1.298,.123);
          box(.092,.012,.012,side*.144,1.301,.095,black,person);
          box(.071,.369,.095,side*.135,.885,.112,sleeves,person);
        }
        box(.036,.010,.013,0,1.30,.127,black,person);
        const dress = cylinder(.17,.26,.21,outfit,person);
        dress.position.set(0,.684,.16);
        dress.scale.z=1.46;
      } else {
        box(.139,.054,.057,0,1.086,.132,0x7e364d,person);
        box(.028,.126,.012,0,1.023,.163,0x512031,person);
      }
      for (const side of [-1,1]) {
        const topLeg = box(.132,.14,.38,side*.09,.635,.237,female ? outfit : legShade,person);
        topLeg.rotation.x = -.08;
        const shin = box(.105,.45,.108,side*.091,.337,.391,legShade,person);
        shin.rotation.x = -.09;
        box(.114,.082,.196,side*.093,.083,.449,female ? 0x28232b : 0x352c27,person);
        const sleeve = box(.123,.25,.129,side*.215,.964,.021,sleeves,person);
        sleeve.rotation.z=side*.18;
        const forearm = box(.086,.098,.26,side*.173,.776,.197,female ? sleeves : skin[index],person);
        forearm.rotation.y = -side*.24;
        const hand = addMesh(new THREE.SphereGeometry(.050,9,7),skin[index],person,true);
        hand.position.set(side*.138,.768,.328);
      }
    }
  }

  function animateCampus(dt) {
    const { update, texture, position } = radarConsole;
    const nearby = camera.position.distanceToSquared(position) < 18 ** 2;
    if ((nearby || byId("weather-radar").open) && update(worldTime, reduceMotion.matches)) {
      texture.needsUpdate = true;
    }
    if (weatherWind && !reduceMotion.matches) {
      windCups.rotation.y += dt * weatherWind.speed;
    }
    if (docentActive) animateVisitors(dt, docentCrowd);
  }

  const festivalCrowd = [];
  const plazaActors = [];
  const buskers = [];
  let buskerSite;
  let lastFestivalBeat = 0;

  function pastryTray(parent, x, y, z, color, shape = "round") {
    box(.85,.065,.53,x,y,z,0x453931,parent);
    for (let row=0; row<2; row++) {
      for (let col=0; col<4; col++) {
        const fx=x-.3+col*.20, fz=z-.13+row*.24;
        if (shape === "tube") {
          const delicacy=cylinder(.035,.035,.27,color,parent);
          delicacy.rotation.z=Math.PI/2;
          delicacy.position.set(fx,y+.058,fz);
        } else if (shape === "slice") {
          const slice=box(.14,.085,.15,fx,y+.064,fz,color,parent);
          box(.137,.024,.143,fx,y+.108,fz,0xf5d3a5,parent);
          box(.125,.022,.133,fx,y+.13,fz,0x826f9e,parent);
          slice.rotation.y=(col%2)*.1;
        } else {
          cylinder(.056,.066,.052,color,parent).position.set(fx,y+.059,fz);
        }
      }
    }
  }

  function attachVoice(group, name, key, w=.92, h=1.79) {
    const target = new THREE.Mesh(new THREE.BoxGeometry(w,h,1.02),
      new THREE.MeshBasicMaterial({visible:false}));
    target.position.y=h/2;
    interactiveObject(group,target,`Talk to ${name}`,() => playLine(key,name,true,target));
    plazaActors.push({ target:group, key, name });
  }

  function karinderya(parent, x, z, style, key, name, rotation=0) {
    const stall = new THREE.Group();
    stall.position.set(x,0,z);
    stall.rotation.y=rotation;
    parent.add(stall);
    dress(box(3.65,.16,2.30,0,.076,0,carvedWood,stall),"timber",3,2);
    box(3.66,.79,.18,0,.79,1.07,0x613b2e,stall);
    dress(box(3.72,.57,.09,0,.80,1.171,0xc0a875,stall),"weave",4,1);
    dress(box(3.80,.14,.64,0,1.24,.98,carvedWood,stall),"timber",2,1);
    for (const side of [-1,1]) {
      for (const back of [-1,1]) {
        box(.14,2.83,.15,side*1.73,1.46,back*1.04,carvedWood,stall);
      }
      dress(box(.10,.62,2.05,side*1.73,.83,0,0xa98d68,stall),"weave",2,2);
    }
    const palette=style === "red" ? [0x803b3d,0xe5cca0] : [0x416756,0xdfc698];
    for(let i=0;i<10;i++) {
      const panel=box(.397,.084,2.65,-1.79+i*.397,2.93,-.025,palette[i%2],stall);
      panel.rotation.x=.071;
      box(.40,.17,.067,panel.position.x,2.84,1.31,palette[i%2],stall);
    }
    const sign=label(name,3.32,.45,stall,54);
    sign.position.set(0,2.65,1.34);
    for(const side of [-1,1]) {
      cylinder(.082,.082,.22,brass,stall).position.set(side*1.48,2.39,1.29);
      glow(stall,0xffb76e,side*1.48,2.31,1.34,1.41,.38);
      addMesh(new THREE.SphereGeometry(.095,10,7),0xffd38a,stall).position.set(side*1.48,2.30,1.34);
    }

    if(key === "bumbong") {
      pastryTray(stall,-.94,1.325,1.02,0x623692,"tube");
      pastryTray(stall,-.04,1.325,1.02,0x7f42a2,"tube");
      const pot=cylinder(.26,.21,.25,0x5e5b56,stall);
      pot.position.set(.94,1.44,.90);
      cylinder(.28,.28,.05,0x8f857a,stall).position.set(.94,1.56,.90);
      for(const dx of [-.126,0,.126]) {
        const tube=cylinder(.047,.045,.30,0xa88d53,stall);
        tube.position.set(.94+dx,1.71,.89);
        tube.rotation.z=dx*.48;
      }
    } else if(key === "bibingka") {
      pastryTray(stall,-.92,1.325,1.02,0xc58a45);
      pastryTray(stall,.06,1.325,1.02,0xe2a35e);
      const clay=cylinder(.22,.16,.23,0x974b36,stall);
      clay.position.set(.99,1.435,.89);
      cylinder(.23,.23,.066,0x3c3430,stall).position.set(.99,1.574,.89);
    } else {
      pastryTray(stall,-.96,1.325,1.02,0xbb7850);
      pastryTray(stall,.01,1.325,1.02,0xc16b7d,"slice");
      pastryTray(stall,1.00,1.325,1.02,0x8a513e);
    }
    const previousGroup=roomGroup, previousVisitors=visitors;
    roomGroup=stall; visitors=festivalCrowd;
    const seller=addVisitor(key === "bumbong" ? 1 : key === "bibingka" ? 0 : 3,
      [{x:0,z:.12,pause:1},{x:0,z:.12,pause:1},{x:0,z:.12,pause:1},{x:0,z:.12,pause:1}],2);
    festivalCrowd.pop();
    box(1.07,.32,.82,0,.23,-.03,carvedWood,stall);
    seller.group.position.set(0,.39,-.03);
    seller.group.rotation.y=0;
    const counter=new THREE.Mesh(new THREE.BoxGeometry(3.3,1.64,.55),
       new THREE.MeshBasicMaterial({visible:false}));
    counter.position.set(0,1.25,1.18);
    interactiveObject(stall,counter,`Visit ${name}`,() => playLine(key,name,true,counter));
    plazaActors.push({target:stall,key,name});
    roomGroup=previousGroup; visitors=previousVisitors;
    const lateral=rotation === 0;
    parkBlocks.push({x,z,rx:lateral ? 1.98 : 1.47,rz:lateral ? 1.47 : 1.98});
  }

  function balloon(parent, color, x, y, z) {
    const tether=new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(.12,.78,.24),
      new THREE.Vector3(x-.06,y-.57,z),
      new THREE.Vector3(x,y-.37,z)
    ]);
    const string=new THREE.Line(tether,new THREE.LineBasicMaterial({color:0xf1dac1,transparent:true,opacity:.77}));
    parent.add(string);
    const body=addMesh(new THREE.SphereGeometry(.30,13,10),color,parent,true);
    body.position.set(x,y,z);
    body.scale.set(.87,1.21,.88);
    body.material.roughness=.32;
    body.material.emissive.set(color);
    body.material.emissiveIntensity=.17;
    return body;
  }

  function runningChild(parent,index,color,route) {
    roomGroup=parent; visitors=festivalCrowd;
    const child=addVisitor(index,route,2);
    child.group.scale.setScalar(index === 0 ? .64 : .58);
    child.speed=index === 0 ? 2.54 : 2.27;
    child.gait=1.43;
    child.elevation=groundLevel;
    child.group.position.y=groundLevel(child.group.position.x,child.group.position.z)-.02;
    child.balloon=balloon(child.group,color,.30,2.58,-.41);
    if(index===0) attachVoice(child.group,"batang may lobo","kid",.82,1.44);
  }

  function sorbetero(parent) {
    roomGroup=parent; visitors=festivalCrowd;
    const route = [
      { x:0, z:43, pause:.5 }, { x:4.8, z:42, pause:.3 },
      { x:5.8, z:37, pause:.3 }, { x:5.4, z:30, pause:.3 },
      { x:2.4, z:25.5, pause:.3 }, { x:-2.6, z:25.5, pause:.3 },
      { x:-5.6, z:30, pause:.3 }, { x:-5.6, z:37, pause:.3 },
      { x:-3.8, z:42, pause:.3 },
    ];
    const vendor = addVisitor(1, route, 3);
    vendor.elevation = groundLevel;
    vendor.group.position.set(route[0].x, groundLevel(route[0].x, route[0].z) - .025, route[0].z);
    vendor.next = 1;
    vendor.group.rotation.y = Math.atan2(route[1].x - route[0].x, route[1].z - route[0].z);
    for (const arm of vendor.arms) arm.rotation.x = -.61;
    const cap=cylinder(.184,.184,.044,0xe3cda0,vendor.group);
    cap.position.set(0,1.635,0);
    cylinder(.092,.124,.13,0xdfc291,vendor.group).position.set(0,1.686,0);
    const cart=new THREE.Group();
    cart.position.set(0,0,.93);
    vendor.group.add(cart);
    box(1.25,.60,.75,0,.55,0,0x3f7569,cart);
    box(1.28,.08,.79,0,.86,0,0xc8a06d,cart);
    box(1.10,.32,.045,0,.57,.393,0x9d473c,cart);
    const sign=label("SORBETES",.98,.25,cart,68);
    sign.position.set(0,.56,.42);
    const back=label("SORBETES",.98,.25,cart,68);
    back.position.set(0,.56,-.412); back.rotation.y=Math.PI;
    for(const x of [-.35,0,.35]) cylinder(.137,.152,.1,0xc8ac74,cart).position.set(x,.94,.061);
    box(.95,.052,.058,0,.90,-.58,carvedWood,cart);
    cylinder(.022,.022,1.38,carvedWood,cart).position.set(.46,1.46,-.15);
    const canopy=addMesh(new THREE.ConeGeometry(.80,.30,10),0xb3484e,cart,true);
    canopy.position.set(.46,2.11,-.15);
    for(const side of [-1,1]) {
      const wheel=new THREE.Group();
      wheel.position.set(side*.672,.265,.02);
      wheel.rotation.y=Math.PI/2;
      cart.add(wheel);
      const rim=addMesh(new THREE.TorusGeometry(.253,.035,6,18),0x493a30,wheel,true);
      box(.042,.46,.038,0,0,0,0xc9aa69,wheel);
      box(.46,.040,.038,0,0,0,0xc9aa69,wheel);
      rim.rotation.z=side*.11;
    }
    attachVoice(vendor.group,"sorbetero","sorbetero",1.48,1.8);
  }

  function haranaCorner(parent) {
    const stage=new THREE.Group();
    stage.position.set(-31.7,0,25.36);
    parent.add(stage);
    buskerSite=stage;
    dress(box(5.6,.20,2.86,0,.10,0,carvedWood,stage),"timber",4,2);
    const labelSign=label("Harana sa Plaza",2.90,.41,stage,58);
    labelSign.position.set(0,2.29,-1.19);
    box(.12,2.28,.14,-1.5,1.13,-1.24,carvedWood,stage);
    box(.12,2.28,.14,1.5,1.13,-1.24,carvedWood,stage);
    roomGroup=stage; visitors=festivalCrowd;
    for(const [index,x] of [[2,-.76],[3,.75]]) {
      const artist=addVisitor(index,Array.from({length:4},()=>({x,z:0,pause:1})),3);
      festivalCrowd.pop();
      artist.group.position.set(x,.21,.13);
      artist.group.rotation.y=index===2 ? -.18 : .12;
      const gitara=new THREE.Group();
      gitara.position.set(-.045,.93,.285);
      gitara.rotation.z=index===2 ? -.56 : -.86;
      artist.group.add(gitara);
      for (const [py,sy,sx] of [[-.12,.23,.175],[.071,.166,.127]]) {
        const body=addMesh(new THREE.SphereGeometry(1,14,9),0xa26035,gitara,true);
        body.scale.set(sx,sy,.072); body.position.y=py;
      }
      const soundHole=addMesh(new THREE.CircleGeometry(.044,12),0x302219,gitara,true);
      soundHole.position.set(0,.018,.075);
      box(.058,.38,.034,0,.30,.021,carvedWood,gitara);
      box(.077,.115,.044,0,.503,.020,0x9d7148,gitara);
      for(const x of [-.012,0,.012])box(.0035,.612,.005,x,.197,.079,0xe0c79c,gitara);
      artist.arms[0].rotation.x=-.72;
      artist.arms[1].rotation.x=-.93;
      buskers.push(artist);
    }
    attachVoice(buskerSite,"mga naghaharana","harana",3.22,2.03);
    for(const x of [-1.91,1.91]) {
      const star=makeParol(stage,x,1.96,-.90,.40,0xffb85d);
      star.rotation.y=x*.085;
    }
    parkBlocks.push({x:-31.7,z:25.36,rx:2.97,rz:1.64});
  }

  function buildSirUnoSculpture(parent) {
    const x = 11.8, z = 35.7;
    const item = rooms.find(room => room.id === "reading-room").items.find(art => art.title === "With Sir Uno");
    const monument = new THREE.Group();
    monument.name = "sana uno sa rva <3";
    monument.position.set(x, 0, z);
    monument.scale.setScalar(1.3);
    parent.add(monument);
    paving(parent, "marble", 11.4, 7.4, x, .016, z + 1.25, 2);
    parkBlocks.push({ x, z, rx: 5.25, rz: 1.70 });
    box(7.94, .23, 2.45, 0, .115, 0, darkStone, monument);
    box(7.58, .72, 1.76, 0, .55, 0, 0x314c50, monument);
    box(7.63, .11, 1.8, 0, .96, 0, brass, monument);
    box(6.85, 4.03, .48, 0, 3.01, 0, 0x263b42, monument);
    box(6.61, 3.79, .088, 0, 3.01, .25, brass, monument);
    for (const side of [-1, 1]) {
      cylinder(.18, .27, 3.94, brass, monument).position.set(side * 3.53, 2.98, 0);
      const finial = addMesh(new THREE.SphereGeometry(.22, 16, 12), 0xd5ad68, monument, true);
      finial.position.set(side * 3.53, 5.03, 0);
    }
    const portrait = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.60),
      new THREE.MeshBasicMaterial({ color: 0x314c50 }));
    portrait.position.set(0, 3.01, .305);
    entranceTextures.push(textures.loadAsync(item.url).then(texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      portrait.material.map = texture;
      portrait.material.color.setHex(0xffffff);
      portrait.material.needsUpdate = true;
    }).catch(() => {}));
    interactiveObject(monument, portrait, "View the original Sir Uno photo", () => openArtwork(item), false);

    const plaque = document.createElement("canvas");
    plaque.width = 768;
    plaque.height = 96;
    const pen = plaque.getContext("2d");
    pen.fillStyle = "#1b3033";
    pen.fillRect(0, 0, plaque.width, plaque.height);
    pen.strokeStyle = "#b78d53";
    pen.lineWidth = 3;
    pen.strokeRect(3, 3, 762, 90);
    pen.font = "bold 55px Georgia";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillStyle = "#725338";
    pen.fillText(monument.name, 385, 54);
    pen.fillStyle = "#ffdfa5";
    pen.fillText(monument.name, 384, 49);
    const inscription = new THREE.CanvasTexture(plaque);
    inscription.colorSpace = THREE.SRGBColorSpace;
    box(6.05, .70, .11, 0, .57, .88, brass, monument);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(5.94, .61),
      new THREE.MeshBasicMaterial({ map: inscription }));
    plate.position.set(0, .57, .943);
    monument.add(plate);
    lightMarker(parent, x, 2.4, z + 3.2, 8, 19, 0xffdfab);
  }

  function buildFestival(parent) {
    karinderya(parent,-16.5,32.9,"red","bumbong","Puto Bumbong");
    karinderya(parent,26.4,29.0,"green","kakanin","Mga Kakanin",-Math.PI / 2);
    karinderya(parent,23.95,40.45,"red","bibingka","Bibingka sa Uling",-Math.PI / 2);
    buildSirUnoSculpture(parent);
    haranaCorner(parent);
    for(const side of [-1,1]) {
      const z=25.05;
      for(const x of [13.25,20.27,27.27]) {
        const pole=new THREE.Group();
        pole.position.set(side*x,0,z);
        parent.add(pole);
        box(.092,3.53,.093,0,1.765,0,carvedWood,pole);
      }
      for(let i=0;i<21;i++) {
        const t=i/20;
        const x=side*(13.25+t*14.02);
        const y=3.49-.42*Math.sin(2*Math.PI*t)**2;
        const tint=[0xec7756,0x9fdbac,0xffd89a][i%3];
        const bulb=addMesh(new THREE.SphereGeometry(.067,8,6),tint,parent);
        bulb.position.set(x,y,z);
        glow(warmObjects,tint,x,y,z,.43,.23);
      }
    }
    lightMarker(parent, -15.3,3.21,33.85,13,45);
    lightMarker(parent, 16.5,3.25,30.2,13,42);
    lightMarker(parent, -32.6,2.88,27.29,13,42);
    // Characters are terrain-following and are added after the fixed stalls are graded.
  }

  function festivalWalkers(parent) {
    runningChild(parent,0,0xc64b44,[
      {x:-2.65,z:28.7,pause:.34},{x:2.58,z:27.65,pause:.05},
      {x:2.74,z:35.8,pause:.39},{x:-2.94,z:35.3,pause:.10}]);
    sorbetero(parent);
  }

  function animateFestival(dt) {
    const festivalVisible = inView(0, 2.5, 33, 34);
    if (festivalVisible) animateVisitors(dt, festivalCrowd, true);
    if (festivalVisible && !reduceMotion.matches) {
      for(const actor of festivalCrowd) {
        if(actor.balloon) {
          actor.balloon.rotation.z=.10*Math.sin(worldTime*4+actor.phase);
          actor.balloon.scale.y=1.20+.035*Math.sin(worldTime*3+actor.phase);
        }
      }
      for(const [i,artist] of buskers.entries()) {
        artist.group.rotation.z=.025*Math.sin(worldTime*2.9+i*.43);
        artist.arms[1].rotation.x=-.96+.10*Math.sin(worldTime*8.7+i*.49);
        artist.arms[0].rotation.x=-.77+.051*Math.sin(worldTime*3.1+i*.55);
      }
    }
    lastFestivalBeat+=dt;
    if(lastFestivalBeat>=.31) {
      lastFestivalBeat=0;
      updateSoundscape();
    }
  }

  const music = new Audio("./audio/ang-pasko-ay-sumapit.mp3");
  music.loop=true;
  music.preload="none";
  let musicVolume = Number(musicSlider.value) / 100;
  let musicContext, musicGain;
  music.volume = musicVolume;
  let soundEnabled=false, entered=false, activeVoice, captionUntil=0, lastAmbient=0;
  let voiceTarget;
  const voiceRange = 4.6;
  let captionRevision=0;
  const captionBox=byId("voice-caption");
  const actorPoint=new THREE.Vector3();
  const listened=new Map();

  function setSound(enabled) {
    soundEnabled=enabled;
    if (enabled) {
      setMusicVolume(musicVolume);
    } else {
      music.pause();
      for (const { sound } of roamingAnimals) {
        sound.pause();
        sound.currentTime = 0;
      }
      activeVoice?.pause();
      activeVoice=undefined;
    }
  }

  function setMusicVolume(volume) {
    musicVolume = volume;
    if (!soundEnabled || volume === 0) {
      music.pause();
      return;
    }
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (AudioContext && !musicContext) {
      try {
        const context = new AudioContext();
        const gain = context.createGain();
        gain.connect(context.destination);
        context.createMediaElementSource(music).connect(gain);
        musicContext = context;
        musicGain = gain;
        music.volume = 1;
      } catch {
        // Use the media element's volume when Web Audio is unavailable.
      }
    }
    if (musicGain) {
      musicGain.gain.value = volume;
      if (musicContext.state !== "running") musicContext.resume().catch(() => {});
    } else {
      music.volume = volume;
    }
    if (entered && music.paused) music.play().catch(() => {});
  }

  function startSound() {
    entered=true;
    setSound(true);
    lastAmbient=performance.now()+2500;
  }

  function withinVoiceRange(target) {
    return camera.position.distanceToSquared(target.getWorldPosition(actorPoint)) <= voiceRange ** 2;
  }

  function playLine(key,name,explicit=false,target) {
    if(!entered || !dialogueLines[key]) return;
    if(target && !withinVoiceRange(target)) return;
    const now=performance.now();
    if(!explicit && (activeVoice || now<captionUntil)) return;
    if(activeVoice) activeVoice.pause();
    activeVoice=undefined;
    if (target) voiceTarget = target;
    const revision=++captionRevision;
    const voiceName=byId("voice-name"); 
    voiceName.textContent=name;
    byId("voice-text").textContent=dialogueLines[key];
    captionBox.hidden=false;
    captionUntil=now+5200;
    listened.set(key,now);
    lastAmbient=now;
    if(soundEnabled) {
      const voice=new Audio(`./audio/${key}.mp3`);
      voice.volume=explicit ? .73 : .54;
      activeVoice=voice;
      voice.addEventListener("loadedmetadata",() => {
        if(revision !== captionRevision || !Number.isFinite(voice.duration)) return;
        captionUntil=Math.max(captionUntil,performance.now()+voice.duration*1000+600);
      },{once:true});
      voice.addEventListener("ended",() => {
        if(revision !== captionRevision) return;
        activeVoice=undefined;
        captionUntil=Math.min(captionUntil,performance.now()+820);
      },{once:true});
      voice.play().catch(() => {
        if(activeVoice === voice) activeVoice=undefined;
      });
    }
  }

  function updateSoundscape() {
    if(!entered) return;
    const now=performance.now();
    if (voiceTarget && !withinVoiceRange(voiceTarget)) {
      activeVoice?.pause();
      activeVoice = undefined;
      voiceTarget = undefined;
      captionRevision++;
      captionUntil = 0;
      captionBox.hidden = true;
    }
    if(now>captionUntil && !activeVoice && !captionBox.hidden) captionBox.hidden=true;
    if (captionBox.hidden && !activeVoice) voiceTarget = undefined;
    if (musicVolume > 0 && !music.paused) {
      const gain = musicGain?.gain;
      const level = musicVolume * (activeVoice ? .5 : 1);
      if (gain) gain.value += .20 * (level - gain.value);
      else music.volume += .20 * (level - music.volume);
    }
    if(!soundEnabled) return;
    if(now-lastAmbient<14500 || modalOpen() || ["upper","balcony","stairs"].includes(surface)) return;
    let nearest, distance=voiceRange;
    for(const actor of plazaActors) {
      if(now-(listened.get(actor.key) ?? -150000)<52000) continue;
      actor.target.getWorldPosition(actorPoint);
      const candidate=camera.position.distanceTo(actorPoint);
      if(candidate<distance) { nearest=actor; distance=candidate; }
    }
    if(nearest) playLine(nearest.key,nearest.name,false,nearest.target);
  }

  function addFloatingParols() {
    const groups=["red","green","warm"];
    const palette={
      red:[0xe65453,0xff655e],
      green:[0x55d184,0x8be79a],
      warm:[0xffaf4e,0xffca71,0xff8368,0xf1bd82,0xffcf9b],
    };
    const rng=randomStream(1985);
    const starShape=new THREE.Shape();
    for(let i=0;i<10;i++) {
      const a=Math.PI/2+i*Math.PI/5, r=i%2 ? .48 : 1;
      const x=Math.cos(a)*r, y=Math.sin(a)*r;
      if(i)starShape.lineTo(x,y);else starShape.moveTo(x,y);
    }
    starShape.closePath();
    const starGeometry=new THREE.ShapeGeometry(starShape);
    const ringGeometry=new THREE.TorusGeometry(1.024,.031,5,21);
    const materials=new Map();

    const sideLaneX = hallX + Math.max(...wings.map(wing => wing.depth)) + 2;
    function addLantern(color,index) {
      const front=index%2===0;
      const sideLane = index >= 36 && sideLaneX < 48;
      let baseX=(rng()-.5)*41.0, baseZ=(front?1:-1)*(23.5+19*rng());
      if(sideLane) {
        baseX=(index%2 ? -1 : 1)*sideLaneX;
        baseZ=-30.5+53.1*rng();
      } else if(index<14) {
        baseX=(rng()-.5)*23.7;
        baseZ=24.2+22.3*rng();
      }
      const baseY=(baseZ < 0 ? 6.2 : 4.15)+8.2*rng()+groundLevel(baseX,baseZ);
      const group=new THREE.Group();
      group.position.set(baseX,baseY,baseZ);
      group.scale.setScalar(.40+.25*rng());
      warmObjects.add(group);
      if(!materials.has(color)) {
        materials.set(color,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,fog:false,toneMapped:false}));
      }
      const star=new THREE.Mesh(starGeometry,materials.get(color));
      const rim=new THREE.Mesh(ringGeometry,materials.get(color));
      const center=new THREE.Mesh(starGeometry,new THREE.MeshBasicMaterial({color:0xffedbe,side:THREE.DoubleSide,fog:false}));
      center.scale.setScalar(.57);
      center.position.z=.025;
      group.add(star,rim,center);
      glow(group,color,0,.09,0,3.8,.35);
      lanterns.push({
        group, baseX, baseY, baseZ, sideLane,
        phase: rng() * Math.PI * 2,
        rate: .045 + rng() * .035,
        heading: Math.random() * Math.PI * 2,
        reach: 2 + rng() * 1.5,
      });
    }

    for(let index=0;index<42;index++) {
      const category=groups[index%4 < 2 ? index%4 : 2];
      const colors=palette[category];
      addLantern(colors[Math.floor(rng()*colors.length)],index);
    }
  }

  const lobbyFurniture = { x: 12.65, z: 4.55, halfWidth: 1.94, halfDepth: 1.22 };

  function stoneTriangle(parent, points, color) {
    const shape = new THREE.Shape();
    points.forEach(([x,z], index) => index ? shape.lineTo(x,-z) : shape.moveTo(x,-z));
    shape.closePath();
    const tile = addMesh(new THREE.ShapeGeometry(shape), color, parent, true);
    tile.rotation.x = -Math.PI / 2;
    tile.position.y = .019;
  }

  function lobbyInlay(parent) {
    const centerZ = 10.72;
    for (let i=0; i<8; i++) {
      const a=i*Math.PI/4;
      const p = (r,b) => [Math.cos(b)*r,centerZ+Math.sin(b)*r];
      const middle = a+Math.PI/8;
      const end = a+Math.PI/4;
      stoneTriangle(parent,[p(.94,a),p(.94,end),p(2.34,middle)],i%2 ? 0xa39270 : 0x64726a);
      stoneTriangle(parent,[p(2.34,middle),p(2.83,a),p(2.83,end)],i%2 ? 0x6f7865 : 0xb49770);
      stoneTriangle(parent,[p(0,0),p(.92,a),p(.92,end)],i%2 ? 0xc1a57f : 0xbfc1a4);
    }
    for(const side of [-1,1]) {
      for(let z=4.14;z<=7.95;z+=.73) {
        stoneTriangle(parent,[[side*.44,z],[0,z-.50],[0,z+.11]],side<0 ? 0x66746c : 0xa8906a);
      }
    }
  }

  function lobbyConsole(parent, x, z) {
    const console = new THREE.Group();
    console.position.set(x, 0, z);
    parent.add(console);
    dress(box(2.58,.115,.77,0,.84,0,carvedWood,console),"timber",3,1);
    dress(box(2.39,.46,.67,0,.56,0,carvedWood,console),"timber",3,1);
    for(const side of [-1,1]) {
      dress(box(1.03,.354,.03,side*.585,.56,.355,shell,console),"weave",2,1);
      box(.081,.030,.041,side*.24,.59,.379,brass,console);
      for(const face of [-1,1])box(.103,.36,.109,side*1.11,.18,face*.27,walnut,console);
    }
    const vessel=cylinder(.13,.205,.223,0x95664b,console);
    vessel.position.set(x>0 ? .72 : -.72,.997,0);
    cylinder(.104,.106,.030,0x4d3b35,console).position.set(vessel.position.x,1.115,0);
    markFixture(lobbyFixtures,x,z,2.58,.81);
  }

  function lobbyColumnWash(parent) {
    const c=document.createElement("canvas");
    c.width=64; c.height=128;
    const pen=c.getContext("2d");
    const gradient=pen.createRadialGradient(32,91,3,32,68,62);
    gradient.addColorStop(0,"#ffe3ab8b");
    gradient.addColorStop(.50,"#ffd39140");
    gradient.addColorStop(1,"#ffd39100");
    pen.fillStyle=gradient; pen.fillRect(0,0,64,128);
    const texture=new THREE.CanvasTexture(c);
    for(const x of [-1,1]) {
      for(const z of [-12.30,12.30]) {
        const px=x*(atriumX+.17);
        const wash=addMesh(new THREE.CylinderGeometry(.425,.467,2.61,14,1,true),0xffffff,parent);
        wash.position.set(px,1.71,z);
        wash.material=new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,
          color:0xffd38f,opacity:.53,blending:THREE.AdditiveBlending});
        const lamp=box(.23,.105,.31,px-x*.43,.095,z+.34,0x795e43,parent);
        lamp.rotation.z=x*.14;
        box(.146,.014,.21,px-x*.43,.153,z+.34,0xffd89d,parent,false);
      }
    }
  }

  function lobbyMaterialsDisplay(parent) {
    const x = 13.15, z = 8.65;
    const display = new THREE.Group();
    display.position.set(x, 0, z);
    parent.add(display);

    dress(box(1.55, .87, .77, 0, .435, 0, carvedWood, display), "timber", 2, 1);
    dress(box(1.24, .52, .035, 0, .49, .396, shell, display), "weave", 2, 1);
    box(1.66, .10, .86, 0, .89, 0, walnut, display);
    box(.055, .59, .07, -.73, 1.19, -.29, walnut, display);
    box(.055, .59, .07, .73, 1.19, -.29, walnut, display);
    box(1.51, .06, .07, 0, 1.49, -.29, brass, display);

    shadeScreen(display, -.36, 1.16, -.08, .58, .39, 1, true);
    const pattern = makeParol(display, .36, 1.19, -.05, .22, 0xd69c58);
    pattern.rotation.y = -.08;

    const plaque = label("Capiz & Parol", 1.22, .23, display, 39);
    plaque.position.set(0, .78, .438);
    const target = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.52, .90),
      new THREE.MeshBasicMaterial({ visible: false }));
    target.position.y = .76;
    interactiveObject(display, target, "Explore Capiz & Parol", () => takePlace(
      "Capiz & Parol",
      "Look at the window sample beside the lantern. Thin panes of capiz shell soften the light in traditional windows. A parol uses a frame and a translucent covering to give light a recognizable star shape. Look for the same glow in the lobby screen and the lanterns above the staircase."
    ));
    markFixture(lobbyFixtures, x, z, 1.66, .86);
  }

  function detailLobby(parent) {
    lobbyInlay(parent);
    lobbyConsole(parent,-6.26,4.73);
    lobbyConsole(parent,6.26,4.73);
    lobbyMaterialsDisplay(parent);
    lobbyColumnWash(parent);
  }

  function newspaperRack(parent, x, z) {
    const rack = new THREE.Group();
    rack.position.set(x, 0, z);
    parent.add(rack);
    const metal = 0x4c514b, wood = 0x72543a;
    for (const side of [-1, 1]) {
      box(.075, 1.28, .075, side * .68, .64, 0, metal, rack);
      box(.09, .08, .82, side * .68, .045, 0, metal, rack);
    }
    box(1.43, .08, .09, 0, .08, .36, metal, rack);
    box(1.43, .08, .09, 0, .08, -.36, metal, rack);
    for (const y of [.56, 1.12]) {
      const pocket = box(1.24, .43, .07, 0, y, .02, wood, rack);
      pocket.rotation.x = -.12;
      box(1.24, .07, .07, 0, y - .18, .08, 0x906d48, rack);
    }
    for (let i = 0; i < 4; i++) {
      const paper = box(.52, .035, .33, -.32, .84 + i * .018, -.10, i ? 0xe8e4d8 : 0xf4f0e6, rack);
      paper.rotation.y = (i - 1.5) * .035;
      box(.16, .016, .008, -.38, .85 + i * .018, .071, 0x77786e, rack);
    }
    const coverColors = [0x9a594a,0x4b7182,0x8a7546,0x596b54,0x815a73,0x6a6a4d,0x536c80];
    rooms.forEach((room, i) => {
      const xOffset = -.51 + (i % 4) * .34;
      const yOffset = i < 4 ? .76 : .67;
      const color = coverColors[i % coverColors.length];
      const cover = box(.25, .35, .028, xOffset, yOffset, .145, color, rack);
      cover.rotation.z = (i % 2 ? -.045 : .045);
      const foldA = box(.075, .35, .024, xOffset - .16, yOffset, .10, color, rack);
      const foldB = box(.075, .35, .024, xOffset + .16, yOffset, .10, color, rack);
      foldA.rotation.y = -.55;
      foldB.rotation.y = .55;
      box(.018, .34, .008, xOffset, yOffset, .165, 0xe6d7b8, rack);
    });
    markFixture(lobbyFixtures, x, z, 1.55, 1.05);
  }

  function furnishLobby(parent) {
    const nook = new THREE.Group();
    nook.position.set(lobbyFurniture.x, 0, lobbyFurniture.z);
    parent.add(nook);
    const wood = 0x75482d, cane = 0xc6a076;
    const mat = addMesh(new THREE.PlaneGeometry(4.04, 2.82), 0xe1c196, nook, true);
    mat.rotation.x = -Math.PI / 2;
    mat.position.set(0, .018, .26);
    dress(mat, "weave", 4, 4);
    for (const side of [-1, 1]) {
      box(.06, .012, 2.82, side * 1.94, .020, .26, 0x734e39, nook);
      box(4.04, .012, .06, 0, .020, .26 + side * 1.34, 0x734e39, nook);

      const chair = new THREE.Group();
      chair.position.set(side * 1.08, 0, -.10);
      chair.rotation.y = -side * .36;
      nook.add(chair);
      box(.95, .119, .89, 0, .481, 0, wood, chair);
      dress(box(.78, .045, .72, 0, .548, .015, cane, chair), "weave", 1, 1);
      dress(box(.74, .57, .065, 0, .94, -.395, cane, chair), "weave", 1, 1);
      box(.92, .090, .10, 0, 1.265, -.395, wood, chair);
      for (const post of [-1, 1]) {
        box(.073, 1.25, .075, post * .422, .642, -.389, wood, chair);
        box(.077, .71, .080, post * .415, .36, .372, wood, chair);
        box(.122, .07, .84, post * .455, .727, -.014, wood, chair);
      }
      registerSeat(chair, siteObjects, .95, .90, "Sit on chair");
    }
    const top = cylinder(.369, .369, .106, wood, nook);
    top.position.set(0, .61, .31);
    cylinder(.057, .102, .53, wood, nook).position.set(0, .31, .31);
    cylinder(.22, .258, .065, wood, nook).position.set(0, .047, .31);
    const vase = addMesh(new THREE.LatheGeometry([
      new THREE.Vector2(.065, .00), new THREE.Vector2(.114, .03), new THREE.Vector2(.144, .109),
      new THREE.Vector2(.111, .206), new THREE.Vector2(.063, .275), new THREE.Vector2(.075, .303),
    ], 16), 0x996347, nook, true);
    vase.position.set(0, .665, .31);
    cylinder(.069, .069, .012, 0x4a3327, nook).position.set(0, .965, .31);
    const catalogue = box(.22, .023, .29, -.16, .676, .46, 0x6c392f, nook);
    catalogue.rotation.y = -.24;
    lightMarker(parent, lobbyFurniture.x, 2.55, lobbyFurniture.z + .6, 6, 12);
    shadeScreen(nook, 0, 2.20, -.90, 2.90, .94, 1, true);
    for (const side of [-1, 1]) {
      box(.105, 2.75, .112, side * 1.57, 1.41, -.96, wood, nook);
      box(.276, .095, .481, side * 1.57, .057, -.94, wood, nook);
    }
  }

  function buildAtrium() {
    roomGroup = new THREE.Group();
    scene.add(roomGroup);
    const lobby = roomGroup;
    atriumRoot = lobby;
    const stone = 0xd3c2a5, ivory = 0xf4e5cc, dark = 0x404b44, green = 0x33463d;
    const top = upperY + height + 1.45;

    box(2 * hallX, .17, 2 * hallZ, 0, -.095, 0, stone);
    paving(lobby, "marble", 2 * hallX - 1.6, 2 * hallZ - 1.6, 0, .002, 0, 2.24);
    for (const x of [-15.6, 15.6, -3.65, 3.65]) {
      box(.105, .010, hallZ * 2 - 2.2, x, .008, 0, 0x8c7151);
    }
    for (const z of [-13.92, 13.92, 3.62, 10.75]) {
      box(31.25, .010, .095, 0, .008, z, 0x8c7151);
    }
    for (const x of [-10.6, -6.75, -5.1, 5.1, 6.75, 10.6]) {
      box(.027, .007, 21.9, x, .001, 0, 0xb3a181);
    }

    for (const floor of [0, 1]) {
      const base = floor * upperY;
      const span = floor ? top - base : upperY;
      for (const side of [-1, 1]) {
        const x = side * hallX;
        const ports = wings.filter((wing) => wing.floor === floor && wing.side === side);
        let edge = -hallZ;
        for (const { z, index } of ports) {
          const left = z - 1.65, right = z + 1.65;
          box(.30, span, left - edge, x, base + span / 2, (edge + left) / 2, ivory);
          box(.30, span - 3.43, 3.3, x, base + (span + 3.43) / 2, z, ivory);
          for (const jamb of [-1, 1]) {
            box(.55, 3.45, .23, x - side * .14, base + 1.725, z + jamb * 1.7, stone);
            box(.56, 3.3, .04, x - side * .19, base + 1.65, z + jamb * 1.58, brass);
          }
          box(.55, .22, 3.7, x - side * .14, base + 3.47, z, stone);
          const sign = label(rooms[index].name, 3.15, .41, lobby, 55, true);
          sign.position.set(x - side * .44, base + 3.83, z);
          sign.rotation.y = -side * Math.PI / 2;
          edge = right;
        }
        box(.30, span, hallZ - edge, x, base + span / 2, (edge + hallZ) / 2, ivory);
      }
    }

    for (const face of [-1, 1]) endElevation(lobby, face, top);
    buildRoofline(lobby, top);

    function balcony(w, d, x, z) {
      box(w, .29, d, x, upperY - .15, z, stone);
      paving(lobby, "marble", w - .12, d - .12, x, upperY - .002, z, 2.13);
    }
    const sideWidth = hallX - atriumX;
    for (const side of [-1, 1]) {
      balcony(sideWidth, hallZ * 2, side * (atriumX + sideWidth / 2), 0);
    }
    balcony(atriumX * 2, hallZ + stairTop, 0, (stairTop - hallZ) / 2);
    balcony(atriumX * 2, hallZ - atriumSouth, 0, (atriumSouth + hallZ) / 2);

    function rail(x1, z1, y1, x2, z2, y2, height = .95) {
      const length = Math.hypot(x2 - x1, z2 - z1);
      const count = Math.max(1, Math.round(length / .54));
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const post = box(.052, height, .052, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + height / 2,
          z1 + (z2 - z1) * t, dark);
        staticBatchMeshes.push(post);
      }
      const start = new THREE.Vector3(x1, y1 + height, z1);
      const end = new THREE.Vector3(x2, y2 + height, z2);
      const axis = end.clone().sub(start);
      const handrail = box(.105, axis.length(), .105, 0, 0, 0, brass);
      handrail.position.copy(start).lerp(end, .5);
      handrail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
    }
    for (const side of [-1, 1]) {
      rail(side * atriumX, stairTop, upperY, side * atriumX, atriumSouth, upperY);
      rail(side * stairHalf, stairTop, upperY, side * atriumX, stairTop, upperY);
      rail(side * stairHalf, stairBottom, 0, side * stairHalf, stairTop, upperY);
    }
    rail(-atriumX, atriumSouth, upperY, atriumX, atriumSouth, upperY);

    const treads = 32;
    const run = (stairBottom - stairTop) / treads;
    for (let i = 0; i < treads; i++) {
      const rise = upperY * (i + 1) / treads;
      const z = stairBottom - (i + .5) * run;
      box(stairHalf * 2, rise, run + .005, 0, rise / 2 - .01, z, i % 2 ? stone : ivory);
      box(stairHalf * 2, .021, .043, 0, rise + .003, z + run / 2 - .021, 0x92794f);
      box(1.85, .014, run - .045, 0, rise + .008, z - .014, 0x69504c);
    }

    for (const side of [-1, 1]) {
      for (const z of columnRows) {
        if (side > 0 && z === -.25) continue;
        const x = side * (atriumX + .17);
        markFixture(lobbyFixtures, x, z, 1.25, 1.25);
        markFixture(upperFixtures, x, z, 1.25, 1.25);
        box(1.08, .18, 1.08, x, .09, z, green);
        box(.94, .27, .94, x, .315, z, stone);
        cylinder(.30, .39, upperY - .87, ivory).position.set(x, (upperY - .87) / 2 + .43, z);
        box(.90, .20, .90, x, upperY - .31, z, stone);
        box(1.03, .11, 1.03, x, upperY - .18, z, brass);
        box(.91, .16, .91, x, upperY + .08, z, stone);
        cylinder(.24, .31, 3.61, ivory).position.set(x, upperY + 1.98, z);
        box(.88, .18, .88, x, upperY + 3.9, z, stone);
      }
      box(hallX - atriumX, .25, hallZ * 2, side * (hallX + atriumX) / 2, top - .07, 0, ivory);
      box(.22, .40, hallZ * 2, side * atriumX, top - .20, 0, walnut);
      for (const z of [-6.4, -.6, 5.25]) {
        dress(box(.12, .58, 3.7, side * (atriumX + .024), upperY + .44, z, shell, lobby), "weave", 1, 3);
      }
    }
    for (const x of [-13.45, 13.45]) for (const z of [-12.5, 12.5]) {
      const groundZ = x === -13.45 && z === -12.5 ? z + 1.8 : z;
      tallPlanter(lobby, x, groundZ, 0, lobbyFixtures);
      tallPlanter(lobby, x, z);
    }

    const glass = addMesh(new THREE.PlaneGeometry(atriumX * 2, hallZ * 2), 0xd0f3ef, lobby);
    glass.rotation.x = Math.PI / 2;
    glass.position.y = top + .08;
    glass.material.side = THREE.DoubleSide;
    glass.material.transparent = true;
    glass.material.opacity = .11;
    glass.material.depthWrite = false;
    for (let z = -hallZ + .18; z <= hallZ; z += 3) {
      box(atriumX * 2, .24, .13, 0, top - .05, z, 0x585c50, lobby);
    }
    for (let x = -atriumX + .15; x <= atriumX; x += 2.91) {
      box(.10, .22, hallZ * 2, x, top, 0, 0x585c50, lobby);
    }

    const chandelierY = 9.58, chandelierZ = 5.75;
    cylinder(.038, .038, top - chandelierY, brass, lobby).position.set(0, (top + chandelierY) / 2, chandelierZ);
    for (const [radius, y] of [[2.14, chandelierY], [1.49, chandelierY - .43]]) {
      const ring = addMesh(new THREE.TorusGeometry(radius, .057, 8, 36), brass, lobby, true);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, y, chandelierZ);
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6, x = radius * Math.cos(angle), z = chandelierZ + radius * Math.sin(angle);
        addMesh(new THREE.SphereGeometry(.101, 8, 5), 0xffe1a0, lobby).position.set(x, y + .095, z);
        glow(warmObjects, 0xffac4f, x, y + .095, z, 1.66, .33);
      }
    }
    lightMarker(lobby, 0, 8.8, chandelierZ, 23, 79);

    for (const [x, y, z, size, color] of [
      [-1.55, 9.15, .55, .48, 0xe9a758],
      [0, 8.38, 1.15, .71, 0xffbb60],
      [1.48, 8.86, .34, .50, 0xd97f4e],
    ]) {
      const cordStart = y + size;
      cylinder(.012, .012, top - cordStart, walnut, lobby)
        .position.set(x, (top + cordStart) / 2, z);
      const lantern = makeParol(lobby, x, y, z, size, color);
      lantern.rotation.y = x * .18;
    }

    // Pick out a standing area behind the south rail without obstructing the balcony.
    const overlook = addMesh(new THREE.PlaneGeometry(3.6, 1.30), 0xbfa37e, lobby, true);
    overlook.rotation.x = -Math.PI / 2;
    overlook.position.set(0, upperY + .018, 9.42);
    dress(overlook, "weave", 3, 1);
    lightMarker(lobby, 0, 8.8, -5.6, 24, 69);

    box(9.6, 2.5, .12, 0, 8.42, -hallZ + .25, green);
    const titleSign = label(title, 8.85, 1.15, lobby, 43, true, subtitle);
    titleSign.position.set(0, 8.59, -hallZ + .327);
    const secondFloorSign = label("Second Floor", 3.9, .48, lobby, 49, true);
    secondFloorSign.position.set(0, 7.62, -hallZ + .33);
    const lobbySign = label("Grand Lobby", 5.3, .63, lobby, 57, true);
    lobbySign.position.set(-6.65, 4.75, hallZ - .244);
    lobbySign.rotation.y = Math.PI;

    furnishLobby(lobby);
    detailLobby(lobby);
    newspaperRack(lobby, -5.15, 10.2);

    marker(lobby, -7.6, -13.05, 0, "Rear Garden",
      "The open arches behind the staircase lead to the reflecting pool, planted paths, and the Weather Station.");
    visitors = lobbyVisitors;
    for (let i = 0; i < 3; i++) {
      const sign = i % 2 ? 1 : -1;
      addVisitor(i, [
        { x: sign * 4.1, z: 7.8, pause: .4 },
        { x: sign * 6.8, z: .6, pause: 1.8, face: sign * Math.PI / 2 },
        { x: sign * 11.6, z: 2.4, pause: 2 },
        { x: sign * 11, z: 8.8, pause: 1 },
      ], i);
    }
    roomGroup = new THREE.Group();
    roomGroup.position.y = upperY;
    lobby.add(roomGroup);
    for (const side of [-1, 1]) {
      addVisitor(side === -1 ? 0 : 1, [
        { x: side * 12.2, z: 7.1, pause: 1.9 },
        { x: side * 12.2, z: -8.4, pause: 2.2, face: -side * Math.PI / 2 },
        { x: side * 15.1, z: -7.3, pause: .7 },
        { x: side * 15.1, z: 7.1, pause: 1.5 },
      ], 1);
    }
  }

  function safePlace(x, z, surface = playerSurface(), from = camera.position.z) {
    const inStair = Math.abs(x) <= stairHalf - .24;
    const sideStair = sideStairPlace(x, z, from, surface);
    if (sideStair !== undefined) return sideStair || undefined;
    let next = ["plaza","garden","covered-walk"].includes(surface) ? "ground" : surface;
    if (surface === "stairs") {
      if (!inStair) return;
      if (z >= stairBottom) next = "ground";
      else if (z <= stairTop) next = "upper";
    } else if (surface === "ground") {
      if (inStair && from >= stairBottom && z < stairBottom) next = "stairs";
      else if (Math.abs(x) < stairHalf + .27 && z > stairTop - .26 && z < stairBottom) return;
    } else if (surface === "upper" && inStair && from <= stairTop && z > stairTop) {
      next = "stairs";
    }

    if (next === "stairs") {
      return { surface: next, y: upperY * THREE.MathUtils.clamp((stairBottom - z) / (stairBottom - stairTop), 0, 1) };
    }
    const floor = next === "upper" ? 1 : 0;
    const wing = wingAt(floor, x, z);
    const inHall = Math.abs(x) <= hallX - .30 && Math.abs(z) <= hallZ - .30;
    if (!wing && !inHall) return floor ? undefined : parkPlace(x, z);
    if (!wing && columnRows.some((columnZ) =>
        !(x > 0 && columnZ === -.25) && Math.abs(Math.abs(x) - (atriumX + .17)) < .75 && Math.abs(z - columnZ) < .75)) return;
    if (wing) {
      const localX = (z - wing.z) * wing.side;
      const localZ = hallX - x * wing.side;
      if (touchesFixture(wing.fixtures,localX,localZ)) return;
    } else if (floor) {
      if (touchesFixture(upperFixtures, x, z)) return;
      if (Math.abs(x) < atriumX + .26 && z > stairTop - .24 && z < atriumSouth + .26 &&
          !(inStair && z <= stairTop)) return;
    } else {
      if (Math.abs(x - lobbyFurniture.x) < lobbyFurniture.halfWidth &&
          Math.abs(z - lobbyFurniture.z) < lobbyFurniture.halfDepth) return;
      if (touchesFixture(lobbyFixtures,x,z) || (Math.abs(x+13.65)<1.67 && Math.abs(z+12.17)<.84)) return;
    }
    return { surface: next, y: floor * upperY, wing: x * (wing?.side ?? 0) > hallX ? wing : undefined };
  }

  function playerSurface() {
    return surface;
  }

  function updatePlace(place) {
    surface = place.surface;
    const room = place.wing?.index ?? -1;
    const places = {
      plaza: "Front Plaza", garden: "Rear Garden", upper: "Second Floor", stairs: "Grand Staircase",
      balcony: "Garden Balcony", "garden-stairs": "Garden Staircase", "covered-walk": "Covered Walk",
    };
    if (surface === "plaza" && Math.abs(camera.position.x - moonGateLocation.x) < 7 &&
        Math.abs(camera.position.z - moonGateLocation.z) < 9.5) places.plaza = "Moon Gate";
    const atStation = surface === "garden" &&
      Math.abs(camera.position.x - weatherStation.x) < weatherStation.halfDepth &&
      Math.abs(camera.position.z - weatherStation.z) < weatherStation.halfWidth;
    const location = rooms[room]?.name ?? (atStation ? "Weather Station" : places[surface] ?? "Grand Lobby");
    if (room !== currentRoom || location !== currentLocation) {
      currentRoom = room;
      currentLocation = location;
      updateLocation();
    }
    syncGalleryLighting(place.wing);
  }

  function loadRoom(index) {
    const wing = wings[index];
    const spawn = wing ? wingPoint(wing, 0, 1.67, -1.8) : new THREE.Vector3(0, 1.67, 9.85);
    camera.position.copy(spawn);
    standFromBench = undefined;
    jumpOffset = 0;
    jumpTime = null;
    yaw = wing ? -wing.side * Math.PI / 2 : 0;
    pitch = 0;
    updatePlace({ surface: wing?.floor ? "upper" : "ground", wing });
    if (route) rebuildRoute();
  }

  function teleport(destination) {
    stopControls();
    cancelRoute();
    if (typeof destination === "number" || destination === "lobby") {
      loadRoom(destination === "lobby" ? -1 : destination);
      return;
    }

    const spawns = {
      "front-plaza": { x: 0, z: 44, surface: "plaza" },
      "moon-gate": { x: moonGateLocation.x + .55, z: moonGateLocation.z + 8.6, surface: "plaza" },
      "rear-garden": { x: 0, z: -22.6, surface: "garden" },
      "garden-sculpture": { x: sculptureLocation.x, z: sculptureLocation.z + 9.4, surface: "garden" },
      "garden-exhibits": { ...gardenExhibits, surface: "garden" },
      "garden-credits": { x: exhibitWall.creditsX, z: exhibitWall.z + 3.7, surface: "garden" },
      "garden-instruments": { x: exhibitWall.instrumentsX, z: exhibitWall.z + 4.55, surface: "garden" },
      pool: { x: 0, z: -26.4, surface: "garden" },
      "weather-station": { ...weatherStationPoint(0, 9), surface: "garden", yaw: weatherStationFacing },
      "second-floor": { x: 0, z: 11.2, surface: "upper" },
      "lower-landing": { x: 0, z: stairBottom + .85, surface: "ground" },
      "upper-landing": { x: 0, z: stairTop - .85, surface: "upper", yaw: Math.PI },
      "garden-stairs": { x: gardenStair.x, z: gardenStair.top + .8, surface: "balcony" },
    };
    const spawn = spawns[destination];
    const elevation = spawn.surface === "upper" || spawn.surface === "balcony"
      ? upperY : groundLevel(spawn.x, spawn.z);
    standFromBench = undefined;
    jumpOffset = 0;
    jumpTime = null;
    camera.position.set(spawn.x, elevation + 1.67, spawn.z);
    yaw = spawn.yaw ?? 0;
    pitch = 0;
    updatePlace({ surface: spawn.surface });
  }

  const routeMarkers = Array.from({ length: 6 }, () => {
    const marker = new THREE.Mesh(
      new THREE.RingGeometry(.11, .25, 6),
      new THREE.MeshBasicMaterial({ color: 0x82f6de, side: THREE.DoubleSide }),
    );
    marker.rotation.x = -Math.PI / 2;
    marker.visible = false;
    scene.add(marker);
    return marker;
  });
  let route;
  let joystick = { right: 0, forward: 0 };

  function position() {
    const { x, y, z } = camera.position;
    const elevation = y - jumpOffset - 1.67;
    const floor = Number(surface === "upper" || surface === "balcony" ||
      (surface.endsWith("stairs") && elevation > upperY / 2));
    return { x, y: elevation, z, surface, floor, yaw };
  }

  function showRouteInstruction(message) {
    const instruction = byId("route-instruction");
    if (instruction.textContent !== message) instruction.textContent = message;
  }

  function finishRoute() {
    const name = rooms[route.index].name;
    route = undefined;
    routeMarkers.forEach(marker => { marker.visible = false; });
    byId("route-arrow").style.rotate = "";
    byId("route-arrow").textContent = "✓";
    showRouteInstruction(`You’ve arrived at ${name}.`);
  }

  function rebuildRoute() {
    const start = position();
    const wing = wings[route.index];
    route.points = findWalkingRoute(start,
      { x: wing.side * (hallX + .7), z: wing.z, index: wing.index }, safePlace);
    route.step = 1;
    route.checkedAt = performance.now();
    route.start = start;
  }

  function guideTo(index) {
    route = { index };
    byId("route-guide").hidden = false;
    byId("route-destination").textContent = rooms[index].name;
    byId("route-arrow").textContent = "↑";
    if (currentRoom === index) {
      finishRoute();
      return;
    }
    rebuildRoute();
    updateRoute();
  }

  function updateRoute() {
    if (!route) return;
    if (currentRoom === route.index) {
      finishRoute();
      return;
    }
    const player = position();
    const distance = point => Math.hypot(point.x - player.x, point.y - player.y, point.z - player.z);
    const nearby = route.points.slice(Math.max(0, route.step - 1), route.step + 6);
    const offRoute = nearby.length ? nearby.every(point => distance(point) > 1.8) : distance(route.start) > 1.5;
    if (offRoute && performance.now() - route.checkedAt > 650) rebuildRoute();
    const farthestReached = route.points.slice(route.step, route.step + 5)
      .findLastIndex(point => distance(point) < .56);
    if (farthestReached >= 0) route.step += farthestReached + 1;
    const next = route.points[Math.min(route.step, route.points.length - 1)];
    routeMarkers.forEach((marker, index) => {
      const point = route.points[route.step + index * 2];
      marker.visible = Boolean(point);
      if (point) marker.position.set(point.x, point.y + .11, point.z);
    });
    if (!next) {
      showRouteInstruction("No clear walking route here. Move toward an open path to recalculate.");
      return;
    }
    const desired = Math.atan2(player.x - next.x, player.z - next.z);
    const difference = Math.atan2(Math.sin(yaw - desired), Math.cos(yaw - desired));
    byId("route-arrow").style.rotate = `${difference}rad`;
    const direction = Math.abs(difference) < .40 ? "Walk forward" :
      Math.abs(difference) > 2.45 ? "Turn around" : difference > 0 ? "Turn right" : "Turn left";
    showRouteInstruction(`${direction} · Follow the mint markers`);
  }

  function walk(dt) {
    const forward = Number(keys.has("KeyW")) - Number(keys.has("KeyS")) + joystick.forward;
    const strafe = Number(keys.has("KeyD")) - Number(keys.has("KeyA")) + joystick.right;
    if (!forward && !strafe) return;
    if (!movementGuide.hidden) movementGuide.hidden = true;
    const sprint = keys.has("ShiftLeft") || keys.has("ShiftRight");
    const speed = (sprint ? 8.1 : 4.75) * dt / Math.max(1, Math.hypot(forward, strafe));
    if (standFromBench) {
      camera.position.copy(standFromBench);
      standFromBench = undefined;
    }
    const { position } = camera;
    const x = position.x + (-Math.sin(yaw) * forward + Math.cos(yaw) * strafe) * speed;
    const z = position.z + (-Math.cos(yaw) * forward - Math.sin(yaw) * strafe) * speed;
    let place = safePlace(x, position.z);
    if (place) position.x = x;
    const alongZ = safePlace(position.x, z);
    if (alongZ) {
      position.z = z;
      place = alongZ;
    }
    if (place) {
      position.y = place.y + 1.67 + jumpOffset;
      updatePlace(place);
    }
  }

  function jump() {
    if (!entered || modalOpen() || jumpTime !== null) return;
    if (standFromBench) {
      camera.position.copy(standFromBench);
      standFromBench = undefined;
    }
    jumpTime = 0;
    movementGuide.hidden = true;
  }

  function updateJump(dt) {
    if (jumpTime === null) return;
    jumpTime += dt;
    const next = Math.max(0, jumpTime * (4.4 - 7.8 * jumpTime));
    camera.position.y += next - jumpOffset;
    jumpOffset = next;
    if (jumpOffset === 0) jumpTime = null;
  }

  const modalOpen = () => Boolean(document.querySelector("dialog[open]"));
  const resetPad = bindMovementPad(byId("movement-pad"), (right, forward) => { joystick = { right, forward }; });
  function stopControls() {
    resetPad();
  }
  function cancelRoute() {
    route = undefined;
    routeMarkers.forEach(marker => { marker.visible = false; });
    byId("route-guide").hidden = true;
  }
  byId("route-cancel").addEventListener("click", cancelRoute);
  const canvas = renderer.domElement;
  let ignoreMouseUntil = 0;
  const lock = () => {
    if (touch || !canvas.requestPointerLock || modalOpen()) return;
    try {
      ignoreMouseUntil = performance.now() + 160;
      canvas.requestPointerLock()?.catch(() => {});
    } catch {
      // Drag and arrow-key look remain available.
    }
  };

  let drag;
  canvas.addEventListener("pointerdown", (event) => {
    if (document.pointerLockElement === canvas) {
      if (event.button === 0 && !modalOpen()) hitInteraction(center)?.activate();
      return;
    }
    if (event.button !== 0 || drag || modalOpen()) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, distance: 0 };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    drag.distance += Math.abs(dx) + Math.abs(dy);
    drag.x = event.clientX;
    drag.y = event.clientY;
    look(dx, dy);
  });
  canvas.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId) return;
    if (drag.distance < 6) {
      const bounds = canvas.getBoundingClientRect();
      pointer.set(
        (event.clientX - bounds.left) * 2 / bounds.width - 1,
        1 - (event.clientY - bounds.top) * 2 / bounds.height
      );
      const selected = hitInteraction(pointer);
      if (selected) selected.activate();
      else lock();
    }
    drag = undefined;
  });
  canvas.addEventListener("lostpointercapture", () => { drag = undefined; });
  document.addEventListener("mousemove", (event) => {
    if (document.pointerLockElement === canvas && performance.now() >= ignoreMouseUntil) {
      look(event.movementX, event.movementY);
    }
  });

  function look(dx, dy) {
    yaw -= dx * .0026;
    pitch = THREE.MathUtils.clamp(pitch - dy * .0026, -1.33, 1.33);
  }

  const movementKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "ShiftLeft", "ShiftRight"]);
  window.addEventListener("keydown", (event) => {
    if (modalOpen()) return;
    if (event.code === "Space" && entered &&
        !event.target.matches?.("input, select, textarea, button:focus-visible, a:focus-visible")) {
      event.preventDefault();
      if (!event.repeat) jump();
      return;
    }
    if (movementKeys.has(event.code) && !event.target.matches?.("select, input, textarea")) {
      event.preventDefault();
      keys.add(event.code);
    }
    if (event.code === "KeyM" && entered && !event.repeat) setSound(!soundEnabled);
    if (event.code === "KeyE" && !event.repeat) {
      const selected = hitInteraction(center);
      (selected?.keyboardActivate ?? selected?.activate)?.();
    }
  });
  byId("touch-jump").addEventListener("click", jump);
  window.addEventListener("keyup", (event) => keys.delete(event.code));
  window.addEventListener("blur", () => { keys.clear(); stopControls(); });
  for (const button of document.querySelectorAll("[data-move]")) {
    button.addEventListener("pointerdown", (event) => {
      button.setPointerCapture(event.pointerId);
      keys.add(button.dataset.move);
    });
    for (const type of ["pointerup", "lostpointercapture", "pointercancel"]) {
      button.addEventListener(type, () => keys.delete(button.dataset.move));
    }
  }
  if (touch) {
    for (const control of [canvas, byId("visitor-controls")]) {
      control.addEventListener("contextmenu", event => event.preventDefault());
    }
  }

  function hitInteraction(position) {
    ray.setFromCamera(position, camera);
    const wing = wings[currentRoom];
    const targetsHere = wing ? [...wing.targets, ...siteObjects] : siteObjects;
    const hit = ray.intersectObjects(targetsHere, false).find(({ object, distance }) =>
      object.userData.interaction && (!object.userData.interaction.landmark || distance <= 4.6)
    );
    return hit?.object.userData.interaction;
  }

  function nearbyNewsletterHint() {
    if (rooms[currentRoom]?.id !== "newsletter") return "";
    let distance = 4 ** 2;
    let hint = "";
    for (const { object, hint: text } of newsletterHints) {
      const candidate = camera.position.distanceToSquared(object.getWorldPosition(newsletterHintPoint));
      if (candidate >= distance) continue;
      distance = candidate;
      hint = text;
    }
    return hint;
  }

  buildEnvironment();
  buildAtrium();
  seatedPair(atriumRoot);
  buildDocent(atriumRoot);
  plazaActors.push({target:docent.group,key:"docent",name:"Museum guide"});
  plazaActors.push({target:gardenVisitors[0].group,key:"guest",name:"Bisita"});
  for (const wing of wings) buildWing(wing);
  const firstFloorRoamers = [], secondFloorRoamers = [];
  const safeRoomWalk = (wing) => {
    const spacing = .4;
    const maxX = Math.floor((width / 2 - .78) / spacing);
    const maxZ = Math.floor((wing.depth - 1.7) / spacing);
    const targetZ = Math.min(maxZ, Math.max(1, Math.round((wing.depth - 2.9) / spacing)));
    const blocked = (xIndex, zIndex) => {
      const x = xIndex * spacing, z = .3 - zIndex * spacing;
      return wing.fixtures.some((fixture) =>
        Math.abs(x - fixture.x) < fixture.halfW + .28 &&
        Math.abs(z - fixture.z) < fixture.halfD + .28);
    };
    const start = { x: 0, z: 0 };
    if (blocked(start.x, start.z)) return [];
    let goal;
    for (let z = targetZ; z >= 1 && !goal; z--) {
      for (let x = 0; x <= maxX; x++) {
        for (const candidateX of x ? [x, -x] : [0]) {
          if (!blocked(candidateX, z)) { goal = { x: candidateX, z }; break; }
        }
        if (goal) break;
      }
    }
    if (!goal) return [];

    const key = (x, z) => `${x},${z}`;
    const startKey = key(start.x, start.z), goalKey = key(goal.x, goal.z);
    const queue = [[start.x, start.z]], previous = new Map([[startKey, null]]);
    const directions = [[0, 1], [-1, 0], [1, 0], [0, -1]];
    for (let cursor = 0; cursor < queue.length && !previous.has(goalKey); cursor++) {
      const [x, z] = queue[cursor];
      for (const [dx, dz] of directions) {
        const nx = x + dx, nz = z + dz, nextKey = key(nx, nz);
        if (Math.abs(nx) > maxX || nz < 0 || nz > maxZ || blocked(nx, nz) || previous.has(nextKey)) continue;
        previous.set(nextKey, key(x, z));
        queue.push([nx, nz]);
      }
    }
    if (!previous.has(goalKey)) return [];

    const cells = [];
    for (let cursor = goalKey; cursor; cursor = previous.get(cursor)) {
      const [x, z] = cursor.split(",").map(Number);
      cells.push({ x: x * spacing, z: .3 - z * spacing });
    }
    cells.reverse();
    const corners = [cells[0]];
    for (let i = 1; i < cells.length - 1; i++) {
      const before = cells[i - 1], here = cells[i], after = cells[i + 1];
      if (Math.sign(here.x - before.x) !== Math.sign(after.x - here.x) ||
          Math.sign(here.z - before.z) !== Math.sign(after.z - here.z)) corners.push(here);
    }
    if (cells.length > 1) corners.push(cells[cells.length - 1]);
    const viewCellIndex = Math.floor((cells.length - 1) * .58);
    if (viewCellIndex > 0 && viewCellIndex < cells.length - 1 &&
        !corners.some((point) => point.x === cells[viewCellIndex].x && point.z === cells[viewCellIndex].z)) {
      const insertionIndex = corners.findIndex((point) =>
        cells.findIndex((cell) => cell.x === point.x && cell.z === point.z) > viewCellIndex);
      corners.splice(insertionIndex < 0 ? corners.length - 1 : insertionIndex, 0, cells[viewCellIndex]);
    }
    const viewCell = cells[viewCellIndex];
    return corners.map((point) => ({ ...point,
      view: point.x === viewCell.x && point.z === viewCell.z }));
  };
  const floorRoute = (floor, ids) => {
    const route = [];
    const ordered = ids.map((id) => wings.find((wing) => rooms[wing.index].id === id)).filter(Boolean);
    const door = (wing) => wingPoint(wing, 0, 0, .3);
    for (let i = 0; i < ordered.length; i++) {
      const wing = ordered[i], nextWing = ordered[(i + 1) % ordered.length];
      const entry = door(wing);
      route.push({ x: entry.x, z: entry.z, pause: 0 });
      const safePath = safeRoomWalk(wing);
      for (const point of safePath.slice(1)) {
        const world = wingPoint(wing, point.x, 0, point.z);
        const viewing = point.view;
        const towardPositiveLocalX = point.x >= 0;
        const towardPositiveWorldZ = towardPositiveLocalX ? wing.side > 0 : wing.side < 0;
        route.push({ x: world.x, z: world.z, pause: viewing ? 5 : 0,
          view: viewing, face: towardPositiveWorldZ ? 0 : Math.PI });
      }
      for (const point of safePath.slice(0, -1).reverse()) {
        const world = wingPoint(wing, point.x, 0, point.z);
        route.push({ x: world.x, z: world.z, pause: 0 });
      }
      route.push({ x: entry.x, z: entry.z, pause: 0 });
      route.push({ x: wing.side * 14.4, z: wing.z, pause: 0 });
      if (floor === 1 && wing.side !== nextWing.side) {
        route.push({ x: wing.side * 14.4, z: 14.2, pause: 0 });
        route.push({ x: nextWing.side * 14.4, z: 14.2, pause: 0 });
      } else if (floor === 0 && wing.side !== nextWing.side) {
        // Go around the front landing instead of crossing beneath the stairs.
        route.push({ x: wing.side * 14.4, z: stairBottom + 1.1, pause: 0 });
        route.push({ x: nextWing.side * 14.4, z: stairBottom + 1.1, pause: 0 });
      }
      route.push({ x: nextWing.side * 14.4, z: nextWing.z, pause: 0 });
    }
    return route;
  };
  const characterDesigns = [
    { name:"Girl 1", topColor:0xc3222d, bottomColor:0x111113, shoeColor:0x171719, hair:"curly", curlLength:"long", hairColor:0x171513, bangs:"curtain", sleeves:"off-shoulder", shortSleeves:true, bottom:"skirt", pleated:true, heels:true, asymmetricBlouse:true },
    { name:"Girl 2", topColor:0x17243b, bottomColor:0x365d85, shoeColor:0x171719, hair:"shoulder", hairColor:0x171513, bangs:"side", glasses:"dark", stripes:[0x080b12,0x080b12,0x080b12] },
    { name:"Girl 3", topColor:0xadd8ed, bottomColor:0x426a8c, shoeColor:0x252321, hair:"pony", hairColor:0x171513, glasses:"clear", glassesShape:"cat-eye", glassesColor:0x665640, sleeves:"none", stripes:[0xf6f4ee,0x85b9d7,0xf6f4ee] },
    { name:"Girl 4", topColor:0x172a50, bottomColor:0x456b8a, shoeColor:0x76543c, hair:"shoulder", hairColor:0x171513, glasses:"dark", shortSleeves:true, bottom:"skirt" },
    { name:"Girl 5", topColor:0xf1eee7, bottomColor:0x171719, shoeColor:0x171719, hair:"shoulder", hairColor:0x38251d, glasses:"dark", sleeves:"none", bottom:"shorts" },
    { name:"Girl 6", topColor:0xe87394, bottomColor:0x171719, shoeColor:0x171719, hair:"shoulder", hairColor:0x761c28, bangs:true, glasses:"dark", glassesColor:0xb47d75, collar:"rectangle", collarColor:0xe87394, shortSleeves:true, puffSleeves:true },
    { name:"Girl 7", topColor:0xf1eee7, bottomColor:0x426a8c, shoeColor:0x171719, hair:"long-pony", hairColor:0x171513, bangs:true, bow:true, glasses:"sunglasses", glassesShape:"round", shortSleeves:true },
    { name:"Girl 8", topColor:0x858789, bottomColor:0x77797b, shoeColor:0x171719, hair:"shoulder", hairColor:0x171513, glasses:"dark", collar:true, collarColor:0x858789, bottom:"dress", shortSleeves:true },
    { name:"Girl 9", topColor:0x77503f, bottomColor:0x171719, shoeColor:0x171719, hair:"shoulder", hairColor:0x38251d, bangs:true, shortSleeves:true },
    { name:"Boy 1", topColor:0x1d3553, bottomColor:0x252f42, shoeColor:0xf0eee8, hair:"short", hairColor:0x171513, glasses:"dark", collar:true, shortSleeves:true },
    { name:"Boy 2", topColor:0x223753, bottomColor:0x29374d, shoeColor:0x19191a, hair:"wavy", hairColor:0x171513, glasses:"dark", plaid:0x101720 },
    { name:"Boy 3", topColor:0x171719, bottomColor:0x72777b, shoeColor:0xf0eee8, hair:"short", hairColor:0x171513, glasses:"dark", bottom:"shorts", socks:true, shortSleeves:true },
    { name:"Boy 4", topColor:0x203557, bottomColor:0x252f42, shoeColor:0x171719, hair:"side-swept", hairColor:0x171513, bangs:"swept", glasses:"dark", glassesShape:"rounded-rect", jacketColor:0x334936 },
    { name:"Boy 5", topColor:0xff25df, bottomColor:0x426a8c, shoeColor:0x171719, hair:"short", hairColor:0x171513, collar:true, collarColor:0xff25df, shortSleeves:true },
    { name:"Boy 6", topColor:0xf1eee7, bottomColor:0x252f42, shoeColor:0x171719, hair:"curly", hairColor:0x171513, glasses:"dark", collar:true, shortSleeves:true },
    { name:"Boy 7", topColor:0xd2bc92, bottomColor:0x171719, shoeColor:0x171719, hair:"short", hairColor:0x171513, glasses:"dark", glassesShape:"rect", shortSleeves:true },
    { name:"Boy 8", topColor:0xf1eee7, bottomColor:0x788674, shoeColor:0x171719, hair:"curly", hairColor:0x171513, shortSleeves:true },
    { name:"Boy 9", topColor:0x77503f, bottomColor:0x28364b, shoeColor:0x171719, hair:"short", hairColor:0x171513, shortSleeves:true },
    { name:"Boy 10", topColor:0x4272a2, bottomColor:0x426a8c, shoeColor:0x171719, hair:"tied-back", hairColor:0x171513, shortSleeves:true },
    { name:"Boy 11", topColor:0x74787d, bottomColor:0x29374d, shoeColor:0x171719, hair:"short", hairColor:0x171513, jacketColor:0x171719 },
  ];
  const visitorSkinTones = [
    0xd6a375, 0xefcda8, 0xeaba82, 0xd8ae88, 0xefcda8, 0xeaba82, 0xd8ae88, 0xd59e6b, 0xd6a375,
    0xd59e6b, 0xd6a375, 0xd59e6b, 0xefcda8, 0x784922, 0xf2d5c3, 0xeaba82, 0xf2d5c3, 0xefcda8, 0xd59e6b, 0xf2d5c3,
  ];
  const visitorHeights = [7, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 6, 6, 7, 7, 6, 7, 7, 6, 7];
  characterDesigns.forEach((design, index) => {
    design.skinColor = visitorSkinTones[index];
    design.height = visitorHeights[index];
  });
  const firstFloorRoute = floorRoute(0, ["artworks", "newsletter", "poster", "photography"]);
  const secondFloorRoute = floorRoute(1, ["rs-maps", "tropmet-post", "cmm-plots"]);
  roomGroup = scene;
  depth = 18;
  visitors = firstFloorRoamers;
  const placeOnRoute = (visitor, route, start, y, direction = 1) => {
    const from = start % route.length, to = (from + direction + route.length) % route.length;
    visitor.next = to;
    visitor.direction = direction;
    visitor.group.position.set(route[from].x, y - .03, route[from].z);
    visitor.group.rotation.y = Math.atan2(route[to].x - route[from].x, route[to].z - route[from].z);
  };
  const firstFloorDesigns = [0, 1, 2, 4, 9, 12, 13, 14, 17].map((index) => characterDesigns[index]);
  const secondFloorDesigns = [3, 5, 6, 7, 8, 10, 11, 15, 16, 18, 19].map((index) => characterDesigns[index]);
  let girl1;
  for (let i = 0; i < firstFloorDesigns.length; i++) {
    const design = firstFloorDesigns[i];
    const visitor = addVisitor(i, firstFloorRoute, i, design);
    visitor.elevation = (x, z) => Math.abs(x) > hallX - .3 || Math.abs(z) > hallZ - .3 ? groundLevel(x, z) : 0;
    visitor.floor = 0;
    visitor.group.userData.character = design.name;
    const start = Math.floor(firstFloorRoute.length * i / firstFloorDesigns.length);
    const direction = design.name === "Girl 1" ? 1 : Math.random() < .5 ? -1 : 1;
    placeOnRoute(visitor, firstFloorRoute, start, 0, direction);
    if (design.name === "Girl 1") girl1 = visitor;
  }
  visitors = secondFloorRoamers;
  for (let i = 0; i < secondFloorDesigns.length; i++) {
    const design = secondFloorDesigns[i];
    const visitor = addVisitor(i, secondFloorRoute, i, design);
    visitor.elevation = () => upperY;
    visitor.floor = 1;
    visitor.group.userData.character = design.name;
    const start = Math.floor(secondFloorRoute.length * i / secondFloorDesigns.length);
    placeOnRoute(visitor, secondFloorRoute, start, upperY, Math.random() < .5 ? -1 : 1);
  }
  const boy4 = firstFloorRoamers.find((visitor) => visitor.group.userData.character === "Boy 4");
  if (girl1 && boy4) {
    boy4.followTarget = girl1;
    boy4.speed = girl1.speed * .98;
    boy4.direction = girl1.direction;
    boy4.next = girl1.next;
    const gap = 1.4;
    boy4.group.position.set(
      girl1.group.position.x - Math.sin(girl1.group.rotation.y) * gap,
      girl1.group.position.y,
      girl1.group.position.z - Math.cos(girl1.group.rotation.y) * gap,
    );
    boy4.group.rotation.y = girl1.group.rotation.y;
  }
  const secondFloorRooms = wings.filter((wing) => wing.floor === 1);
  const secondFloorCatRoute = [];
  const addRoomWalk = (wing) => {
    const backZ = -Math.max(3, wing.depth - 1.4);
    for (const [x, z] of [[0, -.8], [-2.35, -2.7], [2.35, -4.8], [-2.35, Math.max(-7.4, backZ)], [2.35, Math.max(-10.1, backZ + 1)], [0, backZ], [0, -.8]]) {
      const point = wingPoint(wing, x, 0, z);
      secondFloorCatRoute.push([point.x, point.z]);
    }
  };
  const roomWithSideAndZ = (side, z) => secondFloorRooms.find((wing) => wing.side === side && wing.z === z);
  const rsMapsWing = roomWithSideAndZ(1, -7.25);
  const tropmetWing = roomWithSideAndZ(-1, 7.25);
  const cmmWing = roomWithSideAndZ(-1, -7.25);
  if (rsMapsWing && tropmetWing && cmmWing) {
    addRoomWalk(rsMapsWing);
    secondFloorCatRoute.push([16.7, -7.25], [14.4, -7.25], [14.4, 14.2], [-14.4, 14.2], [-14.4, 7.25], [-16.7, 7.25]);
    addRoomWalk(tropmetWing);
    secondFloorCatRoute.push([-16.7, 7.25], [-14.4, 7.25], [-14.4, -7.25], [-16.7, -7.25]);
    addRoomWalk(cmmWing);
    secondFloorCatRoute.push([-16.7, -7.25], [-14.4, -7.25], [-14.4, 14.2], [14.4, 14.2], [14.4, -7.25], [16.7, -7.25]);
    addRoamingAnimal(scene, true, secondFloorCatRoute, {
      color: 0x171719, dark: 0x08090b, eyeColor: 0xc9dc58,
      groundY: () => upperY, secondFloorOnly: true,
    });
  }
  byId("launch-weather-balloon").addEventListener("click", launchWeatherBalloon);
  launchButton.addEventListener("click", launchWeatherBalloon);
  byId("open-weather-radar").addEventListener("click", openRadar);
  byId("open-weather-sounding").addEventListener("click", openSounding);
  camera.position.set(0, groundLevel(0,47.25) + 1.67, 47.25);
  yaw = touch ? -.58 : -.43;
  pitch = .065;
  setTimeOfDay("night");
  buildStaticBatches();
  batchStaticBoxes(atriumRoot);
  syncGalleryLighting(undefined);
  for (const { light, range } of siteLights) light.getWorldPosition(range.center);
  // Keep the visible light count fixed while doors reveal or hide gallery geometry.
  // Three.js specializes its material shaders to the number of lights in the scene.
  const galleryLightMounts = [];
  for (const wing of wings) {
    wing.exhibits.traverse(light => {
      if (light.isPointLight) galleryLightMounts.push({ light, mount: light.parent, offset: light.position.clone() });
    });
  }
  for (const { light } of galleryLightMounts) scene.attach(light);
  function updateView() {
    camera.rotation.set(pitch, yaw, 0);
    camera.updateMatrixWorld();
    viewFrustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const { light, range, currentIntensity } of siteLights) {
      light.intensity = viewFrustum.intersectsSphere(range) ? currentIntensity : 0;
    }
    syncWingVisibility();
  }
  async function prepareGraphics(onTexturesReady) {
    async function waitForPreparation(work) {
      let deadline;
      try {
        await Promise.race([work, new Promise(resolve => { deadline = window.setTimeout(resolve, 4000); })]);
      } finally {
        window.clearTimeout(deadline);
      }
    }
    await waitForPreparation(Promise.all(entranceTextures));
    onTexturesReady();
    updateView();
    // Compile the gallery material variants under the welcome screen, before any doorway reveals them.
    for (const wing of wings) wing.exhibits.visible = true;
    await waitForPreparation(renderer.compileAsync(scene, camera).catch(() => {}));
    // Prime the lobby and the busiest rooms at a tiny viewport. This uploads their
    // geometry and sign textures without drawing a full-resolution hidden frame.
    const start = camera.position.clone();
    const startYaw = yaw;
    const preparationViews = [undefined, ...wings.filter(wing =>
      ["newsletter", "rs-maps"].includes(rooms[wing.index].id))];
    for (const wing of preparationViews) {
      await new Promise(resolve => window.setTimeout(resolve, 0));
      renderer.setViewport(0, 0, 8, 8);
      renderer.setScissor(0, 0, 8, 8);
      renderer.setScissorTest(true);
      camera.position.copy(wing ? wingPoint(wing, 0, 1.67, -1.8) : new THREE.Vector3(0, 1.67, 10));
      yaw = wing ? -wing.side * Math.PI / 2 : 0;
      updateView();
      if (wing) wing.exhibits.visible = true;
      renderer.render(scene, camera);
    }
    renderer.setScissorTest(false);
    resize();
    camera.position.copy(start);
    yaw = startYaw;
    updateView();
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(now => {
    if (!entered || document.hidden) return;
    if (lowGraphics.checked) {
      if (now + .5 < nextFrame) return;
      if (now - nextFrame > 100) nextFrame = now;
      nextFrame += 1000 / 30;
    }
    const dt = Math.min(clock.getDelta(), .04);
    if (!reduceMotion.matches) worldTime += dt;
    if (!modalOpen()) {
      const turn = Number(keys.has("ArrowLeft")) - Number(keys.has("ArrowRight"));
      const tilt = Number(keys.has("ArrowUp")) - Number(keys.has("ArrowDown"));
      look(-turn * dt * 650, -tilt * dt * 550);
      walk(dt);
      updateRoute();
    }
    updateJump(dt);
    updateBalloonFlight(dt);
    updateView();
    streamWingTextures(now);
    for (const update of galleryAnimations) update(clock.elapsedTime);
    for (const { light, mount, offset } of galleryLightMounts) mount.localToWorld(light.position.copy(offset));
    if (!modalOpen()) {
      if (inView(0, 2, 0, 25)) animateVisitors(dt, lobbyVisitors, true);
      if (inView(0, 2, -34, 47)) animateVisitors(dt, gardenVisitors, true);
      for (const wing of wings) {
        if (wing.index === currentRoom || (Math.hypot(camera.position.x - wing.side * hallX,
            camera.position.z - wing.z) < 12.4 &&
            inView(wing.side * (hallX + wing.depth / 2), wing.floor * upperY + 2.5, wing.z, wing.depth / 2 + 5))) {
          animateVisitors(dt, wing.visitors, true);
        }
      }
      animateVisitors(dt, camera.position.y < upperY / 2 ? firstFloorRoamers : secondFloorRoamers, true);
    }
    animateLighting();
    animatePark(dt);
    animateCampus(dt);
    animateFestival(dt);
    performanceTV?.update(rooms[currentRoom]?.id === "reading-room" && !modalOpen(), soundEnabled);
    const visibleFloor = camera.position.y >= upperY / 2 ? 1 : 0;
    for (const [floor, crowd] of [[0, firstFloorRoamers], [1, secondFloorRoamers]]) {
      for (const visitor of crowd) {
        visitor.group.visible = floor === visibleFloor;
      }
    }
    if (now >= nextInteractionCheck) {
      const aimed = hitInteraction(center);
      const hint = aimed ? aimed.prompt ?? ((touch ? "" : "E · ") + aimed.title) : nearbyNewsletterHint();
      if (prompt.textContent !== hint) prompt.textContent = hint;
      nextInteractionCheck = now + 120;
    }
    renderer.render(scene, camera);
  });
  const mapLayout = {
    hallX, hallZ, atriumX, atriumSouth, stairHalf, stairTop, stairBottom, gardenStair, width, columnRows,
    wings: wings.map(wing => ({ ...wing, name: rooms[wing.index].name, panel: rooms[wing.index].look.panel })),
  };
  const drawMap = (canvas, floor, visitor, compact) => drawMuseumMap(canvas, mapLayout, floor, visitor, compact);
  return {
    loadRoom, position, guideTo, stopControls, startSound, drawMap, teleport, setTimeOfDay, prepareGraphics,
    openPerformanceTV: () => performanceTV?.open(),
    isSoundEnabled: () => soundEnabled, setMusicVolume,
  };
}
