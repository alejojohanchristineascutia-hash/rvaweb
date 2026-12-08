// Edit this file for the Scenery room. See CONTRIBUTING.md.
export default {
  id: "tropmet-post",
  name: "Scenery",
  entranceDescription: "Student views of landscapes and\nfamiliar places under changing skies.",
  placement: { floor: 1, side: -1, z: 7.25, layout: "spotlight" },
  freestandingCount: 4,
  look: { wall:0x7f9a82, panel:0x3d5a45, trim:0xe4d8a8, beam:0xfff0c8, floor:"marble", spacing:3.14 },
  items: [
    {
      "title": "Aguinillo (The White House)",
      "folder": "TropMet Post",
      "aspect": 1.4928,
      "url": "./artworks/07%20TropMet%20Post/Aguinillo%20(The%20White%20House).jpg"
    },
    {
      "title": "Alamo (a thousand little meetups)",
      "folder": "TropMet Post",
      "aspect": 1.1936,
      "url": "./artworks/07%20TropMet%20Post/Alamo%20(a%20thousand%20little%20meetups).png"
    },
    {
      "title": "Alejo (Sa'n ka punta, ne_)",
      "folder": "TropMet Post",
      "aspect": 1.4252,
      "url": "./artworks/07%20TropMet%20Post/Alejo%20(Sa'n%20ka%20punta%2C%20ne_).jpg"
    },
    {
      "title": "Borbe (A Walk, a Wade, a Wild)",
      "folder": "TropMet Post",
      "aspect": 0.7775,
      "url": "./artworks/07%20TropMet%20Post/Borbe%20(A%20Walk%2C%20a%20Wade%2C%20a%20Wild).jpeg"
    },
    {
      "title": "Braceno (Home)",
      "folder": "TropMet Post",
      "aspect": 0.6554,
      "url": "./artworks/07%20TropMet%20Post/Braceno%20(Home).jpg"
    },
    {
      "title": "Cantoria (PARKED THROUGH TIME)",
      "folder": "TropMet Post",
      "aspect": 1.5518,
      "url": "./artworks/07%20TropMet%20Post/Cantoria%20(PARKED%20THROUGH%20TIME).jpg"
    },
    {
      "title": "Detecio (A Campus Painted in Memories)",
      "folder": "TropMet Post",
      "aspect": 1.4744,
      "url": "./artworks/07%20TropMet%20Post/Detecio%20(A%20Campus%20Painted%20in%20Memories).jpg"
    },
    {
      "title": "Gumba (Where Every Journey Begins)",
      "folder": "TropMet Post",
      "aspect": 0.7472,
      "url": "./artworks/07%20TropMet%20Post/Gumba%20(Where%20Every%20Journey%20Begins).jpg"
    },
    {
      "title": "Mariscotes (A view beyond the books)",
      "folder": "TropMet Post",
      "aspect": 0.6353,
      "url": "./artworks/07%20TropMet%20Post/Mariscotes%20(A%20view%20beyond%20the%20books).jpg"
    },
    {
      "title": "Silva (Waiting, Watching, Wondering)",
      "folder": "TropMet Post",
      "aspect": 1.3332,
      "url": "./artworks/07%20TropMet%20Post/Silva%20(Waiting%2C%20Watching%2C%20Wondering%20).jpg"
    },
  ],
  furnish({ room, depth, walnut, look, hero, box, cylinder, sphere, torus, label, markFixture, galleryBench, displayTable, horizontalExhibit, posterBoard, floorMat }) {
    if (!hero) return;
    const d = -depth;
    const z = d + .44;

    // Short flowering planters sit beyond the side-wall picture runs. The
    // wall frames span z=-3.7 through roughly z=d+3.7, so keep these in the
    // clear entrance and back gaps instead of in front of a frame.
    const floweringPlanter = (x, pz, colorOffset = 0) => {
      box(.42, .30, .42, x, .15, pz, 0x6b4a2f);
      box(.62, .42, .62, x, .51, pz, 0x3f6b3a);
      const flowers = [0xe86a8a, 0xf5c542, 0xf08a4b, 0xffffff, 0xb07ad8];
      const spots = [[-.19, -.15], [.02, -.21], [.20, -.10], [-.10, .12], [.13, .16]];
      spots.forEach(([dx, dz], index) => {
        box(.12, .12, .12, x + dx, .79, pz + dz,
          flowers[(index + colorOffset) % flowers.length]);
      });
      markFixture(x, pz, .72, .72);
    };

    // Back ledge (keep)
    box(5.91,.28,.64,0,.146,z,walnut);
    box(5.86,.041,.64,0,.297,z,look.trim);
    markFixture(0,z,5.91,.64);

    // Fairy lights along the ledge
    for (let x = -2.7; x <= 2.71; x += .45) {
      box(.12,.12,.12,x,.38,z+.1,0xfff0c8);
    }

    // Runner rug: a clear green path from the door to the Aguinillo frame
    const endZ = -1.2; // extend the runner toward the entrance, leaving the threshold clear
    const startZ = d + 1.6;
    const len = endZ - startZ;
    if (len > 1) {
      const runnerZ = startZ + len / 2;
      floorMat(1.55, len, 0, runnerZ, 0x687d69, null);
      for (const side of [-1, 1]) {
        box(.045, .01, len, side * .745, .022, runnerZ, look.trim);
      }
    }

    // A small armillary weather globe welcomes visitors beside the entrance.
    // It sits outside the runner and leaves the center walking lane open.
    const globeX = 5.0;
    const globeZ = -3.2;
    cylinder(.74,.82,.22,walnut).position.set(globeX,.11,globeZ);
    cylinder(.77,.77,.07,look.trim).position.set(globeX,.255,globeZ);
    cylinder(.43,.52,1.12,0x34443f).position.set(globeX,.85,globeZ);
    cylinder(.57,.57,.09,look.trim).position.set(globeX,1.455,globeZ);
    const globeY = 2.25;
    sphere(.64,0x28647a).position.set(globeX,globeY,globeZ);
    for (const [radius, tilt, turn, color] of [
      [.88,.93,.12,look.trim], [.83,-.52,.78,0x72b8c5], [.78,1.34,-.58,0xc7d8c7],
    ]) {
      const ring = torus(radius,.026,color);
      ring.position.set(globeX,globeY,globeZ);
      ring.rotation.set(tilt,turn,.16);
    }
    sphere(.105,0xffc857).position.set(globeX+.39,globeY+.27,globeZ+.36);
    markFixture(globeX,globeZ,2.0,2.0);

    // Two benches off to the sides, facing the middle lane
    const sz = d + 3.4;
    galleryBench(-2.1, sz, 1.6);
    galleryBench(2.1, sz, 1.6);

    // A compact observation desk and anemometer display add hands-on
    // meteorology structures while leaving the center walking lane open.
    const stationZ = d + 5.4;
    displayTable(4.0, stationZ, 1.9, 1.25, .9, "cabinet");
    horizontalExhibit(hero, 4.0, stationZ, 1.055, 1.55, 1.05, .24);

    // Move four of the wall pieces onto individual gallery stands to open up
    // the side walls without changing or duplicating their artwork.
    const standRows = [d + 13.2, d + 9.1];
    room.items.slice(1, 1 + room.freestandingCount).forEach((item, index) => {
      const side = index % 2 ? 1 : -1;
      const row = Math.floor(index / 2);
      posterBoard(item, side * 2.05, standRows[row], 1.25);
    });

    // A recognizable three-cup anemometer on a low display plinth.
    const sensorX = -4.0;
    box(.72,.18,.72,sensorX,.09,stationZ,0x5a4734);
    box(.48,.06,.48,sensorX,.21,stationZ,0xe4d8a8);
    box(.07,1.42,.07,sensorX,.94,stationZ,0x3d5960);
    cylinder(.07,.09,.12,0xb79558).position.set(sensorX,1.71,stationZ);
    for (const angle of [0, 2*Math.PI/3, 4*Math.PI/3]) {
      const dx = Math.cos(angle);
      const dz = Math.sin(angle);
      const arm = box(.42,.045,.045,sensorX+dx*.21,1.77,stationZ+dz*.21,0x75b8c4);
      arm.rotation.y = -angle;
      cylinder(.11,.055,.10,0xffc857).position.set(sensorX+dx*.43,1.81,stationZ+dz*.43);
    }
    markFixture(sensorX,stationZ,.8,.8);

    // Flower beds at the back, kept out of the middle
    const blooms = [0xe86a8a, 0xf5c542, 0xf08a4b, 0xffffff, 0xb07ad8];
    for (const bx of [-1.9, 1.9]) {
      const bz = d + 1.15;
      box(1.2, .22, .5, bx, .11, bz, 0x4a3524);
      markFixture(bx, bz, 1.2, .5);
      box(1.1, .04, .4, bx, .24, bz, 0x3f6b3a);
      for (let i = 0; i < 5; i++) {
        const h = .16 + .08 * (i % 3);
        box(.14, h, .14, bx - .45 + i * .225, .26 + h / 2, bz, blooms[(i + (bx > 0 ? 2 : 0)) % blooms.length]);
      }
    }

    // These positions stay clear of the wall art and the central hero frame.
    const plantRows = [-1.85, d + .45];
    plantRows.forEach((plantZ, row) => {
      floweringPlanter(-4.75, plantZ, row);
      floweringPlanter(4.75, plantZ, row + 2);
    });

    // Side-wall artwork alternates left/right. Work out each wall frame's z
    // center, then put a flowering planter halfway between neighbors on that
    // same wall. Enlarged frames span 3.55 units along z, leaving room for
    // these compact 0.62-unit planters at the midpoint.
    const wallItemCount = Math.max(0, room.items.length - 1 - room.freestandingCount);
    const wallFrames = new Map([[-1, []], [1, []]]);
    for (let index = 0; index < wallItemCount; index++) {
      const side = index % 2 ? 1 : -1;
      const zCenter = wallItemCount > 1
        ? -3.7 - (index / (wallItemCount - 1)) * (depth - 7.4)
        : -3.7;
      wallFrames.get(side).push(zCenter);
    }
    for (const side of [-1, 1]) {
      const centers = wallFrames.get(side);
      for (let index = 0; index < centers.length - 1; index++) {
        const gapZ = (centers[index] + centers[index + 1]) / 2;
        floweringPlanter(side * 4.75, gapZ, index + (side > 0 ? 2 : 0));
      }
    }

  },
};
