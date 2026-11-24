// DEFRAG.EXE: sorts the desktop icons into columns by what they are.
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
  const undoButton = document.getElementById("defrag-undo");

  let blocks = [];
  let next = 0;
  let timer = null;
  let savedStyles = [];
  let savedSpots = [];

  const rank = block => block.kind === "empty" ? KINDS.length : KINDS.indexOf(block.kind);

  function fragment() {
    blocks = icons.map(icon => ({ kind: icon.dataset.kind, label: icon.querySelector(".label").textContent }));
    while (blocks.length < 47) blocks.push({ kind: "empty" });
    for (let i = blocks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
    }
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
    arrangeIcons();
    undoButton.disabled = false;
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

  function arrangeIcons() {
    savedStyles = icons.map(icon => icon.style.cssText);
    savedSpots = icons.map(icon => icon.getBoundingClientRect());
    const targets = [];
    desk.classList.add("defragged");
    // columns of 80px rows; a group that doesn't fit wraps into a second column
    const rowsThatFit = Math.max(1, Math.floor((desk.clientHeight - 30) / 80));
    let x = 150;

    KINDS.forEach((kind, column) => {
      const head = document.createElement("div");
      head.className = "defrag-head";
      head.textContent = TITLES[column];
      head.style.left = x + "px";
      desk.append(head);

      const group = icons.filter(icon => icon.dataset.kind === kind);
      group.forEach((icon, i) => {
        const subColumn = Math.floor(i / rowsThatFit);
        const row = i % rowsThatFit;
        targets.push({ icon, x: x + subColumn * 92, y: 26 + row * 80 });
        icon.style.order = column + 1;
      });
      x += Math.max(Math.ceil(group.length / rowsThatFit) * 92, 120) + 24;
    });
    fly(targets);
  }

  function undo() {
    const targets = icons.map((icon, i) => ({ icon, x: savedSpots[i].left, y: savedSpots[i].top }));
    fly(targets, () => icons.forEach((icon, i) => { icon.style.cssText = savedStyles[i]; }));
    desk.querySelectorAll(".defrag-head").forEach(head => head.remove());
    desk.classList.remove("defragged");
    bar.style.width = "0";
    status.textContent = "Ready. Mateo (C:) is badly fragmented again.";
    undoButton.disabled = true;
    startButton.disabled = false;
    fragment();
  }

  startButton.addEventListener("click", () => {
    startButton.disabled = true;
    timer = setInterval(step, 120);
  });
  undoButton.addEventListener("click", undo);
  fragment();
})();
