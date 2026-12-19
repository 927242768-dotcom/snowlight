(() => {
  "use strict";

  const find = (id) => document.getElementById(id);
  const stage = find("experience");
  const greeting = find("greeting");
  const mainGift = find("open-gift");
  const sceneGift = find("scene-gift");
  const snowButton = find("snow");
  const musicButton = find("music");
  const music = find("soundtrack");
  const letter = find("letter");
  const close = find("close-letter");
  const toast = find("toast");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let scene;
  let giftOpening = false;
  let lastFocus = mainGift;
  let toastTimer;

  music.volume = .75;

  function syncMusic() {
    const playing = !music.paused;
    musicButton.setAttribute("aria-pressed", String(playing));
    musicButton.title = playing ? "暂停音乐" : "播放音乐";
  }

  music.addEventListener("play", syncMusic);
  music.addEventListener("pause", syncMusic);
  music.addEventListener("ended", syncMusic);
  musicButton.addEventListener("click", async () => {
    if (!music.paused) {
      music.pause();
      return;
    }
    try {
      await music.play();
    } catch (error) {
      if (error.name !== "AbortError") announce("音乐暂时无法播放");
    }
  });
  syncMusic();

  try {
    scene = new window.WinterScene(stage, greeting, sceneGift);
  } catch {
    stage.classList.add("is-still");
    stage.dataset.stage = "lit";
    snowButton.hidden = true;
    find("replay").hidden = true;
  }

  function announce(message) {
    clearTimeout(toastTimer);
    toast.hidden = false;
    toast.textContent = message;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2700);
  }

  let snowOn = !reducedMotion.matches;
  snowButton.setAttribute("aria-pressed", String(snowOn));
  snowButton.addEventListener("click", () => {
    snowOn = !snowOn;
    snowButton.setAttribute("aria-pressed", String(snowOn));
    if (scene) scene.setSnow(snowOn);
  });
  find("replay").addEventListener("click", () => {
    if (scene) scene.replay();
  });

  const isLetterOpen = () => letter.hasAttribute("open");
  function openLetter(event) {
    if (giftOpening || isLetterOpen()) return;
    giftOpening = true;
    lastFocus = event.currentTarget;
    if (scene) scene.giftBurst();

    setTimeout(() => {
      giftOpening = false;
      document.body.classList.add("has-letter");
      if (typeof letter.showModal === "function") {
        letter.showModal();
      } else {
        letter.classList.add("is-fallback");
        document.body.classList.add("has-fallback-letter");
        letter.setAttribute("role", "dialog");
        letter.setAttribute("aria-modal", "true");
        letter.setAttribute("open", "");
      }
      close.focus({ preventScroll: true });
    }, reducedMotion.matches || !scene ? 0 : 350);
  }

  function resetLetter() {
    document.body.classList.remove("has-letter", "has-fallback-letter");
    lastFocus.focus({ preventScroll: true });
  }

  function dismissLetter() {
    if (!isLetterOpen()) return;
    if (typeof letter.close === "function") {
      letter.close();
    } else {
      letter.removeAttribute("open");
      resetLetter();
    }
  }

  mainGift.addEventListener("click", openLetter);
  sceneGift.addEventListener("click", openLetter);
  close.addEventListener("click", dismissLetter);
  find("back-to-snow").addEventListener("click", dismissLetter);
  letter.addEventListener("close", resetLetter);
  letter.addEventListener("click", (event) => {
    if (event.target === letter) dismissLetter();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && letter.classList.contains("is-fallback")) {
      dismissLetter();
    }
  });

})();
