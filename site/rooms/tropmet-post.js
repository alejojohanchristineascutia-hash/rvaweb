// Edit this file for the Scenery room. See CONTRIBUTING.md.
export default {
  id: "tropmet-post",
  name: "Scenery",
  placement: { floor: 1, side: -1, z: 7.25, layout: "spotlight" },
  look: { wall:0x7f9a82, panel:0x3d5a45, trim:0xe4d8a8, beam:0xfff0c8, spacing:3.14 },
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
  furnish({ depth, walnut, look, hero, box, markFixture, galleryBench, floorMat }) {
    if (!hero) return;
    const d = -depth;
    const z = d + .44;

    // Reusable pieces
    const planter = (x, pz) => {
      box(.55, .5, .55, x, .25, pz, 0x6b4a2f);
      box(.8, .7, .8, x, .85, pz, 0x3f6b3a);
      markFixture(x, pz, .8, .8);
    };
    const tree = (x, tz) => {
      box(.18, 1.1, .18, x, .55, tz, 0x6b4a2f);
      box(.9, .7, .9, x, 1.45, tz, 0x3f6b3a);
      box(.65, .6, .65, x, 2.0, tz, 0x4f8a47);
      box(.4, .4, .4, x, 2.4, tz, 0x5fa056);
      markFixture(x, tz, .5, .5);
    };
    const floorLamp = (x, lz) => {
      box(.06, 1.5, .06, x, .75, lz, 0x3a2e1f);
      box(.32, .28, .32, x, 1.6, lz, 0xfff0c8);
      markFixture(x, lz, .35, .35);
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
    const endZ = -3.2; // keep the doorway clear
    const startZ = d + 1.6;
    const len = endZ - startZ;
    if (len > 1) {
      floorMat(1.8, len, 0, startZ + len / 2, 0x3f6b3a);
    }

    // Two benches off to the sides, facing the middle lane
    const sz = d + 3.4;
    galleryBench(-2.1, sz, 1.6);
    galleryBench(2.1, sz, 1.6);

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

    // Small pond on the right side, off the lane
    if (depth > 6.5) {
      const pz = d + 5.4;
      box(1.4, .05, 1.0, 2.1, .025, pz, 0x8a8a78);
      box(1.2, .06, .8, 2.1, .03, pz, 0x4f9fbf);
    }

    // A few pieces along both walls, spaced out
    let n = 0;
    for (let zz = d + 7.2; zz < endZ - 1; zz += 4) {
      const kind = n % 3;
      for (const side of [-1, 1]) {
        if (kind === 0) planter(side * 1.9, zz);
        if (kind === 1) floorLamp(side * 1.7, zz);
        if (kind === 2) tree(side * 1.95, zz);
      }
      n++;
    }
  },
};