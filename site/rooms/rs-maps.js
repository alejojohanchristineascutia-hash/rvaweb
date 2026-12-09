// Edit this file for the RS Maps room. See CONTRIBUTING.md.
export default {
  id: "rs-maps",
  name: "RS Maps",
  entranceDescription: "Explore research posters on the walls\nand remote sensing maps on the screens.",
  placement: { floor: 1, side: 1, z: -7.25, layout: "maps" },
  look: { wall:0x3b291f, panel:0x5b4030, trim:0x9a7654, beam:0xd4b184, spacing:3.13 },
  items: [
    {
      "title": "BOHOL Tourism Digital Elevation Model",
      "folder": "RS Maps",
      "aspect": 1.7777777777777777,
      "url": "./artworks/06%20RS%20Maps/01%20BOHOL_Tourism_DEM.png",
      "pdfUrl": "./artworks/06%20RS%20Maps/01%20BOHOL_Tourism_DEM.pdf",
    },
    {
      "title": "Ocean Meets Skies (Manila Bay)",
      "folder": "RS Maps",
      "aspect": 1.7777777777777777,
      "url": "./artworks/06%20RS%20Maps/02%20Ocean%20Meets%20Skies%20%28Manila%20Bay%29.png"
    },
    {
      "title": "Shifting Grounds Mapping the Fragility of the Land in Itogon, Benguet",
      "folder": "RS Maps",
      "aspect": 0.7500444444444444,
      "url": "./artworks/06%20RS%20Maps/03%20Shifting%20Grounds%20Mapping%20the%20Fragility%20of%20the%20Land%20in%20Itogon%2C%20Benguet.png",
      tabletop: 1,
    },
    {
      "title": "Watershed Changes and Flood Vulnerability in Negros Occidental",
      "folder": "RS Maps",
      "aspect": 1.3333333333333333,
      "url": "./artworks/06%20RS%20Maps/04%20Remote%20Sensing-Based%20Analysis%20of%20Watershed%20Changes%20and%20Flood%20Vulnerability%20in%20Negros%20Occidental%20from%202021-2024.png"
    },
    {
      "title": "Carmen's Cones and Contours",
      "folder": "RS Maps",
      "aspect": 0.70704,
      "url": "./artworks/06%20RS%20Maps/05%20Carmen_s%20Cones%20and%20Contours.png",
      tabletop: 2,
    },
    {
      "title": "Highs of the Heartland: Mapping Elevation Across Masbate",
      "folder": "RS Maps",
      "aspect": 1.4141976536090675,
      "url": "./artworks/06%20RS%20Maps/06%20Highs%20of%20the%20Heartland_%20Mapping%20Elevation%20Across%20Masbate.png"
    },
    {
      "title": "A Matter of Degrees Tracing Land Surface Temperature Changes in Sorsogon (2022–2025)",
      "folder": "RS Maps",
      "aspect": 2.9931034482758623,
      "url": "./artworks/06%20RS%20Maps/07%20A%20Matter%20of%20Degrees%20Tracing%20Land%20Surface%20Temperature%20Changes%20in%20Sorsogon%20%282022%E2%80%932025%29.png",
      tabletop: 3,
    },
    {
      title: "Properties, Geochemical Composition, and Fertility of Highly Weathered Soils in Central Philippines",
      folder: "RS Maps",
      aspect: 3179 / 4494,
      url: "./artworks/06%20RS%20Maps/08%20Weathered%20Soils%20in%20Central%20Philippines.jpg",
      display: "research-poster",
    },
    {
      title: "Trends of Rainfall Pattern in the Island Province of Catanduanes, Philippines",
      folder: "RS Maps",
      aspect: 440 / 624,
      url: "./artworks/06%20RS%20Maps/09%20Catanduanes%20Rainfall%20Patterns.png",
      display: "research-poster",
    },
    {
      title: "Water Turbidity Assessment in Manila Bay",
      folder: "RS Maps",
      aspect: 3179 / 4494,
      url: "./artworks/06%20RS%20Maps/10%20Manila%20Bay%20Water%20Turbidity.jpg",
      display: "research-poster",
    },
    {
      title: "Elevation Map of Albay, Philippines",
      folder: "RS Maps",
      aspect: 2000 / 1415,
      url: "./artworks/06%20RS%20Maps/11%20Albay%20Elevation%20Map.jpg",
      display: "tabletop-only",
      tabletop: 0,
    },
  ].map((item, index) => ({
    display: "screen", ...item,
    previewUrl: `./artworks/06%20RS%20Maps/previews/${String(index + 1).padStart(2, "0")}.webp`,
  })),
  furnish({ room, depth, walnut, displayTable, box, horizontalExhibit, cylinder, sphere, cone, furnitureText, furnitureShape, readingLight, markFixture }) {
    const maps = new Map(room.items.filter(item => Number.isInteger(item.tabletop)).map(item => [item.tabletop, item]));
    const tableSpots = [[-1.35, -4.35], [1.35, -4.35], [-1.35, -8.45], [1.35, -8.45]];
    tableSpots.forEach(([x, z], index) => {
      displayTable(x, z, 1.90, 1.24, .86, "cabinet");
      box(1.42, .18, .10, x, .968, z - .493, walnut);
      const map = maps.get(index);
      if (map) {
        horizontalExhibit(map, x, z, 1.055, 1.48, .84, .26);
      } else {
        const rack = box(1.64, .076, .97, x, 1.02, z, walnut);
        rack.rotation.x = .26;
      }
    });

    // Five-level architecture and remote-sensing reference shelf in the back corner.
    const shelfX = 4.59;
    const shelfZ = -depth + .50;
    const shelfFront = shelfZ + .41;
    const shelfLevels = [.12, .66, 1.20, 1.74, 2.28, 2.82];
    for (const y of shelfLevels) {
      box(2.90, .06, .82, shelfX, y, shelfZ, walnut);
    }
    box(2.90, 2.76, .045, shelfX, 1.47, shelfZ - .39, 0x69503b);
    for (const x of [shelfX - 1.42, shelfX + 1.42]) {
      for (const z of [shelfZ - .34, shelfZ + .34]) {
        box(.07, 2.76, .07, x, 1.47, z, 0x59412f);
      }
    }
    markFixture(shelfX, shelfZ, 2.90, .82);

    // Bottom: large rolls of drawing paper with visible cardboard cores.
    for (const [index, x] of [3.75, 4.70, 5.60].entries()) {
      const rollY = .34 + (index === 1 ? .025 : 0);
      const roll = cylinder(.135, .135, .78, 0xe7dcc5);
      roll.position.set(x, rollY, shelfZ + .02);
      roll.rotation.z = Math.PI / 2;
      for (const side of [-1, 1]) {
        const core = cylinder(.038, .038, .025, 0x8e7253);
        core.position.set(x + side * .395, rollY, shelfZ + .02);
        core.rotation.z = Math.PI / 2;
      }
    }

    // Second from bottom: five readable references, a globe, and stacked cases.
    const bookTitles = [
      "Introduction to the Physics and Techniques of Remote Sensing",
      "Fundamentals of Remote Sensing",
      "Introductory Digital Image Processing: A Remote Sensing Perspective",
      "Image Processing and GIS for Remote Sensing: Techniques and Applications",
      "Remote Sensing of the Environment: An Earth Resource Perspective",
    ];
    const bookColors = [0x31535a, 0x786345, 0x53634b, 0x674b59, 0x8a5e43];
    bookTitles.forEach((title, index) => {
      const x = shelfX - 1.38 + index * .30;
      box(.285, .43, .15, x, .925, shelfFront - .10, bookColors[index]);
      const spineTitle = furnitureText(title, .45, .27, x, .925, shelfFront - .018, 0, 29);
      spineTitle.rotation.z = Math.PI / 2;
    });
    cylinder(.075, .09, .08, 0x97784d).position.set(4.78, .76, shelfFront - .23);
    const globe = sphere(.18, 4.78, .99, shelfFront - .23, 0x527c91);
    globe.scale.set(1, 1, .90);
    const continentA = sphere(.075, 4.72, 1.045, shelfFront - .075, 0x83936a);
    continentA.scale.set(.75, 1.1, .34);
    const continentB = sphere(.052, 4.84, .94, shelfFront - .095, 0x89956d);
    continentB.scale.set(1.1, .75, .30);
    for (const [index, size] of [
      [0, .72], [1, .57], [2, .43],
    ]) {
      const x = 5.52;
      const y = .755 + index * .115;
      box(size, .105, .31, x, y, shelfFront - .23, [0x745141, 0x586374, 0x826743][index]);
      box(size * .34, .025, .035, x, y + .067, shelfFront - .055, 0xb89856);
      box(.16, .025, .035, x, y + .067, shelfFront - .055, walnut);
    }

    // Middle: drafting rulers, pen cups, colored pencils, and a horizontal paper ream.
    for (const [index, zOffset] of [-.23, -.08, .07].entries()) {
      const ruler = box(1.05 - index * .12, .025, .045, 3.70, 1.255 + index * .035, shelfFront + zOffset, [0xb99a61, 0x987b4b, 0xc4a96e][index]);
      ruler.rotation.y = index === 1 ? -.035 : 0;
      for (let mark = 0; mark < 7; mark++) {
        box(.012, .008, .025, 3.26 + mark * .13, 1.272 + index * .035, shelfFront + zOffset, walnut);
      }
    }
    for (const [index, x] of [4.55, 4.92].entries()) {
      cylinder(.105, .12, .24, index ? 0x7a5940 : 0x766449).position.set(x, 1.36, shelfFront - .22);
      for (let pen = 0; pen < 4; pen++) {
        const pencil = cylinder(.009, .014, .29 + (pen % 2) * .04, [0x497286, 0xb65e48, 0x688054, 0x463e3a][pen]);
        pencil.position.set(x - .06 + pen * .04, 1.54, shelfFront - .22 + (pen % 2) * .025);
        pencil.rotation.z = (pen - 1.5) * .10;
      }
    }
    box(.47, .14, .32, 5.30, 1.31, shelfFront - .23, 0x987a4e);
    for (let pencil = 0; pencil < 6; pencil++) {
      const pencilColor = [0xd25242, 0xe4b83f, 0x588c68, 0x47789b, 0x8b5c9d, 0xe47b3c][pencil];
      const coloredPencil = cylinder(.012, .018, .27, pencilColor);
      const pencilX = 5.12 + pencil * .065;
      const pencilZ = shelfFront - .23 + (pencil % 2) * .05;
      coloredPencil.position.set(pencilX, 1.51, pencilZ);
      coloredPencil.rotation.z = (pencil - 2.5) * .045;
      cone(.015, .035, pencilX, 1.66, pencilZ, pencilColor, 5);
    }
    for (let sheet = 0; sheet < 5; sheet++) {
      box(.53, .018, .40, 5.75, 1.245 + sheet * .022, shelfFront - .22, sheet % 2 ? 0xe2dfd1 : 0xf0eadb);
    }

    function dioramaBase(x, y, color = 0x5c4938) {
      box(.84, .045, .56, x, y, shelfZ + .22, color);
      box(.78, .018, .50, x, y + .032, shelfZ + .22, 0x6b8160);
    }

    // Second from top: Banaue terraces, Mayon, and a Palawan-inspired coast.
    dioramaBase(3.60, 1.80);
    for (let step = 0; step < 5; step++) {
      const width = .60 - step * .075;
      box(width, .035, .075, 3.60, 1.84 + step * .045, shelfZ + .03 + step * .085, [0x657d55, 0x829161, 0x668054, 0x92a06a, 0x637650][step]);
      box(width, .012, .018, 3.60, 1.862 + step * .045, shelfZ + .03 + step * .085, 0xb49b68);
    }
    for (const side of [-1, 1]) cone(.13, .27, 3.60 + side * .28, 1.94, shelfZ + .38, 0x55704d, 7);

    dioramaBase(4.60, 1.80);
    cone(.22, .43, 4.60, 2.04, shelfZ + .22, 0x66574a, 10);
    cone(.17, .34, 4.60, 2.025, shelfZ + .22, 0x7d765f, 10);
    sphere(.035, 4.60, 2.24, shelfZ + .22, 0xeee0c2);

    dioramaBase(5.60, 1.80, 0x514f46);
    box(.74, .025, .47, 5.60, 1.84, shelfZ + .22, 0x668ca0);
    for (const [index, x] of [5.39, 5.61, 5.82].entries()) {
      cone(.12 + (index % 2) * .025, .32 + (index % 2) * .05, x, 2.015, shelfZ + .22, [0x827f70, 0x6d7468, 0x91866e][index], 6);
    }

    // Top: Chocolate Hills, Batanes, and a miniature Taal landscape.
    dioramaBase(3.60, 2.34);
    for (let hill = 0; hill < 7; hill++) {
      const x = 3.30 + (hill % 4) * .19;
      const z = shelfZ + .05 + Math.floor(hill / 4) * .27;
      const mound = sphere(.12 + (hill % 3) * .018, x, 2.46 + (hill % 2) * .035, z, [0x8a7652, 0x98845e, 0x746b4f][hill % 3]);
      mound.scale.set(1, .82, 1);
    }

    dioramaBase(4.60, 2.34);
    for (const side of [-1, 1]) cone(.25, .30, 4.60 + side * .23, 2.49, shelfZ + .22, side < 0 ? 0x718266 : 0x8a8b72, 7);
    box(.075, .28, .075, 4.60, 2.50, shelfZ + .22, 0xe8dcc4);
    cone(.075, .09, 4.60, 2.685, shelfZ + .22, 0x9a5f42, 6);

    dioramaBase(5.60, 2.34);
    box(.72, .025, .46, 5.60, 2.38, shelfZ + .22, 0x5e8795);
    cone(.19, .36, 5.45, 2.56, shelfZ + .30, 0x526c54, 7);
    cone(.15, .29, 5.70, 2.525, shelfZ + .12, 0x647c59, 7);
    box(.10, .18, .10, 5.82, 2.48, shelfZ + .35, 0xe0d1b5);
    cone(.10, .12, 5.82, 2.63, shelfZ + .35, 0x9a5f42, 5);

    // A small cyan hologram floats just above the shelf's top cap.
    function makeHologram(mesh, opacity = .72) {
      mesh.material.color.setHex(0x55f4ea);
      mesh.material.emissive.setHex(0x1bbeb7);
      mesh.material.emissiveIntensity = 1.15;
      mesh.material.transparent = true;
      mesh.material.opacity = opacity;
      mesh.material.depthWrite = false;
      return mesh;
    }
    box(.40, .06, .30, shelfX, 2.86, shelfZ, 0x315554);
    const beam = cylinder(.035, .055, .24, 0x55f4ea);
    beam.position.set(shelfX, 3.01, shelfZ);
    makeHologram(beam, .34);
    const holoRing = sphere(.38, shelfX, 2.91, shelfZ, 0x55f4ea);
    holoRing.scale.set(1, .025, .36);
    makeHologram(holoRing, .22);
    const mapScale = .0018;
    const islands = [
      // Luzon and its long Bicol peninsula.
      [[216,10],[230,17],[244,8],[251,26],[247,45],[258,59],[254,83],[265,105],[257,122],[264,141],[250,157],[240,180],[231,198],[224,219],[212,211],[202,190],[194,170],[184,153],[178,135],[170,119],[170,98],[182,82],[186,63],[198,47],[201,28],[211,23]],
      [[218,208],[233,218],[250,226],[269,237],[270,245],[255,249],[245,241],[232,236],[221,226]],
      // Mindoro, Palawan, and the central Visayan islands.
      [[185,273],[197,266],[204,278],[201,298],[193,311],[184,303],[180,289]],
      [[129,325],[136,340],[127,358],[121,378],[115,397],[111,417],[102,435],[93,452],[89,478],[80,493],[72,501],[75,483],[79,460],[87,440],[92,418],[99,401],[104,379],[111,359],[119,342]],
      [[152,353],[164,348],[175,359],[172,374],[159,379],[150,368]],
      [[180,365],[188,358],[195,366],[193,390],[185,399],[178,389]],
      [[202,368],[207,370],[208,390],[204,411],[200,406]],
      [[211,398],[224,398],[226,404],[216,408]],
      [[218,329],[225,324],[230,338],[225,355],[220,352]],
      [[237,366],[248,362],[252,376],[247,392],[240,396],[235,383]],
      [[250,337],[264,337],[271,350],[266,367],[255,370],[248,359]],
      // Mindanao and the Sulu island chain.
      [[260,423],[279,414],[296,420],[312,414],[332,423],[340,437],[350,443],[345,461],[355,477],[348,497],[341,512],[328,521],[319,538],[305,544],[290,539],[277,531],[259,530],[249,519],[238,511],[236,497],[242,483],[234,472],[241,459],[240,448],[252,438]],
      [[193,561],[200,563],[202,568],[196,572],[189,569]],
      [[181,579],[187,581],[185,586],[179,584]],
      [[168,594],[174,596],[171,601],[166,599]],
      [[154,609],[160,611],[157,616],[151,614]],
      [[142,623],[147,624],[144,629],[139,628]],
      [[131,638],[137,639],[134,643],[129,642]],
      // Smaller islands to retain the archipelago silhouette.
      [[235,284],[240,288],[238,295],[233,292]], [[226,304],[231,307],[229,313],[224,311]],
      [[235,318],[239,321],[237,326],[233,324]], [[228,360],[232,362],[231,367],[227,365]],
      [[273,387],[278,389],[276,394],[271,392]], [[286,401],[290,403],[288,407],[284,405]],
      [[315,393],[320,396],[318,401],[313,398]], [[222,416],[227,417],[225,421],[221,420]],
    ];
    for (const points of islands) {
      const outline = points.map(([px, py]) => [(px - 230) * mapScale, (330 - py) * mapScale]);
      const island = furnitureShape(outline, shelfX, 3.18, shelfZ, 0x55f4ea);
      makeHologram(island);
    }

    // A tall beige reading lamp bends over a soft floor seat in the opposite corner.
    const lampX = -5.12;
    const lampZ = -depth + 1.35;
    cylinder(.22, .25, .10, 0xd9c8a9).position.set(lampX, .08, lampZ);
    sphere(.09, lampX, .18, lampZ, 0xcbb894);
    const lowerArm = cylinder(.035, .045, 1.16, 0xd9c8a9);
    lowerArm.position.set(lampX + .14, .77, lampZ);
    lowerArm.rotation.z = -.24;
    sphere(.085, lampX + .28, 1.34, lampZ, 0xb9a47e);
    const upperArm = cylinder(.03, .04, .96, 0xd9c8a9);
    upperArm.position.set(lampX + .49, 1.82, lampZ);
    upperArm.rotation.z = -.48;
    sphere(.075, lampX + .72, 2.23, lampZ, 0xb9a47e);
    const shade = cylinder(.13, .28, .26, 0xd9c8a9);
    shade.position.set(lampX + .80, 2.43, lampZ);
    shade.rotation.z = .55;
    sphere(.07, lampX + .86, 2.32, lampZ + .01, 0xffe3a6);
    readingLight(0xffd99f, lampX + .88, 2.30, lampZ + .02, 1.1, 3.2);
    markFixture(lampX, lampZ, .55, .55);
    const basketX = -4.28;
    const basketZ = lampZ + .66;
    cylinder(.40, .40, .04, 0x8b6844).position.set(basketX, .035, basketZ);
    for (const y of [.14, .31, .48, .65]) {
      for (let strand = 0; strand < 16; strand++) {
        const angle = strand * Math.PI * 2 / 16;
        const weaveBand = box(.19, .026, .04,
          basketX + Math.cos(angle) * .425, y, basketZ + Math.sin(angle) * .425,
          strand % 2 ? 0x886341 : 0x9b7648);
        weaveBand.rotation.y = angle - Math.PI / 2;
      }
    }
    for (let strand = 0; strand < 16; strand++) {
      const angle = strand * Math.PI * 2 / 16;
      const rim = box(.20, .055, .055,
        basketX + Math.cos(angle) * .425, .735, basketZ + Math.sin(angle) * .425, 0x785a3d);
      rim.rotation.y = angle - Math.PI / 2;
    }
    for (let strand = 0; strand < 14; strand++) {
      const angle = strand * Math.PI * 2 / 14;
      const strandMesh = cylinder(.012, .012, .66, strand % 2 ? 0xc09a65 : 0x957047);
      strandMesh.position.set(basketX + Math.cos(angle) * .425, .37, basketZ + Math.sin(angle) * .425);
    }
    for (const [index, [xOffset, zOffset]] of [
      [-.16, -.13], [.10, -.16], [-.06, .14], [.18, .08],
    ].entries()) {
      const height = 1.58 + (index % 2) * .08;
      const rollY = .07 + height / 2;
      const paperRoll = cylinder(.105, .105, height, 0xe7dcc5);
      paperRoll.position.set(basketX + xOffset, rollY, basketZ + zOffset);
      const core = cylinder(.032, .032, .012, 0x8e7253);
      core.position.set(basketX + xOffset, rollY + height / 2 + .004, basketZ + zOffset);
    }
    markFixture(basketX, basketZ, .98, .98);

    // Layered oval mat just inside the entrance: green field, gold rim, dark-green center.
    const matOuter = sphere(1, 0, .012, -.78, 0x3f6e51);
    matOuter.scale.set(1.10, .012, .62);
    const matGold = sphere(.91, 0, .026, -.78, 0xb89856);
    matGold.scale.set(1.12, .009, .65);
    const matInner = sphere(.80, 0, .034, -.78, 0x204734);
    matInner.scale.set(1.13, .007, .65);
  },
};
