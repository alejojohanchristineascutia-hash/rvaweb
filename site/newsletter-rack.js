export function createNewsletterRack({ THREE, parent, issues, x, z, queueTexture, registerTarget, onOpen }) {
  const rack = new THREE.Group();
  rack.name = "Full newsletter collection · 24 raised covers";
  rack.position.set(x, 0, z);
  parent.add(rack);
  function block(w, h, d, px, py, pz, color) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color, roughness: .8 }));
    mesh.position.set(px, py, pz);
    rack.add(mesh);
    return mesh;
  }
  for (let row = 0; row < Math.ceil(issues.length / 8); row++) {
    const shelfY = .68 + row * 1.05;
    const shelfZ = -row * .90;
    block(10.6, .10, .76, 0, shelfY, shelfZ, 0x3a6258);
    block(10.6, .10, .055, 0, shelfY + .05, shelfZ + .39, 0xc2a56b);
    for (const side of [-1, 1]) block(.14, shelfY, .72, side * 5.22, shelfY / 2, shelfZ, 0x654936);
  }
  issues.forEach((issue, index) => {
    const row = Math.floor(index / 8), column = index % 8;
    const height = .88, width = height * (issue.aspect > 1 ? issue.aspect / 2 : issue.aspect);
    const px = (column - 3.5) * 1.24;
    const py = .68 + row * 1.05 + .05 + (height + .06) / 2 * Math.cos(.12);
    const pz = -row * .90;
    const backing = block(width + .06, height + .06, .09, px, py, pz, 0x6c5138);
    backing.rotation.x = -.12;
    const cover = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ color: 0xeee0c7 }));
    cover.position.set(px, py, pz + .058);
    cover.rotation.x = -.12;
    if (issue.aspect > 1) {
      const uv = cover.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, .5 + uv.getX(i) / 2);
    }
    cover.userData.newsletterId = issue.id;
    cover.userData.interaction = { title: `Read ${issue.title}`, activate: () => onOpen(issue.id) };
    rack.add(cover);
    queueTexture(cover, new URL(`./artworks/03%20Newsletter/issues/${issue.id}/01.webp`, import.meta.url).href);
    registerTarget(cover);
  });
  return rack;
}
