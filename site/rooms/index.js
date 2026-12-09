import artworks from "./artworks.js";
import cmm_plots from "./cmm-plots.js?v=cmm-cloud-model";
import newsletter from "./newsletter.js";
import photography from "./photography.js";
import poster from "./poster.js?v=poster-previews";
import rs_maps from "./rs-maps.js?v=rs-albay-tabletop";
import readingRoom from "./reading-room.js?v=performance-stills";
import tropmet_post from "./tropmet-post.js";

// Keep this order stable: navigation uses these room indexes.
export const rooms = [
  artworks,
  cmm_plots,
  newsletter,
  photography,
  poster,
  rs_maps,
  tropmet_post,
  readingRoom,
];
