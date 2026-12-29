// Keep startup controls responsive while the independent character packages load.
(() => {
  "use strict";
  const msg = document.getElementById("loadmsg");
  const recovery = document.getElementById("recovery");
  const lite = new URLSearchParams(location.search).get("lite") === "1";
  const retry = document.getElementById("retryGame");
  const minimal = document.getElementById("liteGame");
  const launch = light => {
    const url = new URL(location.href);
    if (light) url.searchParams.set("lite", "1");
    else url.searchParams.delete("lite");
    url.searchParams.set("restart", Date.now());
    location.replace(url);
  };
  retry.onclick = () => launch(false);
  minimal.onclick = () => launch(true);
  // Accept a single Play request during download, without starting the
  // simulation until the avatar and the selected starting point are ready.
  const queue = document.getElementById("queuePlay");
  const play = document.getElementById("play");
  let queued = false;
  queue.onclick = () => {
    queued = !queued;
    queue.textContent = queued ? "Starting when ready · Cancel" : "Play when ready";
    queue.setAttribute("aria-pressed",String(queued));
  };
  window.addEventListener("armenia-ready", () => {
    queue.hidden = true;
    if (failure) return;
    if (queued && document.getElementById("start").classList.contains("on")) play.click();
    else if (document.activeElement === document.body) play.focus();
  }, { once:true });

  const packages = lite ? ["anim", "am", "af"] : ["anim", "am", "af", "me", "cop"];
  const blob = key => window.MDL?.[key];
  let finished = 0, failure = "";
  function status() {
    if (failure || window.__ready) return;
    msg.textContent = "Loading people and movement · " + finished + " of " + packages.length;
  }
  function showProblem(message) {
    failure = message;
    queue.hidden = true;
    recovery.hidden = false;
    msg.textContent = message;
  }
  function request(key, attempt) {
    return new Promise(resolve => {
      const s = document.createElement("script");
      let timer;
      function settle() {
        clearTimeout(timer);
        s.onload = s.onerror = null;
        s.remove();
        const data = blob(key);
        resolve(typeof data === "string" && data.startsWith("Z2xURg") && data.length > 1000);
      }
      s.async = true;
      s.onload = s.onerror = settle;
      const file = key === "anim" && !attempt ? "motion" : key;
      s.src = "models/" + file + ".js?v=2" + (attempt ? "&retry=" + Date.now() : "");
      timer = setTimeout(settle, 24000);
      document.head.appendChild(s);
    });
  }
  const jobs = packages.map(async key => {
    if (!await request(key, 0) && !await request(key, 1)) console.warn("Model unavailable", key);
    finished++;
    status();
  });
  status();
  window.__peopleReady = Promise.all(jobs).then(() => {
    if (!failure) msg.textContent = "Preparing the characters…";
  });
  window.__lightGraphics = lite;
  const watch = setInterval(() => {
    if (window.__ready) {
      clearInterval(watch);
      if (failure) return;
      recovery.hidden = true;
      if (lite) msg.textContent = "Ready · Light graphics";
      return;
    }
    if (/^The character models|^Could not start/.test(msg.textContent)) {
      queue.hidden = true;
      recovery.hidden = false;
    }
    if (performance.now() > 16000) recovery.hidden = false;
  }, 400);
  window.addEventListener("error", event => {
    if (window.__ready) return;
    if (/creating WebGL|WebGL 2|WebGL2/i.test(event.message || "")) {
      showProblem("3D graphics are unavailable. Open this page in Chrome or Edge with graphics acceleration enabled.");
    } else if (event.target?.tagName === "SCRIPT" && /\/game\.js/.test(event.target.src)) {
      showProblem("The game download was interrupted. Please retry.");
    }
  }, true);
  document.getElementById("c").addEventListener("webglcontextlost", e => {
    e.preventDefault();
    document.getElementById("start").classList.add("on");
    document.getElementById("play").disabled = true;
    showProblem("The browser ran out of graphics resources. Try light graphics.");
  });
})();
