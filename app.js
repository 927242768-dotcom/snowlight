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
  const shareInput = find("share-url");
  const fallback = find("copy-fallback");
  const letterStatus = find("letter-status");
  const toast = find("toast");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let scene;
  let giftOpening = false;
  let lastFocus = mainGift;
  let toastTimer;

  music.volume = .75;

  function syncMusic() {
    musicButton.setAttribute("aria-pressed", String(!music.paused));
    musicButton.title = music.paused ? "播放音乐" : "暂停音乐";
  }

  async function playMusic(showError = false) {
    try {
      await music.play();
    } catch (error) {
      if (showError && error.name !== "AbortError") announce("音乐暂时无法播放");
    }
    syncMusic();
  }

  function startMusicIfPaused() {
    if (music.autoplay && music.paused) playMusic();
  }

  function startWeChatMusic() {
    startMusicIfPaused();
    const bridge = window.WeixinJSBridge;
    if (!music.autoplay || !music.paused || typeof bridge?.invoke !== "function") return;

    try {
      // 在微信的原生回调中重新请求播放。
      bridge.invoke("getNetworkType", {}, startMusicIfPaused);
    } catch {
      // 微信接口不可用时，仍可通过页面交互播放。
    }
  }

  function stopAutomaticMusic() {
    music.autoplay = false;
    document.removeEventListener("click", startMusicIfPaused);
    document.removeEventListener("WeixinJSBridgeReady", startWeChatMusic);
  }

  music.addEventListener("play", syncMusic);
  music.addEventListener("pause", syncMusic);
  music.addEventListener("ended", syncMusic);
  music.addEventListener("playing", stopAutomaticMusic, { once: true });
  document.addEventListener("WeixinJSBridgeReady", startWeChatMusic, { once: true });
  document.addEventListener("click", startMusicIfPaused);
  musicButton.addEventListener("click", () => {
    stopAutomaticMusic();
    if (music.paused) {
      playMusic(true);
    } else {
      music.pause();
    }
  });
  syncMusic();
  startWeChatMusic();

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
      letterStatus.textContent = "";
      fallback.hidden = true;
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

  function shareAddress() {
    const current = new URL(location.href);
    if (current.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(current.hostname)) {
      return document.querySelector('meta[property="og:url"]').content;
    }
    current.search = "";
    current.hash = "";
    return current.href;
  }

  find("copy-link").addEventListener("click", async () => {
    const address = shareAddress();
    if (!address) {
      letterStatus.textContent = "网页发布后即可复制公开链接。";
      return;
    }
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(address);
        fallback.hidden = true;
        letterStatus.textContent = "链接已复制，可以发给朋友了。";
        return;
      } catch {
        // 部分微信内置浏览器只支持选中文字复制。
      }
    }

    shareInput.value = address;
    fallback.hidden = false;
    shareInput.focus({ preventScroll: true });
    shareInput.select();
    shareInput.setSelectionRange(0, address.length);
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      // 保持选中状态，方便收件人使用系统复制菜单。
    }
    if (copied) {
      find("copy-link").focus({ preventScroll: true });
      fallback.hidden = true;
      letterStatus.textContent = "链接已复制，可以发给朋友了。";
    } else {
      letterStatus.textContent = "";
    }
  });
})();
