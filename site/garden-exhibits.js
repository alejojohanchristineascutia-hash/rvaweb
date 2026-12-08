import { cohortYear } from "./museum-config.js";

export const gardenExhibits = { x: -23.4, z: -33.8 };
export const exhibitWall = { creditsX: -30, instrumentsX: -16.8, z: -46 };
export const artworkCredit = `artworks from ID${cohortYear}`;

export const credits = [
  ["Website and Content Curators", [
    "Johan Christine Alejo", "Matt Joen Braceno", "Dexter Dan Anthony Camano",
    "Hann Mikhaela Sodsod", "Jethro Steven Pandes", "Jessica Mae Eboña",
    "Ashleigh Anne Silva", "John Asher Aguinillo",
  ]],
  ["Content Team Head", ["Renato Cantoria Jr.", "Christine Joy Detecio"]],
  ["RVA outputs (Poster & Scenery)", ["Sofia Bianca Alamo", "Clyde Owen Tio"]],
  ["Photography (& Met Gallery)", ["Ma. Valerie Anne Borlasa", "Kiara Maria Ludovice"]],
  ["RS maps", ["Paul Benedict Ibarra", "Rozhel Mariscotes", "Jasper Myk Gumba"]],
  ["CMM Plots", ["Mary Grace Dometita", "Frances Amiel Borbe", "Christine Joy Detecio"]],
  ["Newsletters", ["Jasper Myk Gumba"]],
];

export const instruments = [
  ["Cup anemometer", "Spinning cups measure wind speed."],
  ["Rain gauge", "A collector measures how much rain falls."],
  ["Instrument shelter", "Louvered walls let air circulate while shielding temperature and humidity sensors from direct sun and rain."],
  ["Weather balloon and radiosonde", "A balloon carries a radiosonde aloft to report temperature, humidity, and pressure. Tracking its drift helps determine winds."],
];

export function renderGardenCredits(container) {
  for (const [heading, names] of credits) {
    const section = document.createElement("section");
    const title = document.createElement("h3");
    title.textContent = heading;
    const list = document.createElement("ul");
    for (const name of names) {
      const item = document.createElement("li");
      item.textContent = name;
      list.append(item);
    }
    section.append(title, list);
    container.append(section);
  }
}

export function paintCreditWall(canvas) {
  canvas.width = 1920;
  canvas.height = 900;
  const pen = canvas.getContext("2d");
  const background = pen.createLinearGradient(0, 0, canvas.width, canvas.height);
  background.addColorStop(0, "#102734");
  background.addColorStop(1, "#22524b");
  pen.fillStyle = background;
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.lineWidth = 3;
  pen.strokeStyle = "#cdb37d";
  pen.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);
  pen.strokeStyle = "#cdb37d70";
  pen.beginPath();
  pen.moveTo(72, 202);
  pen.lineTo(1848, 202);
  for (const x of [654, 1266]) {
    pen.moveTo(x, 242);
    pen.lineTo(x, 826);
  }
  pen.stroke();
  pen.fillStyle = "#fff1cd";
  pen.font = "68px Georgia";
  pen.fillText("Museum Contributors", 72, 116);
  pen.fillStyle = "#f6d797";
  pen.font = "37px Georgia";
  pen.fillText(artworkCredit, 74, 170);
  function group([heading, names], x, y) {
    pen.fillStyle = "#f6d797";
    pen.font = "bold 39px system-ui";
    pen.fillText(heading, x, y, 544);
    pen.fillStyle = "#f4f2e7";
    pen.font = "42px system-ui";
    for (const name of names) {
      y += 50;
      pen.fillText(name, x, y, 544);
    }
    return y + 73;
  }
  const columns = [credits.slice(0, 1), credits.slice(1, 4), credits.slice(4)];
  columns.forEach((entries, index) => {
    let y = 280;
    for (const entry of entries) y = group(entry, 72 + index * 612, y);
  });
}
