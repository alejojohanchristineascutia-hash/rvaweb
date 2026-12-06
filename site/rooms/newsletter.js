// Edit this file for the Newsletter room. See CONTRIBUTING.md.
export default {
  id: "newsletter",
  name: "Newsletter",
  placement: { floor: 0, side: -1, z: 7.25, layout: "reading" },
  look: { wall:0xd2b38b, panel:0x6e4836, trim:0xb9955c, beam:0xffdba0, spacing:3.08 },
  items: [
    {
      "title": "Junio Newsletter",
      "folder": "Newsletter",
      "aspect": 0.7070833333333333,
      "url": "./artworks/03%20Newsletter/01%20Junio_Newsletter.png",
      "spreadUrl": "./artworks/reading/03%20Newsletter/01%20Junio_Newsletter.png"
    },
    {
      "title": "Sodsod Newsletter",
      "folder": "Newsletter",
      "aspect": 1.412595644496763,
      "url": "./artworks/03%20Newsletter/02%20Sodsod_Newsletter.png"
    },
    {
      "title": "Pandes Newsletter",
      "folder": "Newsletter",
      "aspect": 0.7070833333333333,
      "url": "./artworks/03%20Newsletter/03%20Pandes_Newsletter.png"
    },
    {
      "title": "Silva Newsletter",
      "folder": "Newsletter",
      "aspect": 1.4101057579318448,
      "url": "./artworks/03%20Newsletter/04%20Silva_Newsletter.png"
    },
    {
      "title": "Ibarra Newsletter",
      "folder": "Newsletter",
      "aspect": 0.7079166666666666,
      "url": "./artworks/03%20Newsletter/05%20Ibarra_Newsletter.png"
    },
    {
      "title": "Ludovice Newsletter",
      "folder": "Newsletter",
      "aspect": 0.7070833333333333,
      "url": "./artworks/03%20Newsletter/06%20Ludovice_Newsletter.png"
    },
    {
      "title": "Camano Newsletter",
      "folder": "Newsletter",
      "aspect": 0.7070833333333333,
      "url": "./artworks/03%20Newsletter/07%20Camano_Newsletter.png"
    },
    {
      "title": "Vargas Newsletter",
      "folder": "Newsletter",
      "aspect": 0.7070833333333333,
      "url": "./artworks/03%20Newsletter/08%20Vargas_Newsletter.png"
    },
    {
      "title": "Cantoria Newsletter",
      "folder": "Newsletter",
      "aspect": 0.7070833333333333,
      "url": "./artworks/03%20Newsletter/09%20Cantoria_Newsletter.png"
    },
    {
      "title": "Largado Newsletter",
      "folder": "Newsletter",
      "aspect": 0.7066666666666667,
      "url": "./artworks/03%20Newsletter/10%20Largado_Newsletter.png"
    }
  ],
  furnish({ room, depth, width, hero, displayTable, woodBookshelf, brassReadingLamp, horizontalExhibit }) {
    const first = -depth * .43, second = -depth * .68;
    displayTable(-.62, first, 3.31, 1.62, .86);
    displayTable(.54, second, 2.82, 1.28, .86);
    woodBookshelf(width / 2 - .50, -2.78);
    brassReadingLamp(-1.91, first - .39, .86);
    if (hero) horizontalExhibit(hero, -.59, first, .94, 2.02, 1.09, .12, hero.spreadUrl ?? hero.url);
    if (room.items[1]) horizontalExhibit(room.items[1], .54, second, 1.11, .91, 1.14, .40);
  },
};
