import { featuredNewsletters, newsletterIssues, newsletterPage } from "./rooms/newsletter-catalog.js";

export function bookSpreads(issue) {
  const wide = issue.aspect > 1;
  const spreads = [{ left: null, right: { page: 1, half: wide ? "right" : null }, closed: true }];
  if (wide) {
    for (let page = 1; page <= issue.pageCount; page++) {
      spreads.push({ left: { page, half: "left" }, right: { page, half: "right" } });
    }
  } else {
    for (let page = 2; page <= issue.pageCount; page += 2) {
      const right = page + 1 <= issue.pageCount ? { page: page + 1 } : null;
      spreads.push({ left: { page }, right });
    }
  }
  return spreads;
}

function paperSound() {
  let context;
  return function play() {
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return;
    try {
      context ??= new Audio();
    } catch {
      return;
    }
    context.resume().then(() => {
      const duration = .40;
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) {
        const time = i / context.sampleRate;
        const sweep = Math.sin(Math.PI * time / duration) ** 2;
        const grain = .65 + .35 * Math.sin(time * 117);
        const settle = .24 * Math.exp(-((time - .31) ** 2) / .0006);
        samples[i] = (Math.random() * 2 - 1) * (sweep * grain + settle);
      }
      const source = context.createBufferSource();
      source.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1800, context.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2850, context.currentTime + .18);
      filter.frequency.exponentialRampToValueAtTime(950, context.currentTime + duration);
      const volume = context.createGain();
      volume.gain.value = .22;
      source.connect(filter).connect(volume).connect(context.destination);
      source.start();
    }).catch(() => {});
  };
}

