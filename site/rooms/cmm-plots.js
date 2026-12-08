// Edit this file for the CMM Plots room. See CONTRIBUTING.md.
export default {
  id: "cmm-plots",
  name: "CMM Plots",
  entranceDescription: "Student plots of clouds and storms,\nfrom drizzle to temperature anomalies.",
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
  ],
  furnish({ depth, displayTable, box }) {
    const counter = displayTable(0, -depth * .53, 1.53, 4.34, .91);
    box(1.37,.045,4.07,0,.93,0,0x46545a,counter);
    for (const side of [-1,1]) {
      box(.058,.015,3.9,side*.64,.962,0,0xa2afb5,counter);
    }
  },
};
