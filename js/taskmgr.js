// TASKMGR.EXE: Mateo's projects as a process list.
// Each row of the table holds its own data (data-general, data-deps, data-site).
(() => {
  const table = document.getElementById("processes");
  const props = document.getElementById("props");
  let picked = null;

  const END_MESSAGES = {
    "curiosity.exe": "Access is denied.\nThis is a critical system process.",
    "sleep.exe": "sleep.exe is not responding.",
    "galeo.exe": "galeo.exe already exited (0).\nNothing to end.",
    "prompt_cache.dll": "prompt_cache.dll saves about €4,000 a month.\nEnding it would cost money.",
    "ireland.sys": "ireland.sys is a system file.\nThree years in, it stays loaded.",
  };

  function pick(row) {
    if (picked) picked.classList.remove("picked");
    picked = row;
    row.classList.add("picked");
  }

  function showProperties(row) {
    const name = row.dataset.name;
    const site = document.getElementById("props-site");
    document.getElementById("props-title").textContent = name + " Properties";
    document.getElementById("props-name").textContent = name;
    document.getElementById("props-text").textContent = row.dataset.general;
    const deps = row.dataset.deps ? row.dataset.deps.split(", ").map(dep => "  -> " + dep).join("\n") : "  (none listed)";
    document.getElementById("props-list").textContent = name + "\n" + deps;
    site.hidden = !row.dataset.site;
    site.href = row.dataset.site || "#";
    document.getElementById("props-general").checked = true;
    props.classList.add("open");
  }

  function endProcess() {
    if (!picked) return showMessage("Task Manager", "Select a process first.");
    const name = picked.dataset.name;
    if (name === "glove_v1.exe") {
      location.hash = "trash";
    } else if (name === "curiosity.exe") {
      showMessage("Unable to Terminate Process", END_MESSAGES[name], "x");
    } else {
      showMessage("Task Manager", END_MESSAGES[name] || name + " is still running.\nMateo isn't done with it.");
    }
  }

  table.addEventListener("click", e => {
    const row = e.target.closest("tr[data-name]");
    if (row) pick(row);
  });
  table.addEventListener("dblclick", e => {
    const row = e.target.closest("tr[data-name]");
    if (row) showProperties(row);
  });
  document.getElementById("show-properties").addEventListener("click", () => {
    if (picked) showProperties(picked);
    else showMessage("Task Manager", "Select a process first.");
  });
  document.getElementById("end-process").addEventListener("click", endProcess);

  // Applications: the windows that are really open on this page, rebuilt every time you look
  const apps = document.getElementById("applications");
  const taskManager = document.getElementById("projects");
  let openApps = [];
  let pickedApp = null;
  let front = 9600; // above the program windows (9000), below message boxes (20000)

  const bringToFront = el => { el.style.zIndex = ++front; };

  function listApplications() {
    openApps = [{ name: "Windows Task Manager", el: taskManager }];
    document.querySelectorAll(".window.dialog.open:not(#props):not(#msgbox)").forEach(el => {
      openApps.push({ name: el.querySelector(".title").firstChild.textContent.trim(), el });
    });
    apps.innerHTML = "<tr><th>Task</th><th>Status</th></tr>";
    openApps.forEach((app, i) => {
      const row = apps.insertRow();
      row.dataset.index = i;
      row.insertCell().textContent = app.name;
      row.insertCell().textContent = app.el.id === "mirror-win" && window.mirrorProgram.isOn() ? "Running, camera on" : "Running";
    });
    pickedApp = null;
  }

  function endTask() {
    if (!pickedApp) return showMessage("Task Manager", "Select a task first.");
    const { el } = pickedApp;
    if (el === taskManager) {
      location.hash = "";
      return;
    }
    if (el.id === "mirror-win") window.mirrorProgram.stop();
    setTimeout(() => {
      el.classList.remove("open");
      listApplications();
    }, el.id === "mirror-win" ? 1200 : 0);
  }

  apps.addEventListener("click", e => {
    const row = e.target.closest("tr[data-index]");
    if (!row) return;
    apps.querySelectorAll(".picked").forEach(r => r.classList.remove("picked"));
    row.classList.add("picked");
    pickedApp = openApps[row.dataset.index];
  });
  document.getElementById("tm-apps").addEventListener("change", listApplications);
  document.getElementById("end-task").addEventListener("click", endTask);
  document.getElementById("switch-to").addEventListener("click", () => {
    if (pickedApp) bringToFront(pickedApp.el);
  });
  window.addEventListener("hashchange", () => {
    if (location.hash !== "#projects") return;
    bringToFront(taskManager);
    if (document.getElementById("tm-apps").checked) listApplications();
  });
})();
