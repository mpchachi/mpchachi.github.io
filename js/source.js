// SOURCE.EXE: a Notepad that shows this page's real index.html, fetched from the server.
// Blocks are marked in the HTML with comments like <!-- @taskmgr --> so we can jump to them.
(() => {
  const view = document.getElementById("source-text");
  const status = document.getElementById("source-status");
  const goTo = document.getElementById("source-goto");
  let lines = null;
  let summary = "";
  let pendingJump = null;

  const escapeHtml = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  async function load() {
    try {
      const response = await fetch(location.pathname);
      const bytes = await response.arrayBuffer();
      lines = new TextDecoder().decode(bytes).split("\n").map(line => line.replace(/\r$/, ""));
      const width = String(lines.length).length;
      view.innerHTML = lines.map((line, i) =>
        `<span id="L${i + 1}"><span class="ln">${String(i + 1).padStart(width)}</span>  ${escapeHtml(line)}</span>`).join("\n");
      summary = `index.html | ${bytes.byteLength.toLocaleString("en")} bytes | ${lines.length} lines | hand-written | 0 frameworks | 0 build steps`;
      status.dataset.summary = summary; // View > Hex puts this back when it closes
      if (!view.closest(".hex-mode")) status.textContent = summary;
    } catch {
      view.textContent = "Cannot read index.html from here.\nOpen the site through a web server (http://...) to see its source.";
    }
  }

  // highlight from the marker comment down to the "</div>" that closes that window
  function jump(name) {
    if (!lines) return;
    view.querySelectorAll(".hl").forEach(line => line.classList.remove("hl"));
    if (!name) {
      view.parentElement.scrollTop = 0;
      if (!view.closest(".hex-mode")) status.textContent = summary;
      return;
    }
    const start = lines.findIndex(line => line === `<!-- @${name} -->`);
    if (start < 0) return;
    let end = start + 1;
    while (end < lines.length - 1 && lines[end] !== "</div>") end++;
    for (let i = start; i <= end; i++) document.getElementById("L" + (i + 1)).classList.add("hl");
    document.getElementById("L" + (start + 1)).scrollIntoView({ block: "start" });
    goTo.value = name;
    status.textContent = `${summary} | @${name}: lines ${start + 1}-${end + 1}`;
  }

  async function open() {
    if (!lines) await load();
    jump(pendingJump);
    pendingJump = null;
  }

  document.querySelectorAll("[data-jump]").forEach(link => {
    link.addEventListener("click", () => {
      pendingJump = link.dataset.jump;
      if (location.hash === "#source") open(); // already open: no hashchange will fire
    });
  });
  goTo.addEventListener("change", () => jump(goTo.value));
  window.addEventListener("hashchange", () => { if (location.hash === "#source") open(); });
  if (location.hash === "#source") open();
})();
