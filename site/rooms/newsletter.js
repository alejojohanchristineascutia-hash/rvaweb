import { featuredNewsletters, newsletterIssues } from "./newsletter-catalog.js";

export default {
  id: "newsletter",
  name: "Newsletter",
  placement: { floor: 0, side: -1, z: 7.25, layout: "reading" },
  look: { wall: 0xd2b38b, panel: 0x6e4836, trim: 0xb9955c, beam: 0xffdba0, spacing: 3.08 },
  items: featuredNewsletters.map(id => {
    const issue = newsletterIssues.find(book => book.id === id);
    return {
      title: issue.title,
      author: issue.author,
      caption: issue.caption,
      newsletterId: issue.id,
      folder: "Newsletter",
      aspect: issue.aspect,
      url: `./artworks/03%20Newsletter/issues/${issue.id}/01.webp`,
    };
  }),
  furnish({ depth, width, displayTable, woodBookshelf, placeReadingBooks }) {
    const first = -depth * .43;
    const second = -depth * .68;
    displayTable(-.62, first, 3.31, 1.62, .86);
    displayTable(.54, second, 3.31, 1.62, .86);
    woodBookshelf(width / 2 - .50, -depth + 3.25);
    placeReadingBooks(newsletterIssues.slice(0, 12), -.62, first, .86);
    placeReadingBooks(newsletterIssues.slice(12), .54, second, .86);
  },
};
