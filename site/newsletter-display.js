import { bookSpreads } from "./newsletter-reader.js";
import { newsletterPage } from "./rooms/newsletter-catalog.js";

// Oversized, spiral-bound newsletter sculptures.
export function createNewsletterDisplay({
  THREE, parent, issue, x, z, index, queueTexture, loadTexture, registerTarget, registerAnimation, reduceMotion,
  touch = false, onOpen,
}) {
  const group = new THREE.Group();
  group.name = `Newsletter ${index + 1}: ${issue.id}`;
  group.userData.newsletterId = issue.id;
  group.position.set(x, 0, z);
  group.rotation.y = x < 0 ? .22 : -.22;
  parent.add(group);
  const colors = [0x267b87, 0xb76b42, 0x526c57, 0xc39a45, 0x657b9e];
  const color = colors[Math.floor(index / 2) % colors.length];
  function mesh(geometry, tint, holder = group) {
    const object = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: tint, roughness: .68 }));
    holder.add(object);
    return object;
  }
  function block(w, h, d, px, py, pz, tint, holder = group) {
    const object = mesh(new THREE.BoxGeometry(w, h, d), tint, holder);
    object.position.set(px, py, pz);
    return object;
  }
  const activate = () => onOpen(issue.id, turn?.next ?? spread, syncSpread);
  function interactive(object, title, click = activate) {
    object.userData.interaction = { title, activate: click, keyboardActivate: activate, prompt: title };
    object.userData.newsletterId = issue.id;
    registerTarget(object);
  }

  // A low paper-colored island, stacked volumes, and a sculptural book cradle.
  block(2.86, .14, 2.12, 0, .07, 0, 0xe7d6b1);
  for (let i = 0; i < 3; i++) {
    const volume = block(2.30 - i * .08, .105, 1.04, 0, .22 + i * .12, .12, i === 1 ? 0xf2e7cb : color);
    volume.rotation.y = (i - 1) * .06;
  }
  block(.19, .92, .22, 0, .83, -.19, 0x7f6747);
  block(1.90, .10, .44, 0, 1.29, -.09, color);

  const book = new THREE.Group();
  book.position.set(0, 2.23, -.12);
  book.rotation.x = -.12;
  group.add(book);
  const pageW = 1.055, pageH = 1.49;
  const wide = issue.aspect > 1;
  const spreads = bookSpreads(issue);
  const pages = [];
  let spread = 0;
  let pending;
  let turn;

  function pageURL(spreadIndex, side) {
    const leaf = spreads[spreadIndex][side < 0 ? "left" : "right"];
    return leaf ? newsletterPage(issue, leaf.page).href : undefined;
  }

  function paint(page, texture) {
    page.material.map = texture ?? null;
    page.material.color.set(texture ? 0xffffff : 0xf9f0dc);
    page.material.needsUpdate = true;
  }

  function pageUV(page, side, mirrored = false) {
    const uv = page.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const x = (mirrored ? i % 2 === 0 : i % 2 !== 0) ? 1 : 0;
      uv.setX(i, wide ? x / 2 + (side > 0 ? .5 : 0) : x);
    }
    uv.needsUpdate = true;
  }

  const turningLeaf = new THREE.Group();
  book.add(turningLeaf);
  turningLeaf.visible = false;
  const front = mesh(new THREE.PlaneGeometry(pageW, pageH), 0xf9f0dc, turningLeaf);
  const back = mesh(new THREE.PlaneGeometry(pageW, pageH), 0xf9f0dc, turningLeaf);
  back.material.side = THREE.BackSide;
  for (const face of [front, back]) face.material.toneMapped = false;

  function clearTurn() {
    turn = undefined;
    turningLeaf.visible = false;
    paint(front);
    paint(back);
  }

  function flip(side) {
    if (!pending && !turn) return showSpread(spread + side, side);
  }

  function syncSpread(next) {
    if (next !== (turn?.next ?? spread) || pending) return showSpread(next);
  }

  async function showSpread(next, side = 0) {
    if (next < 0 || next >= spreads.length) return;
    const request = Symbol();
    pending = request;
    try {
      const animate = side && !reduceMotion();
      const source = animate ? pageURL(spread, side) : undefined;
      const [outgoing, ...textures] = await Promise.all([source, pageURL(next, -1), pageURL(next, 1)]
        .map(url => url ? loadTexture(url) : undefined));
      if (pending !== request) return;
      const from = side > 0 ? 1 : 0;
      const to = 1 - from;
      // Detach the initial queued materials so a late texture cannot overwrite a turned page.
      pages.forEach((page, index) => {
        if (page.material === firstMaterials[index]) page.material = firstMaterials[index].clone();
      });
      paint(pages[from], textures[from]);
      if (!animate) {
        paint(pages[to], textures[to]);
        spread = next;
        clearTurn();
        return;
      }
      front.position.set(side * .59, 0, .043);
      back.position.copy(front.position);
      pageUV(front, side);
      pageUV(back, -side, true);
      paint(front, outgoing);
      paint(back, textures[to]);
      turningLeaf.rotation.y = -side * .10;
      turningLeaf.visible = true;
      turn = { side, next, destination: pages[to], texture: textures[to] };
    } catch {
      // Keep the current spread so the visitor can retry the turn.
    } finally {
      if (pending === request) pending = undefined;
    }
  }

  for (const side of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.rotation.y = side * -.10;
    book.add(leaf);
    const frame = block(pageW + .10, pageH + .12, .10, side * .59, 0, -.09, color, leaf);
    block(pageW + .02, pageH + .025, .075, side * .59, 0, -.015, 0xf0e4c6, leaf);
    const page = mesh(new THREE.PlaneGeometry(pageW, pageH), 0xf9f0dc, leaf);
    page.position.set(side * .59, 0, .035);
    page.material.side = THREE.DoubleSide;
    page.material.toneMapped = false;
    pageUV(page, side);
    pages.push(page);
    const url = pageURL(0, side);
    if (url) queueTexture(page, url);
    const direction = side < 0 ? "Previous" : "Next";
    interactive(page, touch ? `Tap · ${direction} page` : `Click · ${direction} page · E opens reader`,
      () => flip(side));
    interactive(frame, touch ? "Tap frame to open reader" : "Click frame or press E to open reader");
  }
  const firstMaterials = pages.map(page => page.material);
  registerAnimation(time => {
    if (!turn) return;
    turn.start ??= time;
    const progress = Math.min(1, (time - turn.start) / .48);
    const eased = progress * progress * (3 - 2 * progress);
    turningLeaf.rotation.y = -turn.side * (.10 + (Math.PI - .20) * eased);
    if (progress < 1) return;
    paint(turn.destination, turn.texture);
    spread = turn.next;
    clearTurn();
  });
  // Brass wire loops sit in front of the center gutter like the reference sculpture.
  for (let i = 0; i < 9; i++) {
    const ring = mesh(new THREE.TorusGeometry(.10, .018, 6, 16), 0xc6ae72, book);
    ring.position.set(0, -.65 + i * .163, .065);
    ring.rotation.x = .25;
  }

  // An oversized loose page curling up from the base.
  const curl = new THREE.PlaneGeometry(.45, .88, 1, 12);
  const vertices = curl.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const t = (vertices.getY(i) + .44) / .88;
    vertices.setZ(i, Math.sin(t * Math.PI * .75) * .23);
  }
  curl.computeVertexNormals();
  const loosePage = mesh(curl, 0xf2e7cb);
  loosePage.material.side = THREE.DoubleSide;
  loosePage.position.set(1.03, .42, .65);
  loosePage.rotation.set(-.72, -.2, -.22);
  return group;
}
