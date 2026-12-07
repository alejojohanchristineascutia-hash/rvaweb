// Edit this file for the Scenery room. See CONTRIBUTING.md.
export default {
  id: "tropmet-post",
  name: "Scenery",
  placement: { floor: 1, side: -1, z: 7.25, layout: "spotlight" },
  look: { wall:0x9b906f, panel:0x5a5438, trim:0xd4b976, beam:0xffe3ac, spacing:3.14 },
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
  furnish({ depth, walnut, look, hero, box, markFixture }) {
    if (!hero) return;
    const z = -depth + .44;
    box(5.91,.28,.64,0,.146,z,walnut);
    box(5.86,.041,.64,0,.297,z,look.trim);
    markFixture(0,z,5.91,.64);
  },
};
