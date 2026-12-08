import { newsletterIssues } from "./newsletter-catalog.js";

export default {
  id: "reading-room",
  name: "Museum Reading Room",
  placement: { floor: 1, side: 1, z: 7.25, layout: "reading" },
  look: { wall: 0xd6bea0, panel: 0x465a4e, trim: 0xb9955c, beam: 0xffdeb0, spacing: 3.08 },
  items: [
    { title: "Group photo", file: "group", aspect: 16 / 9 },
    { title: "Classroom moment", file: "classroom", aspect: 3 / 4, wall: "right" },
    { title: "Performance", file: "performance", aspect: 3 / 4, wall: "right" },
    { title: "Exhibition view", file: "exhibition", aspect: 4 / 3, wall: "right" },
  ].map(({ file, ...item }) => ({
    ...item,
    folder: "Museum Reading Room",
    url: `./artworks/reading-room/${file}.jpeg`,
  })),
  furnish({ depth, width, floorMat, displayTable, galleryBench, woodBookshelf, sungkaDisplay, chessDisplay }) {
    const tableZ = -depth * .54;
    const shelfX = width / 2 - .50;
    for (const shelfZ of [-depth * .34, -depth * .69]) {
      woodBookshelf(shelfX, shelfZ);
    }
    woodBookshelf(-shelfX, -depth * .34, Math.PI / 2, true);
    woodBookshelf(-shelfX, -depth * .69, Math.PI / 2, true, newsletterIssues.slice(0, 6));
    sungkaDisplay(-shelfX, -depth * .34);
    floorMat(5.6, 4.2, 0, tableZ, 0x876c4d);
    displayTable(0, tableZ, 3.6, 1.64, .86);
    chessDisplay(0, tableZ, .86);
    galleryBench(0, tableZ + 1.35, 2.75);
    galleryBench(0, tableZ - 1.35, 2.75);
  },
};
