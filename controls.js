// Keep movement available in narrow desktop panels as well as on touch screens.
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const compact = matchMedia("(max-width:900px), (pointer:coarse)");
  const menu = byId("cam");
  const pad = byId("walkPad");
  const held = new Map();
  const ready = () => window.__ready && !window.__game.ui.open;
  function release(button) {
    if (!held.has(button)) return;
    clearTimeout(held.get(button));
    held.delete(button);
    window.__game.keys[button.dataset.walk] = false;
    button.classList.remove("held");
  }
  function releaseAll() {
    for (const button of held.keys()) release(button);
  }
  function move(button) {
    if (!ready()) return;
    release(button);
    held.set(button, null);
    button.classList.add("held");
    window.__game.keys[button.dataset.walk] = true;
  }
  for (const button of pad.querySelectorAll("[data-walk]")) {
    let start = 0;
    button.addEventListener("pointerdown", event => {
      if (event.button !== 0 || !ready()) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      start = performance.now();
      move(button);
    });
    button.addEventListener("pointerup", () => {
      if (!held.has(button)) return;
      // A tap still takes a small step, even if it falls between frames.
      const remaining = 150 - (performance.now() - start);
      if (remaining > 0) held.set(button, setTimeout(() => release(button), remaining));
      else release(button);
    });
    button.addEventListener("pointercancel", () => release(button));
    button.addEventListener("lostpointercapture", () => {
      if (held.get(button) === null) release(button);
    });
    button.addEventListener("click", event => {
      if (event.detail || !ready()) return;
      move(button);
      held.set(button, setTimeout(() => release(button), 180));
    });
    button.addEventListener("contextmenu", event => event.preventDefault());
  }
  window.addEventListener("blur", releaseAll);
  document.addEventListener("visibilitychange", releaseAll);
  byId("padUse").onclick = () => {
    if (!ready()) return;
    releaseAll();
    const key = byId("prompt").querySelector("kbd")?.textContent;
    if (key === "F") window.__game.actF();
    else window.__game.actE();
  };
  byId("padTours").onclick = () => {
    if (!ready()) return;
    releaseAll();
    byId("bTours").click();
  };
  const character = document.createElement("button");
  character.textContent = "Choose character";
  character.onclick = () => byId("bChar").click();
  menu.prepend(character);
  menu.addEventListener("click", event => {
    if (compact.matches && event.target.closest("button") && menu.classList.contains("open")) {
      byId("camTog").click();
    }
  });
  // The era switch and clip button are added after the scene loads.
  function arrange() {
    releaseAll();
    character.hidden = !compact.matches;
    const parent = compact.matches ? menu : document.body;
    for (const id of ["touch", "eraSw", "nearbyClips"]) {
      const control = byId(id);
      if (control && control.parentNode !== parent) parent.appendChild(control);
    }
  }
  compact.addEventListener("change", arrange);
  const observer = new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) {
      if (node.id === "eraSw" || node.id === "nearbyClips") return arrange();
    }
  });
  observer.observe(document.body, {childList:true});
  arrange();
})();
