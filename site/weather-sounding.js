export function createWeatherSounding(canvas, status) {
  const ctx = canvas.getContext("2d");
  const levels = [1000, 950, 900, 850, 800, 750, 700, 650, 600, 550, 500, 450, 400, 350, 300, 250, 200, 175, 150];
  const left = 61, right = 615, top = 23, bottom = 367;
  const y = pressure => top + (bottom - top) * Math.log(pressure / 150) / Math.log(1000 / 150);
  const x = (temperature, pressure) => left + (temperature + 60) * 5.35 + (bottom - y(pressure)) * .92;
  let profile = [];
  let count = 0;

  function trace(points, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach(([temperature, pressure], index) => {
      ctx[index === 0 ? "moveTo" : "lineTo"](x(temperature, pressure), y(pressure));
    });
    ctx.stroke();
  }

  function draw() {
    ctx.fillStyle = "#101f27";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = "15px system-ui";
    ctx.fillStyle = "#c5d4d7";
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();
    for (let t = -100; t <= 50; t += 10) trace([[t, 1000], [t, 150]], "#355360", 1);
    for (let theta = 260; theta <= 390; theta += 10) {
      trace(levels.map(p => [theta * (p / 1000) ** .286 - 273.15, p]), "#4b4540", 1);
    }
    ctx.strokeStyle = "#47626a";
    for (const p of [1000, 850, 700, 500, 300, 200, 150]) {
      ctx.beginPath();
      ctx.moveTo(left, y(p));
      ctx.lineTo(right, y(p));
      ctx.stroke();
    }
    const samples = profile.slice(0, count);
    for (const [key, color] of [["temperature", "#ff927d"], ["dewPoint", "#67e3e9"]]) {
      trace(samples.map(sample => [sample[key], sample.pressure]), color, 3);
      ctx.fillStyle = color;
      for (const sample of samples) {
        ctx.beginPath();
        ctx.arc(x(sample[key], sample.pressure), y(sample.pressure), 2.5, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.strokeStyle = "#789399";
    ctx.strokeRect(left, top, right - left, bottom - top);
    for (const p of [1000, 850, 700, 500, 300, 200, 150]) ctx.fillText(p, 15, y(p) + 5);
    for (let t = -60; t <= 40; t += 10) ctx.fillText(t, x(t, 1000) - 8, bottom + 21);
    ctx.fillText("Pressure (hPa)", left, 17);
    ctx.fillText("Temperature (°C)", 267, 411);
    ctx.fillStyle = "#ff927d";
    ctx.fillText("Temperature", 146, 441);
    ctx.fillStyle = "#67e3e9";
    ctx.fillText("Dew point", 400, 441);
    if (count === 0) {
      ctx.fillStyle = "#101f27";
      ctx.fillRect(179, 172, 318, 49);
      ctx.fillStyle = "#e7e1cd";
      ctx.fillText("Launch the balloon to collect readings", 202, 202);
    }
  }

  draw();
  return {
    start({ temperature, humidity }) {
      profile = levels.map(pressure => {
        const height = 7.1 * Math.log(1000 / pressure);
        const air = temperature - 6.3 * Math.min(height, 12);
        const relative = Math.max(13, humidity * Math.exp(-height / 7));
        const gamma = Math.log(relative / 100) + 17.625 * air / (243.04 + air);
        return { pressure, temperature: air, dewPoint: 243.04 * gamma / (17.625 - gamma) };
      });
      count = 0;
    },
    advance(progress) {
      const next = profile.filter(sample => sample.pressure >= 1000 * .15 ** progress - .001).length;
      if (next === count) return false;
      count = next;
      const { pressure, temperature, dewPoint } = profile[count - 1];
      status.textContent = `${count === profile.length ? "Sounding complete" : "Latest sample"} · ${pressure} hPa · Temperature ${temperature.toFixed(1)} °C · Dew point ${dewPoint.toFixed(1)} °C`;
      draw();
      return true;
    },
  };
}
