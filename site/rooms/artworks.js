// Edit this file for the Artworks room. See CONTRIBUTING.md.
export default {
  id: "artworks",
  name: "Artworks",
  entranceDescription: "Student artworks inspired by weather,\nfrom data sketches to visual experiments.",
  placement: { floor: 0, side: -1, z: -7.25, layout: "salon" },
  look: { wall:0x3b433e, panel:0xe5d9c3, trim:0xc5b28e, beam:0xffe2b4, spacing:3.08 },
  items: [
    {
      "title": "Desmos Dewpoint",
      "folder": "Artworks",
      "aspect": 2.015135135135135,
      "url": "./artworks/01%20Artworks/01%20Desmos%20Dewpoint.jpg"
    },
    {
      "title": "Unnamed 6",
      "folder": "Artworks",
      "aspect": 0.8152173913043478,
      "url": "./artworks/01%20Artworks/02%20Unnamed_6.png"
    },
    {
      "title": "BU BeyoU",
      "folder": "Artworks",
      "aspect": 0.75,
      "url": "./artworks/01%20Artworks/03%20BU_BeyoU.png"
    },
    {
      "title": "Kokomi",
      "folder": "Artworks",
      "aspect": 1.617693522906793,
      "url": "./artworks/01%20Artworks/04%20Kokomi.png"
    },
    {
      "title": "Unnamed 2",
      "folder": "Artworks",
      "aspect": 1.0,
      "url": "./artworks/01%20Artworks/05%20Unnamed_2.png"
    },
    {
      "title": "Unnamed 4",
      "folder": "Artworks",
      "aspect": 0.75,
      "url": "./artworks/01%20Artworks/06%20Unnamed_4.png"
    },
    {
      "title": "Twice As Warm",
      "folder": "Artworks",
      "aspect": 0.706984667802385,
      "url": "./artworks/01%20Artworks/07%20Twice%20As%20Warm.png"
    },
    {
      "title": "Unnamed 3",
      "folder": "Artworks",
      "aspect": 2.2222222222222223,
      "url": "./artworks/01%20Artworks/08%20Unnamed_3.png"
    },
    {
      "title": "SLPRSD 2 Hann",
      "folder": "Artworks",
      "aspect": 1.0,
      "url": "./artworks/01%20Artworks/09%20SLPRSD_2_Hann.png"
    },
    {
      "title": "Unnamed 1",
      "folder": "Artworks",
      "aspect": 1.2794117647058822,
      "url": "./artworks/01%20Artworks/10%20Unnamed_1.png"
    }
  ],
  furnish({ depth, width, floorMat, galleryBench, box, sphere, cone, markFixture, THREE, roomGroup }) {
    floorMat(4.45, 2.36, 0, -depth + 4.40, 0x475245);
    galleryBench(0, -depth + 4.20, 3.15);

    // Two folding capiz and rattan screens, inspired by old Filipino interiors.
    function foldingDivider(count, x, z, panelWidth, rotation = 0) {
      const screen = new THREE.Group();
      screen.position.set(x, 0, z);
      screen.rotation.y = rotation;
      roomGroup.add(screen);
      for (let index = 0; index < count; index++) {
        const panel = new THREE.Group();
        panel.position.x = (index - (count - 1) / 2) * panelWidth;
        panel.rotation.y = index % 2 ? -.16 : .16;
        screen.add(panel);
        const wood = 0x493327, inset = 0xe7dcc6, weave = 0xb79a70;
        box(panelWidth, 2.14, .11, 0, 1.12, 0, wood, panel);
        box(panelWidth - .17, 1.61, .035, 0, 1.13, .067, inset, panel);
        box(panelWidth - .17, 1.61, .035, 0, 1.13, -.067, inset, panel);
        for (const y of [.22, 1.99]) box(panelWidth + .04, .14, .15, 0, y, 0, 0x60442f, panel);
        for (const side of [-1, 1]) box(.105, 1.78, .16, side * (panelWidth / 2 - .052), 1.12, 0, 0x60442f, panel);
        for (const y of [.61, .84, 1.07, 1.30, 1.53, 1.76]) {
          box(panelWidth - .22, .035, .035, 0, y, .094, weave, panel);
          box(panelWidth - .22, .035, .035, 0, y, -.094, weave, panel);
        }
        for (const side of [-1, 1]) {
          const lattice = box(.035, 1.30, .03, side * .17, 1.13, .096, 0x94774f, panel);
          lattice.rotation.z = side * .34;
          const reverseLattice = box(.035, 1.30, .03, side * .17, 1.13, -.096, 0x94774f, panel);
          reverseLattice.rotation.z = side * .34;
        }
        for (const y of [.30, 1.94]) {
          for (const side of [-1, 1]) {
            const carving = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6),
              new THREE.MeshStandardMaterial({ color: 0xc3a268, roughness: .78 }));
            carving.position.set(side * .13, y, .11);
            panel.add(carving);
            carving.scale.set(1.3, .65, .42);
          }
        }
        for (const side of [-1, 1]) {
          box(.10, .08, .18, side * (panelWidth / 2), .14, 0, 0x80603c, panel);
        }
      }
      markFixture(x, z, count * panelWidth + .45, 2.15);
    }
    foldingDivider(3, -1.62, -7.0, .92, -.06);
    foldingDivider(4, 1.65, -11.9, .88, .08);

    // A compact study of basic forms in the near right corner.
    const cube = box(1.08, 1.08, 1.08, width / 2 - 1.02, .55, -3.2, 0x9b7655);
    cube.rotation.y = .18;
    const coneForm = cone(.59, 1.45, width / 2 - 1.05, 1.30, -5.02, 0xc0a06f, 8);
    coneForm.rotation.z = -.10;
    const sphereForm = sphere(.61, width / 2 - 1.55, .64, -4.32, 0x727c72);
    sphereForm.scale.set(1, .98, 1);
    markFixture(width / 2 - 1.20, -4.18, 2.15, 2.85);

    // Long conservation counter at the back with all supplies under one glass cover.
    const counterZ = -depth + 1.28;
    const counterWidth = 8.4, counterDepth = 1.34;
    box(counterWidth, .13, counterDepth, 0, .91, counterZ, 0x694a35);
    box(counterWidth - .16, .70, counterDepth - .20, 0, .45, counterZ, 0x806047);
    for (const x of [-3.52, 3.52]) {
      box(.10, .72, 1.12, x, .45, counterZ, 0x513a2c);
      for (const y of [.22, .43, .64]) box(.12, .045, .55, x, y, counterZ, 0xc4a875);
    }
    const caseBaseY = .99;
    box(counterWidth - .20, .045, counterDepth - .20, 0, caseBaseY, counterZ, 0xb89b72);

    // Paper ream and swatches at the left end.
    for (let sheet = 0; sheet < 9; sheet++) {
      box(1.02, .018, .58, -3.38, 1.045 + sheet * .019, counterZ, sheet % 2 ? 0xf2eddf : 0xe8e1d2);
    }
    for (let pencil = 0; pencil < 12; pencil++) {
      const colors = [0xd54e3f,0xe0ad32,0x548656,0x3f79a2,0x8b5b9a,0xe17435];
      const x = -2.22 + (pencil % 6) * .23;
      const z = counterZ - .30 + Math.floor(pencil / 6) * .19;
      const stick = box(.038, .26, .038, x, 1.18, z, colors[pencil % colors.length]);
      stick.rotation.z = (pencil % 3 - 1) * .13;
      cone(.025, .06, x, 1.34, z, colors[pencil % colors.length], 5);
    }
    for (let pen = 0; pen < 10; pen++) {
      const penBody = box(.032, .30, .032, -.48 + (pen % 5) * .14, 1.20, counterZ - .29 + Math.floor(pen / 5) * .18,
        [0x283951,0x65384b,0x376147,0x513f77,0x303334][pen % 5]);
      penBody.rotation.z = (pen % 2 ? -.08 : .08);
    }

    // Palette with small dabs of paint.
    const palette = sphere(.29, .60, 1.075, counterZ - .12, 0xd8c9a9);
    palette.scale.set(1.18, .075, .83);
    for (let dab = 0; dab < 7; dab++) {
      const angle = dab * Math.PI * 2 / 7;
      const paint = sphere(.068, .60 + Math.cos(angle) * .205, 1.125, counterZ - .12 + Math.sin(angle) * .13,
        [0xd94b3e,0xe3b638,0x4c8d55,0x4a77a4,0x945d9b,0xe7823b,0xeee4cf][dab]);
      paint.scale.set(1, .42, .82);
    }

    // Rows of paint tubes, brushes, and three miniature easels.
    for (let tube = 0; tube < 18; tube++) {
      const x = 1.18 + (tube % 9) * .23;
      const z = counterZ - .39 + Math.floor(tube / 9) * .22;
      const body = box(.105, .20, .075, x, 1.10, z,
        [0xd94b3e,0x3d78a4,0xe0b43c,0x5b8b52,0x8b5b9a,0xe9e3d5][tube % 6]);
      body.rotation.z = (tube % 2 ? -.15 : .15);
      box(.12, .032, .08, x, 1.22, z, 0xb8b6ae);
    }
    for (let brush = 0; brush < 9; brush++) {
      const x = 3.50 + (brush % 5) * .18;
      const z = counterZ - .34 + Math.floor(brush / 5) * .19;
      const handle = box(.025, .44, .025, x, 1.23, z, brush % 2 ? 0x9a7047 : 0x453b32);
      handle.rotation.z = (brush % 3 - 1) * .12;
      cone(.03, .11, x, 1.50, z, [0x54483e,0x80624a,0x463b32][brush % 3], 5);
    }
    for (let easel = 0; easel < 3; easel++) {
      const x = -1.35 + easel * 1.0, z = counterZ + .40;
      for (const side of [-1, 1]) {
        const leg = box(.035, .52, .035, x + side * .15, 1.28, z, 0x765337);
        leg.rotation.z = side * .20;
      }
      box(.34, .29, .045, x, 1.43, z - .015, 0x594735);
      box(.29, .24, .018, x, 1.43, z + .014, [0xe8d8ba,0xcad8d2,0xe4c5b6][easel]);
      box(.36, .045, .07, x, 1.25, z + .015, 0x765337);
    }

    // A single clear case encloses the complete supply display.
    const glassTint = 0xcce4df;
    const glassParts = [
      box(counterWidth - .10, .025, counterDepth - .10, 0, 1.72, counterZ, glassTint),
      box(counterWidth - .10, .70, .025, 0, 1.36, counterZ - counterDepth / 2 + .08, glassTint),
      box(counterWidth - .10, .70, .025, 0, 1.36, counterZ + counterDepth / 2 - .08, glassTint),
      box(.025, .70, counterDepth - .18, -counterWidth / 2 + .08, 1.36, counterZ, glassTint),
      box(.025, .70, counterDepth - .18, counterWidth / 2 - .08, 1.36, counterZ, glassTint),
    ];
    glassParts.forEach(part => {
      part.material.transparent = true;
      part.material.opacity = .19;
      part.material.depthWrite = false;
    });
    markFixture(0, counterZ, counterWidth + .22, counterDepth + .22);

    // Three sizes of blank canvases rest on the floor against the far corner wall.
    for (const [x, w, h] of [[4.86,1.00,1.72],[5.53,.62,1.24],[6.00,.22,.78]]) {
      const z = -depth + .34;
      const frame = box(w, h, .075, x, h / 2 + .025, z, 0x806043);
      frame.rotation.z = -.13;
      const canvas = box(w - .10, h - .10, .022, x, h / 2 + .025, z + .047, 0xf1eadb);
      canvas.rotation.z = -.13;
      markFixture(x, z + .15, w + .16, .38);
    }
  },
};
