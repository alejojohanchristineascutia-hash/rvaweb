// A local video is optional: no request is made until a source is supplied.
export function createPerformanceTV({ THREE, parent, z, document, dialog, registerTarget, onOpen, source }) {
  const group = new THREE.Group();
  group.name = "Performance TV";
  group.position.set(0, 2.65, z);
  parent.add(group);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(7.48, 4.28, .18),
    new THREE.MeshStandardMaterial({ color: 0x151c1a, roughness: .45 }));
  group.add(frame);
  const canvas = document.createElement("canvas");
  canvas.width = 1280; canvas.height = 720;
  const pen = canvas.getContext("2d");
  const gradient = pen.createLinearGradient(0, 0, 1280, 720);
  gradient.addColorStop(0, "#173f40"); gradient.addColorStop(1, "#101c29");
  pen.fillStyle = gradient; pen.fillRect(0, 0, 1280, 720);
  pen.strokeStyle = "#cbb079"; pen.lineWidth = 3; pen.strokeRect(32, 32, 1216, 656);
  pen.fillStyle = "#dfc28b"; pen.textAlign = "center";
  pen.font = "24px sans-serif"; pen.fillText("THE MUSEUM SCREEN", 640, 196);
  pen.font = "66px Georgia"; pen.fillStyle = "#fff0d4"; pen.fillText("Class performances", 640, 330);
  pen.font = "30px sans-serif"; pen.fillText("Our stage. Our stories. On repeat.", 640, 404);
  pen.font = "23px sans-serif"; pen.fillStyle = "#c6cfca"; pen.fillText("Video coming soon · interact to choose a clip", 640, 548);
  const placeholder = new THREE.CanvasTexture(canvas);
  placeholder.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.05),
    new THREE.MeshBasicMaterial({ map: placeholder, toneMapped: false }));
  screen.position.z = .102;
  group.add(screen);
  const video = dialog.querySelector("video");
  const status = dialog.querySelector("[data-tv-status]");
  const empty = dialog.querySelector("[data-tv-empty]");
  const input = dialog.querySelector("input[type=file]");
  video.loop = true; video.playsInline = true; video.muted = true; video.preload = "metadata";
  video.hidden = true;
  let texture, objectURL, available = false, active = false;
  function setSource(url, name) {
    available = false;
    screen.material.map = placeholder;
    screen.material.needsUpdate = true;
    video.src = url;
    video.load();
    status.textContent = name ? `${name} · repeats automatically` : "Performance video · repeats automatically";
  }
  video.addEventListener("loadeddata", () => {
    available = true;
    video.hidden = false;
    if (empty) empty.hidden = true;
    texture?.dispose();
    texture = new THREE.VideoTexture(video);
    texture.colorSpace = THREE.SRGBColorSpace;
    screen.material.map = texture;
    screen.material.needsUpdate = true;
    if (active || dialog.open) video.play().catch(() => {});
  });
  video.addEventListener("error", () => {
    available = false;
    video.hidden = true;
    if (empty) empty.hidden = false;
    screen.material.map = placeholder;
    screen.material.needsUpdate = true;
    status.textContent = "This video could not be played. Choose an MP4 or WebM file.";
  });
  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file) return;
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = URL.createObjectURL(file);
    setSource(objectURL, file.name);
  });
  function open() {
    onOpen(); dialog.showModal();
    if (available) video.play().catch(() => {});
  }
  screen.userData.interaction = { title: "Watch performance TV", activate: open };
  registerTarget(screen);
  if (source) setSource(source);
  return { group, screen, video, setSource, open, update(isActive, soundEnabled) {
    const next = isActive || dialog.open;
    if (!soundEnabled) video.muted = true;
    if (next !== active) {
      active = next;
      if (!active) video.pause();
      else if (available) video.play().catch(() => {});
    }
  } };
}
