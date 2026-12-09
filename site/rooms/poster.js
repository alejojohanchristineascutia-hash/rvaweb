// Edit this file for the Poster room. See CONTRIBUTING.md.
export default {
  id: "poster",
  name: "Poster",
  entranceDescription: "Student posters exploring pop culture\nand performance through graphic design.",
  placement: { floor: 0, side: 1, z: 7.25, layout: "poster" },
  look: { wall:0x2b202c, panel:0x3a2630, trim:0xa24c5a, beam:0xffd5a0, spacing:3.18 },
  items: [
    {
      "title": "Silva (Eyes of the World Tour)",
      "folder": "Poster",
      "aspect": 0.6967455621301775,
      "url": "./artworks/05%20Poster/01%20Silva%20%28Eyes%20of%20the%20World%20Tour%29.png"
    },
    {
      "title": "Borbe (In My A-ra)",
      "folder": "Poster",
      "aspect": 0.7405959941377626,
      "url": "./artworks/05%20Poster/02%20Borbe%20%28In%20My%20A-ra%29.png"
    },
    {
      "title": "Dometita (Grace in Motion)",
      "folder": "Poster",
      "aspect": 0.654,
      "url": "./artworks/05%20Poster/03%20Dometita%20%28Grace%20in%20Motion%29.png"
    },
    {
      "title": "Alejo (ReWrite)",
      "folder": "Poster",
      "aspect": 0.6497313141182218,
      "url": "./artworks/05%20Poster/04%20Alejo%20%28ReWrite%29.png"
    },
    {
      "title": "Sodsod (Whisper of Whiskers)",
      "folder": "Poster",
      "aspect": 0.7535816618911175,
      "url": "./artworks/05%20Poster/09%20Sodsod%20%28Whisper%20of%20Whiskers%29.jpg"
    },
    {
      "title": "Detecio (CJ Live  Where Music Comes Alive)",
      "folder": "Poster",
      "aspect": 0.64599609375,
      "url": "./artworks/05%20Poster/10%20Detecio%20%28CJ%20Live_%20Where%20Music%20Comes%20Alive%29.png"
    },
    {
      "title": "Aguinillo (Break the Code  The CODEXR)",
      "folder": "Poster",
      "aspect": 0.6205405405405405,
      "url": "./artworks/05%20Poster/05%20Aguinillo%20%28Break%20the%20Code_%20The%20CODEXR%29.png"
    },
    {
      "title": "Ibarra (Checkmate)",
      "folder": "Poster",
      "aspect": 0.6398046398046398,
      "url": "./artworks/05%20Poster/06%20Ibarra%20%28Checkmate%29.png"
    },
    {
      "title": "Gumba (Where Dreams Take the Stage)",
      "folder": "Poster",
      "aspect": 0.7276666666666667,
      "url": "./artworks/05%20Poster/07%20Gumba%20%28Where%20Dreams%20Take%20the%20Stage%29.png"
    },
    {
      "title": "Braceno (Encore)",
      "folder": "Poster",
      "aspect": 0.7022900763358778,
      "url": "./artworks/05%20Poster/08%20Braceno%20%28Encore%29.png"
    }
  ].map(item => ({
    ...item,
    previewUrl: `./artworks/05%20Poster/previews/${item.url.split("/").at(-1).slice(0, 2)}.webp`,
  })),
  furnish({ depth, width, box, markFixture }) {
    const carpetStart = -.35;
    const partitionZ = -depth + 1.45;
    const carpetEnd = partitionZ - .24;
    const carpetLength = carpetEnd - carpetStart;
    const carpetCenter = (carpetStart + carpetEnd) / 2;

    // Room-local ceiling overlay; the shared museum ceiling remains unchanged.
    box(width - .10, .025, depth - .20, 0, 5.16, -depth / 2, 0x050507, undefined, false);

    box(2.70, .018, carpetLength, 0, .022, carpetCenter, 0xb21f31);
    for (const side of [-1, 1]) {
      box(.055, .014, carpetLength, side * 1.27, .022, carpetCenter, 0x671522);
    }

    for (const side of [-1, 1]) {
      const x = side * 2.18;
      box(.13, .92, .13, x, .46, partitionZ, 0x4b5358);
      box(.22, .08, .22, x, .94, partitionZ, 0xb89856);
      box(.34, .07, .34, x, .045, partitionZ, 0x30363a);
    }
    const ropeSegments = [
      [-1.75, .76], [-.88, .62], [0, .55], [.88, .62], [1.75, .76],
    ];
    for (let i = 0; i < ropeSegments.length; i++) {
      const [x, y] = ropeSegments[i];
      box(i === 2 ? .90 : .88, .12, .07, x, y, partitionZ, 0x8b182d);
    }
    markFixture(0, partitionZ, 3.85, .28);

    function ceilingSpot(x, z) {
      box(.20, .035, .20, x, 5.12, z, 0xffd5a0, undefined, false);
    }

    ceilingSpot(-1.75, -depth + .82);
    ceilingSpot(1.75, -depth + .82);

    function curtainPair(x, y, z, alongZ, height = 2.05, span = 3.10) {
      const offset = alongZ ? .25 : 0;
      if (alongZ) {
        for (const side of [-1, 1]) {
          box(.12, height, .28, x, y, z + side * (span / 2 + offset), 0x8b1828);
          box(.025, height - .08, .018, x - side * .045, y, z + side * (span / 2 + offset), 0x5b101b);
        }
      } else {
        for (const side of [-1, 1]) {
          box(.24, height, .12, x + side * (span / 2 + .25), y, z, 0x8b1828);
          box(.018, height - .08, .025, x + side * (span / 2 + .25), y, z + .045, 0x5b101b);
        }
      }
    }

    function wallGuard(side) {
      const x = side * (width / 2 - 2.10);
      const posts = [-2.22, -4.58, -6.94, -9.30, -11.66];
      for (const z of posts) {
        box(.11, .86, .11, x, .43, z, 0x69747a);
        box(.20, .07, .20, x, .88, z, 0xb89856);
        box(.30, .06, .30, x, .04, z, 0x30363a);
      }
      for (let i = 0; i < posts.length - 1; i++) {
        const start = posts[i];
        const end = posts[i + 1];
        const midpoint = (start + end) / 2;
        const segmentLength = Math.abs(end - start) / 2 + .16;
        box(.055, .09, segmentLength, x, .68, midpoint - .55, 0x8b182d);
        box(.055, .09, segmentLength, x, .57, midpoint + .55, 0x8b182d);
      }
      markFixture(x, -6.94, .28, 10.10);
    }

    // Hero poster 01: curtains and the existing cinema-style barrier.
    curtainPair(0, 2.44, -depth + .28, false, 3.35, 6.96);

    // Freestanding posters 02–04: curtain panels attached beside each stand.
    // Wall posters 05–10: individual curtain pairs and protective rails.
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1;
      const z = -3.78 - Math.floor(i / 2) * 3.18;
      curtainPair(side * (width / 2 - .22), 2.18, z, true, 2.05, 2.95);
      ceilingSpot(side * (width / 2 - 1.34), z + .42);
    }
    wallGuard(-1);
    wallGuard(1);

    for (let z = carpetStart + 1.35; z < carpetEnd; z += 2.25) {
      for (const x of [-1.72, 1.72]) {
        box(.12, .025, .12, x, .13, z, 0xffc06a, undefined, false);
      }
    }
  },
};
