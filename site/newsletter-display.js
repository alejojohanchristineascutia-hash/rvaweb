// Oversized, spiral-bound newsletter sculptures. Page files remain the originals.
export function createNewsletterDisplay({ THREE, parent, issue, x, z, index, queueTexture, registerTarget, onOpen }) {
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
  const activate = () => onOpen(issue.id);
  function interactive(object) {
    object.userData.interaction = { title: `Open & flip ${issue.title}`, activate };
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
  for (const side of [-1, 1]) {
    const leaf = new THREE.Group();
    leaf.rotation.y = side * -.10;
    book.add(leaf);
    block(pageW + .10, pageH + .12, .10, side * .59, 0, -.09, color, leaf);
    block(pageW + .02, pageH + .025, .075, side * .59, 0, -.015, 0xf0e4c6, leaf);
    const page = mesh(new THREE.PlaneGeometry(pageW, pageH), 0xf9f0dc, leaf);
    page.position.set(side * .59, 0, .035);
    page.material.side = THREE.DoubleSide;
    const pageNumber = issue.aspect > 1 ? 1 : side < 0 ? 1 : Math.min(2, issue.pageCount);
    if (issue.aspect > 1) {
      const uv = page.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (side > 0 ? .5 : 0));
    }
    const url = new URL(`./artworks/03%20Newsletter/issues/${issue.id}/${String(pageNumber).padStart(2, "0")}.webp`, import.meta.url).href;
    queueTexture(page, url);
    interactive(page);
    interactive(leaf.children[0]);
  }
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
