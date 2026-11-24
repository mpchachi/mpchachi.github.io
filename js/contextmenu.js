// Right click on a desktop icon (or a long press on a phone): a Win98 menu with Open and Properties.
// Properties shows the icon's FILE_ID.DIZ card, so it can be read without a mouse to hover with.
(() => {
  const menu = document.getElementById("ctxmenu");
  let icon = null;

  const close = () => menu.classList.remove("open");

  document.addEventListener("contextmenu", e => {
    icon = e.target.closest(".shortcut");
    if (!icon) return; // anywhere else, the browser's normal menu
    e.preventDefault();
    menu.style.left = Math.min(e.clientX, innerWidth - 150) + "px";
    menu.style.top = Math.min(e.clientY, innerHeight - 70) + "px";
    menu.classList.add("open");
    document.getElementById("ctx-open").focus();
  });

  document.addEventListener("click", e => { if (!menu.contains(e.target)) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  document.getElementById("ctx-open").addEventListener("click", () => {
    close();
    icon.click();
  });
  document.getElementById("ctx-props").addEventListener("click", () => {
    close();
    const name = icon.querySelector(".label").textContent;
    showMessage(name + " Properties", icon.dataset.diz || name, "i");
  });
})();
