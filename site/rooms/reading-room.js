import { newsletterIssues } from "./newsletter-catalog.js";

export default {
  id: "reading-room",
  name: "RVA Moment and Reading Room",
  entranceDescription: "Class photographs, performance clips\nand a quiet place to read.",
  placement: { floor: 1, side: 1, z: 7.25, layout: "reading" },
  minDepth: 24,
  performanceVideo: "./media/class-performances.mp4",
  look: { wall: 0xd6bea0, panel: 0x465a4e, trim: 0xb9955c, beam: 0xffdeb0, spacing: 3.08 },
  items: [
    { title: "Group photo", file: "group", aspect: 16 / 9 },
    { title: "Classroom moment", file: "classroom", aspect: 3 / 4, wall: "right" },
    { title: "Performance", file: "performance", aspect: 3 / 4, wall: "right" },
    { title: "Exhibition view", file: "exhibition", aspect: 4 / 3, wall: "right" },
    { title: "Performance Clip 1", file: "performance-still-01", aspect: 16 / 9, wall: "left" },
    { title: "Performance Clip 2", file: "performance-still-06", aspect: 16 / 9, wall: "left" },
    { title: "Performance Clip 3", file: "performance-still-13", aspect: 16 / 9, wall: "left" },
    { title: "Performance Clip 4", file: "performance-still-18", aspect: 16 / 9, wall: "left" },
    { title: "With Sir Uno", file: "performance-still-47", aspect: 16 / 9, wall: "left" },
  ].map(({ file, ...item }) => ({
    ...item,
    folder: "RVA Moment and Reading Room",
    url: `./artworks/reading-room/${file}.jpeg`,
  })),
  furnish({ depth, width, floorMat, displayTable, galleryBench, woodBookshelf, sungkaDisplay, chessDisplay }) {
    // Keep the taller shelf beyond the last performance frame.
    const tableZ = -depth * .52;
    const shelfX = -width / 2 + .50;
    woodBookshelf(shelfX, -4.5, Math.PI / 2);
    woodBookshelf(shelfX, -depth + 4.8, Math.PI / 2, true, newsletterIssues.slice(0, 6));
    sungkaDisplay(shelfX, -4.5);
    floorMat(4.0, 4.5, -2.4, tableZ, 0x876c4d);
    displayTable(-2.4, tableZ, 2.6, 1.50, .86);
    chessDisplay(-2.4, tableZ, .86);
    galleryBench(-2.4, tableZ + 1.5, 2.4);
    galleryBench(-2.4, tableZ - 1.5, 2.4);
  },
};
