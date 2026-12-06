// Edit this file for the Artworks room. See CONTRIBUTING.md.
export default {
  id: "artworks",
  name: "Artworks",
  placement: { floor: 0, side: -1, z: -7.25, layout: "salon" },
  look: { wall:0x7a8a76, panel:0x244b3e, trim:0xb8955c, beam:0xffd9a8, spacing:3.08 },
  items: [
    {
      "title": "Unnamed 2",
      "folder": "Artworks",
      "aspect": 1.0,
      "url": "./artworks/01%20Artworks/01%20Unnamed_2.png"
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
      "title": "Unnamed 5",
      "folder": "Artworks",
      "aspect": 0.9417040358744395,
      "url": "./artworks/01%20Artworks/05%20Unnamed_5.png"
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
  furnish({ depth, floorMat, galleryBench }) {
    floorMat(4.45, 2.36, 0, -depth + 4.40, 0x475245);
    galleryBench(0, -depth + 4.20, 3.15);
  },
};