export function createNewsletterReader(dialog, soundEnabled) {
  const get = id => dialog.querySelector(`#${id}`);
  const title = get("newsletter-title");
  const credit = get("newsletter-credit");
  const caption = get("newsletter-caption");
  const shelf = get("newsletter-shelf");
  const reading = get("newsletter-reading");
  const choose = get("newsletter-choose");
  const info = get("newsletter-info");
  const details = get("newsletter-details");
  const well = get("newsletter-page");
  const stage = get("newsletter-book");
  const left = get("newsletter-left");
  const right = get("newsletter-right");
  const pageStatus = get("newsletter-page-status");
  const pageError = get("newsletter-page-error");
  const previous = get("newsletter-previous");
  const next = get("newsletter-next");
  const zoom = get("newsletter-zoom");
  const turnLeft = get("newsletter-turn-left");
  const turnRight = get("newsletter-turn-right");
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const rustle = paperSound();
  const buttons = new Map();
  let issue;
  let spreads = [];
  let index = 0;
  let turn;
  let afterClose;

  function pageImage(book, leaf, reportErrors = false, defer = false) {
    if (!leaf) return;
    const image = document.createElement("img");
    const source = newsletterPage(book, leaf.page).href;
    if (defer) image.dataset.deferredSrc = source;
    else image.src = source;
    image.alt = leaf.half ? `${book.title}, sheet ${leaf.page}, ${leaf.half} side` :
      `${book.title}, page ${leaf.page}`;
    if (leaf.half) image.dataset.half = leaf.half;
    image.decoding = "async";
    if (reportErrors) image.addEventListener("error", () => {
      if (image.isConnected) pageError.textContent = "A page could not be loaded. Reopen the book to try again.";
    });
    return image;
  }

  const binding = document.createElement("div");
  binding.className = "book-spiral";
  binding.setAttribute("aria-hidden", "true");
  for (let ring = 0; ring < 9; ring++) binding.append(document.createElement("span"));
  stage.append(binding);
  const orderedBooks = [
    ...featuredNewsletters.map(id => newsletterIssues.find(book => book.id === id)),
    ...newsletterIssues.filter(book => !featuredNewsletters.includes(book.id)),
  ];
  for (const book of orderedBooks) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "newsletter-book-choice";
    const cover = document.createElement("span");
    cover.className = "shelf-cover";
    const image = pageImage(book, bookSpreads(book)[0].right, false, true);
    image.alt = "";
    image.loading = "lazy";
    cover.append(image);
    const name = document.createElement("strong");
    name.textContent = book.title;
    const featured = featuredNewsletters.indexOf(book.id);
    if (featured >= 0) {
      const badge = document.createElement("span");
      badge.className = "newsletter-featured";
      badge.textContent = `Gallery ${String(featured + 1).padStart(2, "0")}`;
      button.append(badge);
    }
    const author = document.createElement("span");
    author.className = "shelf-author";
    author.textContent = book.author;
    button.append(cover, name, author);
    button.addEventListener("click", () => selectBook(book));
    buttons.set(book.id, button);
    shelf.append(button);
  }

  function paint(face, leaf) {
    const image = pageImage(issue, leaf, true);
    face.replaceChildren(...(image ? [image] : []));
  }

  function endTurn() {
    if (!turn) return;
    const { animation, leaf } = turn;
    turn = undefined;
    animation.cancel();
    leaf.remove();
  }

  function render() {
    const spread = spreads[index];
    paint(left, spread.left);
    paint(right, spread.right);
    stage.classList.toggle("is-closed", Boolean(spread.closed));
    previous.disabled = turnLeft.disabled = index === 0;
    next.disabled = turnRight.disabled = index === spreads.length - 1;
    next.textContent = spread.closed ? "Open book" : "Next →";
    next.setAttribute("aria-label", spread.closed ? "Open book" : "Next pages");
    turnRight.setAttribute("aria-label", spread.closed ? "Open cover" : "Turn right page");
    previous.textContent = index === 1 ? "Close cover" : "← Previous";
    const start = spread.left?.page;
    const end = spread.right?.page;
    pageStatus.textContent = spread.closed ? "Front cover" :
      (start && end && start !== end) ? `Pages ${start}–${end} of ${issue.pageCount}` :
      `${issue.aspect > 1 ? "Spread" : "Page"} ${start ?? end} of ${issue.pageCount}`;
    for (const neighbour of [spreads[index + 1], spreads[index - 1]]) {
      for (const leaf of [neighbour?.left, neighbour?.right]) {
        if (leaf) {
          const image = new Image();
          image.src = newsletterPage(issue, leaf.page).href;
        }
      }
    }
  }

  function showDetails(show) {
    details.hidden = !show;
    info.setAttribute("aria-expanded", String(show));
  }

  function showShelf(moveFocus) {
    for (const image of shelf.querySelectorAll("img[data-deferred-src]")) {
      image.src = image.dataset.deferredSrc;
      delete image.dataset.deferredSrc;
    }
    endTurn();
    dialog.dataset.view = "shelf";
    info.hidden = true;
    showDetails(false);
    title.textContent = "Choose a newsletter";
    credit.textContent = "";
    caption.textContent = "";
    shelf.hidden = false;
    reading.hidden = true;
    choose.hidden = true;
    if (moveFocus) (buttons.get(issue?.id) ?? buttons.values().next().value)?.focus();
  }

  function selectBook(book, moveFocus = true, start = 0) {
    endTurn();
    dialog.dataset.view = "reading";
    info.hidden = false;
    showDetails(false);
    issue = book;
    spreads = bookSpreads(book);
    index = Math.max(0, Math.min(start, spreads.length - 1));
    title.textContent = book.title;
    credit.textContent = `Created by ${book.author}`;
    caption.textContent = book.caption;
    shelf.hidden = true;
    reading.hidden = false;
    choose.hidden = false;
    zoom.setAttribute("aria-pressed", "false");
    well.classList.remove("is-zoomed");
    well.scrollTo(0, 0);
    pageError.textContent = "";
    render();
    if (moveFocus) (next.disabled ? previous : next).focus();
  }

  function turnPage(direction) {
    const target = index + direction;
    if (turn || target < 0 || target >= spreads.length) return;
    const focused = document.activeElement;
    const from = spreads[index];
    const to = spreads[target];
    pageError.textContent = "";
    if (soundEnabled()) rustle();

    function finish() {
      index = target;
      render();
      if ((focused === previous || focused === turnLeft) && previous.disabled) next.focus();
      if ((focused === next || focused === turnRight) && next.disabled) previous.focus();
    }

    if (quiet.matches || !stage.animate) {
      finish();
      return;
    }

    const forward = direction > 0;
    const leaf = document.createElement("div");
    leaf.className = `book-turn ${forward ? "turn-next" : "turn-previous"}${from.closed || to.closed ? " turn-cover" : ""}`;
    leaf.setAttribute("aria-hidden", "true");
    const front = document.createElement("div");
    const back = document.createElement("div");
    front.className = "book-turn-front";
    back.className = "book-turn-back";
    paint(front, forward ? from.right : from.left);
    paint(back, forward ? to.left : to.right);
    paint(left, forward ? from.left : to.left);
    paint(right, forward ? to.right : from.right);
    leaf.append(front, back);
    stage.append(leaf);
    if (from.closed) stage.classList.remove("is-closed");
    const angle = forward ? -1 : 1;
    const animation = leaf.animate([
      { transform: "rotateY(0deg)" },
      { transform: `rotateY(${angle * 84}deg) skewY(${angle * 3}deg)`, offset: .52 },
      { transform: `rotateY(${angle * 180}deg)` },
    ], { duration: from.closed || to.closed ? 780 : 660, easing: "cubic-bezier(.35,.06,.28,1)", fill: "forwards" });
    turn = { animation, leaf };
    animation.finished.then(() => {
      if (turn?.animation !== animation) return;
      endTurn();
      finish();
    }).catch(() => {});
  }

  choose.addEventListener("click", () => showShelf(true));
  info.addEventListener("click", () => showDetails(details.hidden));
  previous.addEventListener("click", () => turnPage(-1));
  next.addEventListener("click", () => turnPage(1));
  turnLeft.addEventListener("click", () => turnPage(-1));
  turnRight.addEventListener("click", () => turnPage(1));
  zoom.addEventListener("click", () => {
    zoom.setAttribute("aria-pressed", String(well.classList.toggle("is-zoomed")));
    well.scrollTo(0, 0);
  });
  dialog.addEventListener("keydown", event => {
    if (reading.hidden || well.classList.contains("is-zoomed")) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      turnPage(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  dialog.addEventListener("close", () => {
    endTurn();
    left.replaceChildren();
    right.replaceChildren();
    const callback = afterClose;
    afterClose = undefined;
    callback?.(dialog.dataset.view === "reading" ? issue?.id : undefined, index);
  });

  return (id, onClose, start = 0) => {
    afterClose = onClose;
    issue = newsletterIssues.find(book => book.id === id);
    if (issue) selectBook(issue, false, start);
    else showShelf(false);
    dialog.showModal();
    if (issue) (next.disabled ? previous : next).focus();
  };
}
