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
      "url": "./artworks/01%20Artworks/01%20Desmos%20Dewpoint.jpg",
      "description": "A different take on art using math equations such as linear, parabolic, and the equations of the conic sections to create a pin design inspired by BS Meteorology's mascot Dewpoint D. Posa.",
      "artist": "Jethro Pandes"
    },
    {
      "title": "Echoes of the Sky",
      "folder": "Artworks",
      "aspect": 1.7777777777777777,
      "url": "./artworks/01%20Artworks/02%20Echoes%20of%20the%20Sky.jpg",
      "wall": "right",
      "description": "Inspired by the game sky: children of the sky. The poster I made tries to envoke the feeling of calm and peace and that nothing in life necessarily needs to be rushed. It also reflects the the current state of me while making it - is to be level headed.",
      "artist": "Matt Braceno"
    },
    {
      "title": "Manong Robert",
      "folder": "Artworks",
      "aspect": 0.7411458333333333,
      "url": "./artworks/01%20Artworks/03%20Manong%20Robert.jpeg",
      "wall": "left",
      "description": "A portrait of the famous Robert Downey Jr. in his notable Iron Man/Tony Stark role in Marvel Projects.",
      "artist": "Grace Dometita"
    },
    {
      "title": "Saranggola",
      "folder": "Artworks",
      "aspect": 1.0,
      "url": "./artworks/01%20Artworks/04%20Sarrangola.jpg",
      "wall": "right",
      "description": "Inspired by the poem Saranggola of John Marvin Marfil. This artwork of mine, made for Scientia, portrays a child's simple joy of flying a kite beneath the night sky. It reflects the quiet beauty of hope and patience, reminding us that some things are worth waiting for.",
      "artist": "Johan Christine Alejo"
    },
    {
      "title": "I'll Stay Here Awhile",
      "folder": "Artworks",
      "aspect": 1.3333333333333333,
      "url": "./artworks/01%20Artworks/05%20I'll%20stay%20here%20awhile.jpg",
      "wall": "left",
      "description": "Sometimes it's good to take a step back and choose peace, not for anyone else, but for yourself. It's okay to be alone, it's okay to choose yourself every once in awhile.",
      "artist": "Ma. Valerie Borlasa"
    },
    {
      "title": "Novel Culicidae (N. Cul-22)",
      "folder": "Artworks",
      "aspect": 1.35331905781585,
      "url": "./artworks/01%20Artworks/06%20Novel%20Culicidae%20(N.%20Cul-22).png",
      "wall": "right",
      "description": "From the name itself, Novel Culicidae is a new imaginary GMO from a specie of Mosquitoes (Culicidae) called Aedes egyptis--one of the common mosquitoes in the Philippines during rainy days that brings many different diseases. Although it has the same features as a normal mosquito (eg. 7 days lifespan), it also has other features that is best to prevent diseases brought by Aedes egyptis'. This project was made during our physical and life science way back SHS.",
      "artist": "Johan Christine Alejo"
    },
    {
      "title": "Ravenclaw Legacy",
      "folder": "Artworks",
      "aspect": 1.0,
      "url": "./artworks/01%20Artworks/07%20Ravenclaw%20Legacy.jpg",
      "wall": "left",
      "description": "As the name suggest, it is from the famous series harry potter, specifically, Hogwarts Legacy. It is a rendition of a character in the series that reminds of strong sense companionship, intellect, and great importance to the story. Also a bandwagon of the character \"Malfoid\".",
      "artist": "Matt Braceno"
    },
    {
      "title": "Twice As Warm",
      "folder": "Artworks",
      "aspect": 0.706984667802385,
      "url": "./artworks/01%20Artworks/08%20Twice%20As%20Warm.jpg",
      "wall": "right",
      "description": "Sometimes the loss of a beloved pet can lead to grief, but through that is also the joy of knowing that somewhere out there, they're living their best life in peace. The thought of it giving warmth to oneself, twice as warm as when they were there.\n\nThe love of a pet transcends even through death, and grief is just love with nowhere else to go.",
      "artist": "Hann Mikhaela Sodsod"
    },
    {
      "title": "BU BeyoU",
      "folder": "Artworks",
      "aspect": 0.75,
      "url": "./artworks/01%20Artworks/09%20BU_BeyoU.jpg",
      "wall": "left",
      "description": "The Bicol University female uniform: pencil skirt edition (featuring BS Meteorology's own mascot: Dewpoint D. Posa) following an online trend of the artist drawing a self-portrait of themselves in their school uniform.",
      "artist": "Hann Mikhaela Sodsod"
    },
  ],
  furnish({ room, depth, width, floorMat, galleryBench, box, sphere, cone, markFixture, THREE, roomGroup, document }) {
    const rugWidth = 8.7, rugDepth = 10.1, rugZ = -depth / 2;
    floorMat(rugWidth, rugDepth, 0, rugZ, 0xe1d3b8);
    const rugStripe = (w, d, x, z, color, y = .027) => box(w, .014, d, x, y, z, color);
    const rugOuter = 0x78524a, rugGold = 0xb28b54;
    rugStripe(rugWidth - .20, .09, 0, rugZ - rugDepth / 2 + .15, rugOuter);
    rugStripe(rugWidth - .20, .09, 0, rugZ + rugDepth / 2 - .15, rugOuter);
    rugStripe(.09, rugDepth - .20, -rugWidth / 2 + .15, rugZ, rugOuter);
    rugStripe(.09, rugDepth - .20, rugWidth / 2 - .15, rugZ, rugOuter);
    rugStripe(rugWidth - .46, .035, 0, rugZ - rugDepth / 2 + .31, rugGold, .032);
    rugStripe(rugWidth - .46, .035, 0, rugZ + rugDepth / 2 - .31, rugGold, .032);
    rugStripe(.035, rugDepth - .46, -rugWidth / 2 + .31, rugZ, rugGold, .032);
    rugStripe(.035, rugDepth - .46, rugWidth / 2 - .31, rugZ, rugGold, .032);
    galleryBench(0, -depth + 4.20, 3.15);

    function textMaterial(text, plaque = false, aspect = plaque ? 2.8 : 1.25) {
      const canvas = document.createElement("canvas");
      canvas.width = 768;
      canvas.height = Math.max(96, Math.round(canvas.width / aspect));
      const pen = canvas.getContext("2d");
      if (plaque) {
        pen.fillStyle = "#493327";
        pen.fillRect(0, 0, canvas.width, canvas.height);
        pen.strokeStyle = "#b28b54";
        pen.lineWidth = 8;
        pen.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);
      }
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillStyle = plaque ? "#f1dfbd" : "#3f3027";
      const maxWidth = canvas.width - 48;
      const words = text.split(/\s+/);
      let fontSize = plaque ? 38 : 48;
      let lines = [];
      do {
        pen.font = `bold ${fontSize}px Georgia`;
        lines = [];
        let line = "";
        for (const word of words) {
          const candidate = line ? `${line} ${word}` : word;
          if (line && pen.measureText(candidate).width > maxWidth) {
            lines.push(line);
            line = word;
          } else line = candidate;
        }
        if (line) lines.push(line);
        fontSize -= 2;
      } while (lines.length * fontSize * 1.18 > canvas.height - 32 && fontSize > 18);
      pen.font = `bold ${fontSize}px Georgia`;
      const lineHeight = fontSize * 1.18;
      const firstY = (canvas.height - lines.length * lineHeight) / 2 + lineHeight / 2;
      lines.forEach((line, index) => pen.fillText(line, canvas.width / 2, firstY + index * lineHeight));
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshBasicMaterial({ map: texture, transparent: !plaque,
        side: THREE.DoubleSide, toneMapped: false });
    }
    const plaqueMaterials = new Map();
    const materialForTitle = (title) => {
      if (!plaqueMaterials.has(title)) plaqueMaterials.set(title, textMaterial(title, true, 2.8));
      return plaqueMaterials.get(title);
    };
    const textMaterials = new Map();
    const materialForText = (text, aspect) => {
      const key = `${text}|${aspect.toFixed(3)}`;
      if (!textMaterials.has(key)) textMaterials.set(key, textMaterial(text, false, aspect));
      return textMaterials.get(key);
    };
    function addPanelText(panel, face, item, panelWidth) {
      const addText = (text, y, height, material) => {
        const label = new THREE.Mesh(new THREE.PlaneGeometry(panelWidth - .28, height), material);
        label.position.set(0, y, face * .09);
        if (face < 0) label.rotation.y = Math.PI;
        panel.add(label);
      };
      const description = item.description || "Description of artwork";
      const artist = item.artist || "Artist name";
      addText(item.title, 2.02, .30, materialForTitle(item.title));
      addText(description, 1.31, .66, materialForText(description, (panelWidth - .28) / .66));
      addText(artist, .65, .28, materialForTitle(artist));
    }

    // Solid folding panels carry a description above a title plaque on both sides.
    function foldingDivider(count, x, z, panelWidth, rotation = 0, faceItems = [[], []]) {
      const screen = new THREE.Group();
      screen.position.set(x, 0, z);
      screen.rotation.y = rotation;
      roomGroup.add(screen);
      for (let index = 0; index < count; index++) {
        const panel = new THREE.Group();
        panel.position.x = (index - (count - 1) / 2) * panelWidth;
        panel.rotation.y = index % 2 ? -.16 : .16;
        screen.add(panel);
        const wood = 0x493327, darkWood = 0x38271e, panelColor = 0xb79a70;
        const inset = new THREE.Shape();
        inset.moveTo(-panelWidth / 2 + .09, .30);
        inset.quadraticCurveTo(0, .42, panelWidth / 2 - .09, .30);
        inset.lineTo(panelWidth / 2 - .09, 2.18);
        inset.quadraticCurveTo(0, 2.48, -panelWidth / 2 + .09, 2.18);
        inset.closePath();
        const solidPanel = new THREE.Mesh(new THREE.ShapeGeometry(inset),
          new THREE.MeshStandardMaterial({ color: panelColor, roughness: .88, side: THREE.DoubleSide }));
        panel.add(solidPanel);
        for (const side of [-1, 1]) {
          box(.105, 2.33, .15, side * (panelWidth / 2 - .052), 1.24, 0, wood, panel);
          box(.10, .18, .22, side * (panelWidth / 2 - .052), .095, 0, darkWood, panel);
        }
        // Segmented rails form a gentle crown and a shallow scalloped foot.
        const railSegments = 5, segmentWidth = (panelWidth + .04) / railSegments;
        for (let segment = 0; segment < railSegments; segment++) {
          const t = (segment + .5) / railSegments * 2 - 1;
          const railX = (segment + .5) * segmentWidth - (panelWidth + .04) / 2;
          const arch = 1 - t * t;
          box(segmentWidth + .025, .13, .18, railX, 2.34 + arch * .18, 0, wood, panel);
        }
        const footSegments = 3, footWidth = (panelWidth + .04) / footSegments;
        for (let segment = 0; segment < footSegments; segment++) {
          const t = (segment + .5) / footSegments * 2 - 1;
          const railX = (segment + .5) * footWidth - (panelWidth + .04) / 2;
          box(footWidth + .025, .11, .17, railX, .22 + (1 - t * t) * .10, 0, wood, panel);
        }
        for (const side of [-1, 1]) {
          const foot = box(.22, .10, .34, side * (panelWidth / 2 - .052), .055, 0, darkWood, panel);
          foot.rotation.y = side * .12;
        }
        const frontItem = faceItems[0]?.[index];
        const backItem = faceItems[1]?.[index];
        if (frontItem) addPanelText(panel, 1, frontItem, panelWidth);
        if (backItem) addPanelText(panel, -1, backItem, panelWidth);
      }
      markFixture(x, z, count * panelWidth + .45, 1.25);
    }
    const firstScreenItems = [
      [room.items[1], room.items[2], room.items[3]],
      [room.items[6], null, room.items[4]],
    ];
    const secondScreenItems = [
      [room.items[0], null, room.items[5]],
      [room.items[8], null, room.items[7]],
    ];
    foldingDivider(3, -1.62, -7.0, 1.12, -.06, firstScreenItems);
    foldingDivider(4, 1.65, -11.9, .98, .08, secondScreenItems);

    // Keep the geometric study at the front-right edge, clear of the wall art.
    const cube = box(1.08, 1.08, 1.08, width / 2 - 1.12, .55, -.82, 0x9b7655);
    cube.rotation.y = .18;
    const coneForm = cone(.59, 1.45, width / 2 - .93, 1.30, -1.72, 0xc0a06f, 8);
    coneForm.rotation.z = -.10;
    const sphereForm = sphere(.61, width / 2 - 1.62, .64, -1.58, 0x727c72);
    sphereForm.scale.set(1, .98, 1);
    markFixture(width / 2 - 1.18, -1.55, 2.2, 2.3);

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
