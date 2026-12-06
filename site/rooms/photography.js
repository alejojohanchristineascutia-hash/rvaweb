// Edit this file for the Photography room. See CONTRIBUTING.md.
export default {
  id: "photography",
  name: "Photography",
  placement: { floor: 0, side: 1, z: -7.25, layout: "photo" },
  look: { wall:0x304f67, panel:0x203545, trim:0x819baa, beam:0xe7eefc, spacing:3.72 },
  items: [
    {
      "title": "The Golden Hour",
      "folder": "Photography",
      "aspect": 0.75,
      "url": "./artworks/04%20Photography/01%20The%20Golden%20Hour.png"
    },
    {
      "title": "6129931622007558121",
      "folder": "Photography",
      "aspect": 1.7753120665742026,
      "url": "./artworks/04%20Photography/02%206129931622007558121.png"
    },
    {
      "title": "6129931622007558056",
      "folder": "Photography",
      "aspect": 1.5,
      "url": "./artworks/04%20Photography/03%206129931622007558056.png"
    },
    {
      "title": "Rays of Evenfall",
      "folder": "Photography",
      "aspect": 0.7529411764705882,
      "url": "./artworks/04%20Photography/04%20Rays%20of%20Evenfall.png"
    },
    {
      "title": "6129931622007558188",
      "folder": "Photography",
      "aspect": 0.75,
      "url": "./artworks/04%20Photography/05%206129931622007558188.png"
    },
    {
      "title": "6287295757698141295",
      "folder": "Photography",
      "aspect": 1.5005861664712778,
      "url": "./artworks/04%20Photography/06%206287295757698141295.png"
    },
    {
      "title": "20260708 184639",
      "folder": "Photography",
      "aspect": 1.3333333333333333,
      "url": "./artworks/04%20Photography/07%2020260708_184639.png"
    },
    {
      "title": "6255661008571976831",
      "folder": "Photography",
      "aspect": 1.3333333333333333,
      "url": "./artworks/04%20Photography/08%206255661008571976831.png"
    },
    {
      "title": "IMG 20230813 181200",
      "folder": "Photography",
      "aspect": 0.75,
      "url": "./artworks/04%20Photography/09%20IMG_20230813_181200.png"
    },
    {
      "title": "6129931622007558120",
      "folder": "Photography",
      "aspect": 2.3175965665236054,
      "url": "./artworks/04%20Photography/10%206129931622007558120.png"
    }
  ],
  furnish({ depth, galleryBench }) {
    galleryBench(0, -depth + 4.15, 2.73);
  },
};
