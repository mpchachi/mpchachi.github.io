// mirror.exe: your webcam as green ASCII.
// Every frame is drawn into a tiny canvas and turned into text right here, in this page.
(() => {
  const RAMP = " .:-=+*#%@";
  const COLUMNS = 80;
  const ROWS = 40;
  const MOVEMENT = 60;     // how much a cell must change (0-765) to count as movement
  const MIN_MOVING = 8;    // fewer moving cells than this = noise, no "+"
  const win = document.getElementById("mirror-win");
  const screen = document.getElementById("mirror-screen");
  const status = document.getElementById("mirror-status");
  const requestLog = document.getElementById("mirror-requests");
  const video = document.createElement("video");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  canvas.width = COLUMNS;
  canvas.height = ROWS;
  video.muted = true;
  video.playsInline = true;

  let stream = null;
  let frames = 0;
  let previous = null;
  let cameraOnAt = 0;

  async function start() {
    location.hash = "";
    win.classList.add("open");
    screen.textContent = "";
    status.textContent = "Waiting for the camera...";
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
    } catch (err) {
      status.textContent = "No camera (" + err.name + "). Nothing was recorded.";
      return;
    }
    frames = 0;
    previous = null;
    cameraOnAt = performance.now();
    video.srcObject = stream;
    await video.play();
    updateTitle(); // the tab now says "mirror.exe is still watching you"
    requestAnimationFrame(draw);
  }

  // what this page has downloaded since the camera went on, as the browser reports it
  function requestsSinceCameraOn() {
    return performance.getEntriesByType("resource").filter(entry => entry.startTime > cameraOnAt);
  }

  function draw() {
    if (!stream) return;
    ctx.save();
    ctx.scale(-1, 1); // flip it, so it behaves like a mirror
    ctx.drawImage(video, -COLUMNS, 0, COLUMNS, ROWS);
    ctx.restore();

    const pixels = ctx.getImageData(0, 0, COLUMNS, ROWS).data;
    const brightness = [];
    for (let i = 0; i < pixels.length; i += 4) brightness.push(pixels[i] + pixels[i + 1] + pixels[i + 2]);

    // stretch the contrast, so a dark laptop webcam still gives a clear picture
    const darkest = Math.min(...brightness);
    const range = Math.max(...brightness) - darkest || 1;
    const chars = brightness.map(value => RAMP[Math.min(RAMP.length - 1, Math.floor((value - darkest) / range * RAMP.length))]);

    // centre of movement: the average position of the cells that changed since the last frame
    if (previous) {
      let moving = 0, sumX = 0, sumY = 0;
      brightness.forEach((value, i) => {
        if (Math.abs(value - previous[i]) > MOVEMENT) {
          moving++;
          sumX += i % COLUMNS;
          sumY += Math.floor(i / COLUMNS);
        }
      });
      // the ramp also uses "+", so the real cross is drawn white to tell them apart
      if (moving >= MIN_MOVING) chars[Math.round(sumY / moving) * COLUMNS + Math.round(sumX / moving)] = '<b class="cross">+</b>';
    }
    previous = brightness;

    let html = "";
    for (let row = 0; row < ROWS; row++) html += chars.slice(row * COLUMNS, (row + 1) * COLUMNS).join("") + "\n";
    screen.innerHTML = html; // only characters from RAMP and the cross above, nothing from outside

    frames++;
    if (frames % 15 === 1) {
      const network = navigator.onLine ? "" : " | wifi off, still watching";
      status.textContent = `frames: ${frames} | network requests since camera on: ${requestsSinceCameraOn().length} (Resource Timing)${network}`;
    }
    requestAnimationFrame(draw);
  }

  function stop() {
    if (!stream) return false;
    stream.getTracks().forEach(track => track.stop());
    stream = null;
    screen.textContent = "kill -9 4096: all tracks stopped";
    status.textContent = "camera off";
    updateTitle();
    return true;
  }

  function showRequests() {
    const names = requestsSinceCameraOn().map(entry => "GET " + entry.name);
    requestLog.textContent = names.length ? names.join("\n") : "No requests since the camera went on.";
    requestLog.hidden = false;
  }

  function saveYouTxt() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([screen.textContent], { type: "text/plain" }));
    link.download = "you.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  document.getElementById("mirror-allow").addEventListener("click", start);
  document.getElementById("mirror-show").addEventListener("click", showRequests);
  document.getElementById("mirror-save").addEventListener("click", saveYouTxt);
  document.getElementById("mirror-close").addEventListener("click", () => {
    stop();
    setTimeout(() => win.classList.remove("open"), 1200);
  });

  // the Task Manager uses these for its Applications tab and End Task
  window.mirrorProgram = { stop, isOn: () => stream !== null };
})();
