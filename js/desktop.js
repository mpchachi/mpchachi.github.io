// The desktop itself: drag icons and windows, draw the blue selection box,
// and the Shut Down dialog with its POST screen and MS-DOS mode.
const lasso = document.getElementById("lasso");
let lassoStart = null;
let drag = null;
let justDragged = false;
let topZ = 10;

document.addEventListener("mousedown", e => {
  justDragged = false;
  const title = e.target.closest(".title");
  const icon = e.target.closest(".shortcut");
  const note = e.target.closest(".note");

  if (title && !e.target.closest(".x")) {
    startDrag(e, [title.parentElement]);
  } else if (note && !e.target.closest("a")) {
    startDrag(e, [note]);
  } else if (icon) {
    if (!icon.classList.contains("sel")) clearSelection();
    icon.classList.add("sel");
    startDrag(e, [...document.querySelectorAll(".shortcut.sel")]);
  } else if (e.target === document.body || e.target.classList.contains("desk")) {
    lassoStart = { x: e.clientX, y: e.clientY };
    e.preventDefault();
    drawLasso(e);
  }
});

document.addEventListener("mousemove", e => {
  if (drag) moveDrag(e);
  else if (lassoStart) drawLasso(e);
});

document.addEventListener("mouseup", () => {
  lassoStart = null;
  lasso.style.display = "none";
  if (drag) justDragged = drag.moved;
  drag = null;
});

// a drag should not count as a click on the link
document.addEventListener("click", e => {
  if (justDragged) e.preventDefault();
}, true);

function startDrag(e, elements) {
  e.preventDefault();
  drag = {
    x: e.clientX,
    y: e.clientY,
    moved: false,
    items: elements.map(el => ({ el, ...pin(el) })),
  };
}

function moveDrag(e) {
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
  for (const item of drag.items) {
    item.el.style.left = item.left + dx + "px";
    item.el.style.top = item.top + dy + "px";
  }
}

// take an element out of the layout so it can be moved freely
function pin(el) {
  const r = el.getBoundingClientRect();
  Object.assign(el.style, {
    position: "fixed", margin: "0", right: "auto", bottom: "auto",
    left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px",
    zIndex: ++topZ,
  });
  return { left: r.left, top: r.top };
}


function clearSelection() {
  document.querySelectorAll(".sel").forEach(i => i.classList.remove("sel"));
}

function drawLasso(e) {
  const left = Math.min(lassoStart.x, e.clientX), top = Math.min(lassoStart.y, e.clientY);
  const right = Math.max(lassoStart.x, e.clientX), bottom = Math.max(lassoStart.y, e.clientY);
  Object.assign(lasso.style, { display: "block", left: left + "px", top: top + "px", width: right - left + "px", height: bottom - top + "px" });
  for (const icon of document.querySelectorAll(".shortcut")) {
    const r = icon.getBoundingClientRect();
    icon.classList.toggle("sel", r.left < right && r.right > left && r.top < bottom && r.bottom > top);
  }
}

document.getElementById("shutdown-form").addEventListener("submit", e => {
  e.preventDefault();
  location.hash = e.target.mode.value;
});

// the POST screen lasts 3 seconds, then back to the desktop (DEL opens About)
function bootIfRestarting() {
  if (location.hash !== "#post") return;
  setTimeout(() => { if (location.hash === "#post") location.hash = ""; }, 3000);
}
window.addEventListener("hashchange", bootIfRestarting);
bootIfRestarting();

// the browser tab shows where you are, as a DOS path, always after Mateo's name
const TAB_TITLES = {
  about: "C:\\MATEO\\ABOUT.HTM",
  projects: "TASKMGR.EXE",
  gesto: "GESTO.EXE",
  "ucm-mcp": "UCM_MCP.EXE",
  photos: "C:\\MATEO\\PHOTOS",
  press: "C:\\MATEO\\PRESS.TXT",
  contact: "C:\\MATEO\\CONTACT",
  trash: "C:\\RECYCLED\\GLOVE_V1.EXE",
  site: "C:\\MATEO\\README.TXT",
  defrag: "DEFRAG.EXE",
  network: "NETWORK NEIGHBORHOOD",
  source: "NOTEPAD.EXE C:\\MATEO\\INDEX.HTML",
  mirror: "MIRROR.EXE",
  shutdown: "Shut Down Windows",
  off: "It's now safe to turn off your computer",
  post: "BIOS",
  dos: "MS-DOS Prompt",
};

function updateTitle() {
  const place = window.mirrorProgram && window.mirrorProgram.isOn()
    ? "mirror.exe is still watching you"
    : TAB_TITLES[location.hash.slice(1)] || "mateo.exe";
  document.title = "Mateo Pérez Guzmán · " + place;
}
window.addEventListener("hashchange", updateTitle);
updateTitle();

document.addEventListener("keydown", e => {
  if (location.hash === "#post" && e.key === "Delete") location.hash = "about";
  if (location.hash === "#dos" && e.key === "Escape") location.hash = "";
});
