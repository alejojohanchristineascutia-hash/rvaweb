// Edit this file for the CMM Plots room. See CONTRIBUTING.md.
export default {
  id: "cmm-plots",
  name: "CMM Plots",
  entranceDescription: "Explore student plots of clouds and storms\non the walls and tabletop screens.",
  placement: { floor: 1, side: -1, z: -7.25, layout: "plots" },
  look: { wall:0x58636a, panel:0x303a43, trim:0x9aadb4, beam:0xf4f7ff, spacing:3.02 },
  items: [
    {
      "title": "A Storm's Thermal Heart: Exploring the Vertical Structure of Temperature Anomalies",
      "folder": "CMM Plots",
      "aspect": 1.4005544005544006,
      "url": "./artworks/02%20CMM%20Plots/01%201%29%20A%20Storm%E2%80%99s%20Thermal%20Heart_%20Exploring%20the%20Vertical%20Structure%20of%20Temperature%20Anomalies.png"
    },
    {
      "title": "A Cloud's Inner World: Exploring the Microphysics of Stratocumulus Drizzle",
      "folder": "CMM Plots",
      "aspect": 1.9799627213420317,
      "url": "./artworks/02%20CMM%20Plots/02%202%29%20A%20Cloud_s%20Inner%20World_%20Exploring%20the%20Microphysics%20of%20Stratocumulus%20Drizzle.png"
    },
    {
      "title": "The Storm's Engine: Tracking Heat Energy and the Shrinking Eye",
      "folder": "CMM Plots",
      "aspect": 1.3323996265172735,
      "url": "./artworks/02%20CMM%20Plots/03%203%29%20The%20Storm%E2%80%99s%20Engine_%20Tracking%20Heat%20Energy%20and%20the%20Shrinking%20Eye.png"
    },
    {
      "title": "A Storm's Breath: Exploring the Vertical Evolution of Wind",
      "folder": "CMM Plots",
      "aspect": 0.8785822021116139,
      "url": "./artworks/02%20CMM%20Plots/04%204%29%20A%20Storm%E2%80%99s%20Breath_%20Exploring%20the%20Vertical%20Evolution%20of%20Wind.png"
    },
    {
      "title": "Architectural Design of a Storm: Echoes of a Tempest",
      "folder": "CMM Plots",
      "aspect": 2.7686116700201207,
      "url": "./artworks/02%20CMM%20Plots/05%205%29%20Architectural%20Design%20of%20a%20Storm%20Echoes%20of%20a%20Tempest.png"
    },
    {
      "title": "The Dance of Light and Heat: Exploring Rayleigh–Bénard Scattering",
      "folder": "CMM Plots",
      "aspect": 1.7777777777777,
      "url": "./artworks/02%20CMM%20Plots/06%206%29%20The%20Dance%20of%20Light%20and%20Heat_%20Exploring%20Rayleigh%E2%80%93B%C3%A9nard%20Scattering.jpg"
    },
    {
      "title": "From Heat Island to Storm: The Evolving Thermal Structure of Sea Breeze-Initiated Convective Clouds",
      "folder": "CMM Plots",
      "aspect": 1.1111111111111,
      "url": "./artworks/02%20CMM%20Plots/07%207%29%20From%20Heat%20Island%20to%20Storm_%20The%20Evolving%20Thermal%20Structure%20of%20Sea%20Breeze-Initiated%20Convective%20Clouds.png"
    }
  ].map((item, tabletop) => ({
    ...item,
    tabletop,
    previewUrl: `./artworks/02%20CMM%20Plots/previews/${String(tabletop + 1).padStart(2, "0")}.webp`,
  })),
  furnish({ room, look, depth, box, horizontalExhibit, markFixture, sphere, cylinder, furnitureText }) {
    room.items.forEach((plot, index) => {
      const x = index % 2 === 0 ? -2.25 : 2.25;
      const z = -3.9 - Math.floor(index / 2) * 2.72;
      box(1.82, .12, 1.21, x, .08, z, look.panel);
      box(1.58, .75, .97, x, .49, z, look.wall);
      box(1.90, .08, 1.26, x, .86, z, look.trim);
      box(1.55, .18, .10, x, .96, z - .46, look.panel);
      horizontalExhibit(plot, x, z, 1.065, 1.62, .91, .26);
      markFixture(x, z, 1.90, 1.26);
    });

    const z = -depth + 1.30;
    for (const [x, title] of [[-4.55, "Cumulonimbus"], [4.55, "Cup anemometer"]]) {
      box(1.20, 1.02, .93, x, .51, z, look.panel);
      box(1.25, .07, .98, x, 1.04, z, look.trim);
      furnitureText(title, 1.05, .19, x, .81, z + .48);
      markFixture(x, z, 1.25, .98);
    }

    // Overlapping ellipsoids form the rain base, updraft tower, and spreading anvil.
    for (const [dx, y, dz, sx, sy, sz, color] of [
      [0, 1.37, 0, .48, .13, .28, 0x71869a],
      [-.16, 1.51, -.02, .30, .23, .28, 0xa1b4c4],
      [.11, 1.52, .01, .29, .21, .26, 0xa9bccb],
      [-.18, 1.75, -.03, .27, .32, .26, 0xc2d1dc],
      [-.30, 1.79, .03, .18, .19, .20, 0xc2d1dc],
      [-.15, 1.98, -.04, .25, .19, .25, 0xd8e4ec],
      [.09, 2.04, -.04, .53, .105, .29, 0xe0eaf2],
      [.31, 2.06, -.05, .39, .072, .23, 0xe0eaf2],
    ]) {
      sphere(1, -4.55 + dx, y, z + dz, color).scale.set(sx, sy, sz);
    }
    for (const [dx, dz, length] of [[-.28, .04, .20], [-.17, .16, .27], [-.04, .12, .24], [.10, .03, .18]]) {
      const rain = cylinder(.011, .011, length, 0x79aac3);
      rain.position.set(-4.55 + dx, 1.31 - length / 2, z + dz);
      rain.rotation.z = -.14;
    }

    const post = cylinder(.044, .072, .77, look.trim);
    post.position.set(4.55, 1.47, z);
    for (const angle of [0, 2 * Math.PI / 3, 4 * Math.PI / 3]) {
      const arm = box(.36, .035, .035, 4.55 + .18 * Math.cos(angle), 1.82,
        z + .18 * Math.sin(angle), look.trim);
      arm.rotation.y = -angle;
      const cup = sphere(.115, 4.55 + .37 * Math.cos(angle), 1.82,
        z + .37 * Math.sin(angle), 0x8eb6c8);
      cup.scale.y = .70;
    }
  },
};
