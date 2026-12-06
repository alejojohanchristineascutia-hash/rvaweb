// Edit this file for the TropMet Post room. See CONTRIBUTING.md.
export default {
  id: "tropmet-post",
  name: "TropMet Post",
  placement: { floor: 1, side: -1, z: 7.25, layout: "spotlight" },
  look: { wall:0x9b906f, panel:0x5a5438, trim:0xd4b976, beam:0xffe3ac, spacing:3.14 },
  items: [
    {
      "title": "Sodsod TropMet fb post",
      "folder": "TropMet Post",
      "aspect": 1.3333333333333333,
      "url": "./artworks/07%20TropMet%20Post/01%20Sodsod_TropMet_fb%20post.png"
    }
  ],
  furnish({ depth, walnut, look, hero, box, markFixture }) {
    if (!hero) return;
    const z = -depth + .44;
    box(5.91,.28,.64,0,.146,z,walnut);
    box(5.86,.041,.64,0,.297,z,look.trim);
    markFixture(0,z,5.91,.64);
  },
};
