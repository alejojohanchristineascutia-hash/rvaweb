import { featuredNewsletters, newsletterIssues } from "./newsletter-catalog.js";

export default {
  id: "newsletter",
  name: "Newsletter",
  entranceDescription: "Turn the pages of ten featured books,\nor pick a cover from the full collection.",
  placement: { floor: 0, side: -1, z: 7.25, layout: "reading" },
  minDepth: 28.5,
  look: { wall: 0xddd2b8, panel: 0x315c59, trim: 0xb9955c, beam: 0xffe2ad, spacing: 3.08 },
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
  furnish({ depth, newsletterDisplay, floorMat, newsletterRack }) {
    featuredNewsletters.forEach((id, index) => {
      const issue = newsletterIssues.find(book => book.id === id);
      newsletterDisplay(issue, index % 2 ? 3.32 : -3.32, -4.2 - Math.floor(index / 2) * 4.05, index);
    });
    // No furniture crosses the aisle; all 24 covers face visitors on raised tiers.
    floorMat(2.35, 19.6, 0, -12.2, 0x467b72);
    newsletterRack(newsletterIssues, 0, -depth + 4.2);
  },
};
