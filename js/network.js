// Network Neighborhood: every logo on the desktop, grouped by how it relates to Mateo.
// It is built from the desktop icons themselves (data-net, data-via, data-diz), so it can't disagree with them.
(() => {
  const GROUPS = {
    work: "WORK-AT",
    "built-with": "BUILT-WITH",
    won: "WON-AT",
    studied: "STUDIED-AT",
    "ran-on": "RAN-ON",
    "wrote-about": "WROTE-ABOUT-ME",
    nearby: "NOT-MINE-BUT-NEARBY",
  };
  const list = document.getElementById("net-list");
  const log = document.getElementById("net-log");
  const icons = [...document.querySelectorAll(".shortcut[data-net]")];
  let typing = null;

  for (const [group, title] of Object.entries(GROUPS)) {
    const heading = document.createElement("h3");
    const row = document.createElement("div");
    heading.textContent = title;
    row.className = "net-group";
    for (const icon of icons.filter(icon => icon.dataset.net === group)) {
      const host = new URL(icon.href).hostname.replace(/^www\./, "");
      const button = document.createElement("button");
      button.className = "net-host";
      button.innerHTML = `<img src="${icon.querySelector("img").getAttribute("src")}" alt="">`;
      button.append(icon.querySelector(".label").textContent);
      button.title = host;
      button.addEventListener("click", () => ping(icon, host));
      row.append(button);
    }
    list.append(heading, row);
  }

  // "ping" a logo: the reply is the icon's own FILE_ID.DIZ card, typed out line by line
  function ping(icon, host) {
    const relation = icon.dataset.diz.split("\n").slice(1).join(" ");
    const lines = [
      `C:\\> ping ${host}`,
      `Reply from ${host}: ${relation}`,
      icon.dataset.via ? `1 hop away (via ${icon.dataset.via})` : "0 hops: direct",
      "Packets: Sent = 1, Received = 1, Lost = 0 (0% loss)",
    ];
    clearInterval(typing);
    log.textContent = "";
    log.scrollIntoView({ block: "nearest" }); // on a phone the log is below the buttons
    let i = 0;
    typing = setInterval(() => {
      log.textContent += lines[i++] + "\n";
      if (i === lines.length) clearInterval(typing);
    }, 300);
  }
})();
