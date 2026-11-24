// View > Hex: the Notepad shows the About's facts.txt as offset | hex | ASCII.
// Only the ASCII column can be edited. The jokes change; the results are read-only.
(() => {
  const PROTECTED = ["2nd of 1,350+", "€4,000/month", "2 weeks"];
  const notepad = document.getElementById("source");
  const title = notepad.querySelector(".title").firstChild;
  const button = document.getElementById("view-hex");
  const dump = document.getElementById("hex-view");
  const status = document.getElementById("source-status");
  const facts = document.getElementById("facts");
  const encoder = new TextEncoder();
  const textTitle = title.textContent;
  let lastGood = facts.textContent;

  const hex = (number, width) => number.toString(16).toUpperCase().padStart(width, "0");
  const bytesOf = text => encoder.encode(text);
  const rowLength = () => (innerWidth < 560 ? 8 : 16);

  // a newline is shown as ¶ so it can live inside a one-line text box
  const toAscii = text => text.replace(/\n/g, "¶");
  const fromAscii = text => text.replace(/¶/g, "\n");
  const hexOf = text => [...bytesOf(text)].map(b => hex(b, 2)).join(" ");

  function render() {
    const chars = [...lastGood];
    const size = rowLength();
    dump.innerHTML = "";
    for (let start = 0; start < chars.length; start += size) {
      const chunk = chars.slice(start, start + size).join("");
      const row = document.createElement("div");
      row.className = "hex-row";
      row.innerHTML = '<span class="off"></span><span class="hex"></span><input spellcheck="false" aria-label="ASCII">';
      row.querySelector(".off").textContent = hex(bytesOf(chars.slice(0, start).join("")).length, 4);
      row.querySelector(".hex").textContent = hexOf(chunk).padEnd(size * 3 - 1);
      row.querySelector("input").value = toAscii(chunk);
      row.querySelector("input").style.width = size + 1 + "ch";
      dump.append(row);
    }
    status.textContent = `facts.txt | ${bytesOf(lastGood).length} bytes | ASCII column is editable | results are read-only`;
  }

  function onEdit(e) {
    const text = fromAscii([...dump.querySelectorAll("input")].map(input => input.value).join(""));
    const broken = PROTECTED.find(fact => !text.includes(fact));
    if (broken) {
      const offset = bytesOf(lastGood.slice(0, lastGood.indexOf(broken))).length;
      showMessage("HEXEDIT", `CHECKSUM ERROR at 0x${hex(offset, 4)}\nThis value is read-only.\nIt actually happened.`, "x");
      render();
      return;
    }
    lastGood = text;
    facts.textContent = text; // the About window changes live
    syncFacts();
    e.target.previousElementSibling.textContent = hexOf(fromAscii(e.target.value)).padEnd(rowLength() * 3 - 1);
  }

  // other places that show a fact (data-fact="Favorite failure") follow facts.txt, so they never disagree
  function syncFacts() {
    for (const line of lastGood.split("\n")) {
      const [label, ...rest] = line.split(": ");
      document.querySelectorAll(`[data-fact="${CSS.escape(label)}"]`).forEach(el => { el.textContent = rest.join(": "); });
    }
  }

  function showHex(on) {
    notepad.classList.toggle("hex-mode", on);
    button.textContent = on ? "View: Text" : "View: Hex";
    if (on) {
      title.textContent = "facts.txt - Notepad [Hex] ";
      render();
    } else {
      title.textContent = textTitle;
      status.textContent = status.dataset.summary || "";
    }
  }

  button.addEventListener("click", () => showHex(!notepad.classList.contains("hex-mode")));
  dump.addEventListener("input", onEdit);
  dump.addEventListener("change", render); // after a row is edited, recompute the offsets
  document.querySelectorAll("[data-hex]").forEach(link => link.addEventListener("click", () => showHex(true)));
  document.querySelectorAll("[data-jump]").forEach(link => link.addEventListener("click", () => showHex(false)));
})();
