// glove_v1.exe: the glove, told as a 1998 crash.
// Setup freezes at 73%, Dr. Watson explains why, Device Manager shows what replaced it.
(() => {
  const setup = document.getElementById("glove-setup");
  const crash = document.getElementById("glove-crash");
  const devmgr = document.getElementById("devmgr");
  const bar = document.getElementById("glove-bar");
  const driverStatus = document.getElementById("driver-status");

  function runGlove() {
    let percent = 0;
    bar.style.width = "0";
    crash.classList.remove("open");
    setup.classList.add("open");
    const calibrating = setInterval(() => {
      percent = Math.min(73, percent + 7);
      bar.style.width = percent + "%";
      if (percent === 73) {
        clearInterval(calibrating);
        setTimeout(() => {
          setup.classList.remove("open");
          crash.querySelector("details").open = false;
          crash.classList.add("open");
        }, 900); // it hangs at 73% for a moment, then dies
      }
    }, 120);
  }

  function updateDriver() {
    driverStatus.textContent = "Searching for a better driver...";
    setTimeout(() => {
      driverStatus.textContent = "Found one: a plain webcam. See mirror.exe.";
      const mirrorIcon = document.querySelector('.shortcut[href="#mirror"]');
      if (!mirrorIcon.querySelector(".badge")) mirrorIcon.insertAdjacentHTML("beforeend", '<span class="badge">NEW!</span>');
    }, 1500);
  }

  document.getElementById("glove-run").addEventListener("click", runGlove);
  document.getElementById("glove-empty").addEventListener("click", () => {
    showMessage("Recycle Bin", "Cannot delete glove_v1.exe:\nit is still teaching us something.", "x");
  });
  document.getElementById("open-devmgr").addEventListener("click", () => {
    crash.classList.remove("open");
    devmgr.classList.add("open");
  });
  document.getElementById("update-driver").addEventListener("click", updateDriver);
  document.getElementById("test-webcam").addEventListener("click", () => {
    devmgr.classList.remove("open");
    location.hash = "mirror";
  });
})();
