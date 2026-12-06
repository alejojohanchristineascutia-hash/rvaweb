// Edit this file for the RS Maps room. See CONTRIBUTING.md.
export default {
  id: "rs-maps",
  name: "RS Maps",
  placement: { floor: 1, side: 1, z: -7.25, layout: "maps" },
  look: { wall:0x899790, panel:0x465e59, trim:0xb4c1b3, beam:0xf1f7f4, spacing:3.13 },
  items: [
    {
      "title": "BOHOL Tourism DEM",
      "folder": "RS Maps",
      "aspect": 1.7777777777777777,
      "url": "./artworks/06%20RS%20Maps/01%20BOHOL_Tourism_DEM.png",
      "pdfUrl": "./artworks/06%20RS%20Maps/01%20BOHOL_Tourism_DEM.pdf"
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
      "url": "./artworks/06%20RS%20Maps/03%20Shifting%20Grounds%20Mapping%20the%20Fragility%20of%20the%20Land%20in%20Itogon%2C%20Benguet.png"
    },
    {
      "title": "Remote Sensing-Based Analysis of Watershed Changes and Flood Vulnerability in Negros Occidental from 2021-2024",
      "folder": "RS Maps",
      "aspect": 1.3333333333333333,
      "url": "./artworks/06%20RS%20Maps/04%20Remote%20Sensing-Based%20Analysis%20of%20Watershed%20Changes%20and%20Flood%20Vulnerability%20in%20Negros%20Occidental%20from%202021-2024.png"
    },
    {
      "title": "Carmen s Cones and Contours",
      "folder": "RS Maps",
      "aspect": 0.70704,
      "url": "./artworks/06%20RS%20Maps/05%20Carmen_s%20Cones%20and%20Contours.png"
    },
    {
      "title": "Highs of the Heartland  Mapping Elevation Across Masbate",
      "folder": "RS Maps",
      "aspect": 1.4141976536090675,
      "url": "./artworks/06%20RS%20Maps/06%20Highs%20of%20the%20Heartland_%20Mapping%20Elevation%20Across%20Masbate.png"
    },
    {
      "title": "A Matter of Degrees Tracing Land Surface Temperature Changes in Sorsogon (2022–2025)",
      "folder": "RS Maps",
      "aspect": 2.9931034482758623,
      "url": "./artworks/06%20RS%20Maps/07%20A%20Matter%20of%20Degrees%20Tracing%20Land%20Surface%20Temperature%20Changes%20in%20Sorsogon%20%282022%E2%80%932025%29.png"
    }
  ],
  furnish({ depth, walnut, hero, displayTable, box, horizontalExhibit }) {
    displayTable(0, -depth * .61, 3.08, 1.49, .90, "cabinet");
    displayTable(.22, -depth * .35, 2.94, 1.51, .86);
    if (hero) horizontalExhibit(hero, .22, -depth * .35, 1.055, 2.49, 1.24, .26);
    // A low support makes the slanted map rack part of the table.
    box(2.44,.20,.10,.22,.968,-depth * .35 - .493,walnut);
  },
};
