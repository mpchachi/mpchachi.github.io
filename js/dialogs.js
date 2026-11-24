// Message boxes and dialogs, shared by every program.
// A dialog is visible while it has the class "open"; any button with data-close hides its dialog.

// icon: "!" warning (default), "x" error, "i" information
function showMessage(title, text, icon = "!") {
  const iconBox = document.getElementById("msg-icon");
  document.getElementById("msg-title").textContent = title;
  document.getElementById("msg-text").textContent = text;
  iconBox.className = { x: "msg-icon stop", i: "msg-icon info" }[icon] || "msg-icon";
  iconBox.textContent = icon;
  document.getElementById("msgbox").classList.add("open");
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => button.closest(".dialog").classList.remove("open"));
});
