// DEFRAG.EXE: sorts the desktop icons into groups by what they are.
// The desktop starts sorted; "Make a mess" scatters it, and Start sorts it again.
// The coloured blocks are made from the icons' data-kind, so the data lives in one place.
(() => {
  const KINDS = ["built", "founded", "won", "lived", "press", "nearby"];
  const TITLES = ["BUILT", "FOUNDED", "WON", "STUDIED+LIVED", "PRESS", "NEARBY (not mine)"];
  const desk = document.querySelector(".desk");
  const icons = [...document.querySelectorAll(".shortcut[data-kind]")];
  const grid = document.getElementById("blocks");
  const bar = document.getElementById("defrag-bar");
  const status = document.getElementById("defrag-status");
  const startButton = document.getElementById("defrag-start");
  const messButton = document.getElementById("defrag-mess");

  let blocks = [];
  let next = 0;
  let timer = null;
  const messyStyles = icons.map(icon => icon.style.cssText);

  const rank = block => block.kind === "empty" ? KINDS.length : KINDS.indexOf(block.kind);

  function fillBlocks() {
    blocks = icons.map(icon => ({ kind: icon.dataset.kind, label: icon.querySelector(".label").textContent }));
    while (blocks.length < 47) blocks.push({ kind: "empty" });
    blocks.sort((a, b) => rank(a) - rank(b));
  }

  function shuffleBlocks() {
    for (let i = blocks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
    }
  }

  function addGlove() {
    blocks.splice(Math.floor(Math.random() * blocks.length), 0, { kind: "glove" });
    next = 0;
    draw();
  }

  function draw() {
    grid.innerHTML = blocks.map(block => block.kind === "glove"
      ? '<span class="k-glove">x</span>'
      : `<span class="k-${block.kind}"></span>`).join("");
  }

  // one step of a selection sort; the glove block is never moved
  function step() {
    while (blocks[next].kind === "glove") next++;
    let best = next;
    for (let i = next + 1; i < blocks.length; i++) {
      if (blocks[i].kind !== "glove" && rank(blocks[i]) < rank(blocks[best])) best = i;
    }
    if (blocks[best].kind === "empty") return finish();

    [blocks[next], blocks[best]] = [blocks[best], blocks[next]];
    const moving = blocks[next++];
    const percent = Math.round(blocks.slice(0, next).filter(b => b.label).length / icons.length * 100);
    draw();
    bar.style.width = percent + "%";
    status.textContent = `Moving ${moving.label}... ${percent}% complete`;
  }

  function finish() {
    clearInterval(timer);
    bar.style.width = "100%";
    status.textContent = "Done. Defrag skipped 1 file: glove_v1.exe";
    fly(sortedSpots());
    messButton.disabled = false;
  }

  // move icons to their targets in 10 choppy steps, like a 1998 PC would
  function fly(targets, done) {
    const starts = targets.map(t => t.icon.getBoundingClientRect());
    let frame = 0;
    const flight = setInterval(() => {
      const k = ++frame / 10;
      targets.forEach((t, i) => {
        t.icon.style.left = starts[i].left + (t.x - starts[i].left) * k + "px";
        t.icon.style.top = starts[i].top + (t.y - starts[i].top) * k + "px";
      });
      if (frame === 10) {
        clearInterval(flight);
        if (done) done();
      }
    }, 60);
  }

  // groups go left to right, next to the note, and wrap when they don't fit
  function sortedSpots() {
    const left = desk.clientWidth * 0.12 + 290;
    const perRow = Math.max(1, Math.floor((desk.clientWidth - left) / 92));
    const targets = [];
    let x = left, y = 14, rowHeight = 0;
    removeHeads();

    KINDS.forEach((kind, i) => {
      const group = icons.filter(icon => icon.dataset.kind === kind);
      const width = Math.min(group.length, perRow) * 92;
      if (x > left && x + width > desk.clientWidth) {
        x = left;
        y += rowHeight;
        rowHeight = 0;
      }
      addHead(TITLES[i], x, y, i * 2 + 1);
      group.forEach((icon, n) => {
        targets.push({ icon, x: x + (n % perRow) * 92, y: y + 24 + Math.floor(n / perRow) * 84 });
        icon.style.order = i * 2 + 2;
      });
      x += width + 24;
      rowHeight = Math.max(rowHeight, 40 + Math.ceil(group.length / perRow) * 84);
    });
    return targets;
  }

  function addHead(title, x, y, order) {
    const head = document.createElement("div");
    head.className = "defrag-head";
    head.textContent = title;
    Object.assign(head.style, { left: x + "px", top: y + "px", order });
    desk.append(head);
  }

  function removeHeads() {
    desk.querySelectorAll(".defrag-head").forEach(head => head.remove());
  }

  function placeSorted() {
    sortedSpots().forEach(({ icon, x, y }) => {
      icon.style.left = x + "px";
      icon.style.top = y + "px";
    });
  }

  function messySpots() {
    return icons.map((icon, i) => {
      const current = icon.style.cssText;
      icon.style.cssText = messyStyles[i];
      const { left, top } = icon.getBoundingClientRect();
      icon.style.cssText = current;
      return { icon, x: left, y: top };
    });
  }

  function makeMess() {
    fly(messySpots(), () => icons.forEach((icon, i) => { icon.style.cssText = messyStyles[i]; }));
    removeHeads();
    bar.style.width = "0";
    status.textContent = "Mateo (C:) is badly fragmented.";
    messButton.disabled = true;
    startButton.disabled = false;
    shuffleBlocks();
    draw();
  }

  startButton.addEventListener("click", () => {
    startButton.disabled = true;
    next = 0;
    timer = setInterval(step, 120);
  });
  messButton.addEventListener("click", makeMess);
  window.addEventListener("resize", () => { if (!messButton.disabled) placeSorted(); });

  fillBlocks();
  addGlove();
  placeSorted();
})();
