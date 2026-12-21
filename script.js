(function () {
  "use strict";

  const CONFIG = Object.freeze({
    celebrationAt: Date.UTC(2026, 11, 25, 3, 0, 0),
    storyKey: "25122025",
    tickInterval: 1000,
  });

  const elements = {
    app: document.querySelector("#app"),
    scene: document.querySelector(".scene__image"),
    countdownState: document.querySelector("#countdown-state"),
    teaseState: document.querySelector("#tease-state"),
    unlockState: document.querySelector("#unlock-state"),
    successState: document.querySelector("#success-state"),
    surpriseButton: document.querySelector("#surprise-button"),
    waitButton: document.querySelector("#wait-button"),
    unlockForm: document.querySelector("#unlock-form"),
    keyInput: document.querySelector("#key-input"),
    keyError: document.querySelector("#key-error"),
    countdown: document.querySelector("#countdown"),
    days: document.querySelector("#days"),
    hours: document.querySelector("#hours"),
    minutes: document.querySelector("#minutes"),
    seconds: document.querySelector("#seconds"),
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  let currentState = "countdown";
  let timerId;

  function isUnlocked() {
    return Date.now() >= CONFIG.celebrationAt;
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function updateCountdown() {
    const remaining = Math.max(0, CONFIG.celebrationAt - Date.now());
    const totalSeconds = Math.floor(remaining / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    elements.days.textContent = pad(days);
    elements.hours.textContent = pad(hours);
    elements.minutes.textContent = pad(minutes);
    elements.seconds.textContent = pad(seconds);
    if (remaining === 0 && currentState === "countdown") {
      elements.surpriseButton.dataset.unlocked = "true";
    }
  }

  function animate(targets, vars) {
    if (hasGsap && !reducedMotion) return window.gsap.to(targets, vars);
    Object.assign(targets.style || targets, { opacity: vars.opacity ?? 1, transform: "none" });
    return Promise.resolve();
  }

  function showState(nextState) {
    const states = { countdown: elements.countdownState, tease: elements.teaseState, unlock: elements.unlockState, success: elements.successState };
    const previous = states[currentState];
    const next = states[nextState];
    if (!next || next === previous) return;
    currentState = nextState;
    if (hasGsap && !reducedMotion) {
      window.gsap.timeline({ defaults: { ease: "power3.inOut" } })
        .to(previous, { autoAlpha: 0, y: -18, duration: .35 })
        .add(() => { hideState(previous); prepareState(next); next.setAttribute("aria-hidden", "false"); })
        .fromTo(next, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .62 })
        .fromTo(next.querySelectorAll("h1, h2, .lead, .countdown, .button, .unlock-form, .state-kicker, .success-mark"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .5, stagger: .06, ease: "power2.out" }, "-=.3");
    } else {
      hideState(previous);
      prepareState(next);
      next.setAttribute("aria-hidden", "false");
    }
    if (nextState === "unlock") window.setTimeout(() => elements.keyInput.focus(), reducedMotion ? 0 : 650);
  }

  function bootAnimation() {
    if (!hasGsap || reducedMotion) return;
    window.gsap.fromTo(elements.scene, { opacity: 0, scale: 1.12 }, { opacity: .82, scale: 1.06, duration: 1.8, ease: "power3.out" });
    window.gsap.fromTo(document.querySelectorAll("[data-reveal]"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8, stagger: .1, delay: .25, ease: "power3.out" });
    window.gsap.to(".scene__glow", { opacity: .24, scale: 1.08, duration: 5, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }

  function hideState(state) {
    state.classList.add("state--hidden");
    state.style.removeProperty("display");
    state.setAttribute("aria-hidden", "true");
  }

  function prepareState(state) {
    state.classList.remove("state--hidden");
    state.style.removeProperty("display");
  }

  elements.surpriseButton.addEventListener("click", function () {
    if (isUnlocked()) showState("unlock");
    else {
      if (hasGsap && !reducedMotion) window.gsap.to(elements.scene, { filter: "blur(9px)", scale: 1.1, duration: .8, ease: "power2.inOut" });
      showState("tease");
    }
  });

  elements.waitButton.addEventListener("click", function () {
    if (hasGsap && !reducedMotion) window.gsap.to(elements.scene, { filter: "blur(0px)", scale: 1.06, duration: .75, ease: "power2.inOut" });
    showState("countdown");
  });

  elements.keyInput.addEventListener("input", function () {
    elements.keyInput.value = elements.keyInput.value.replace(/\D/g, "").slice(0, 8);
    elements.keyError.textContent = "";
  });

  elements.unlockForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (elements.keyInput.value === CONFIG.storyKey) {
      showState("success");
      if (hasGsap && !reducedMotion) window.gsap.fromTo(elements.app, { filter: "brightness(1)" }, { filter: "brightness(1.5)", duration: .3, yoyo: true, repeat: 1, ease: "sine.inOut" });
    } else {
      elements.keyError.textContent = "Essa chave ainda não abre o nosso capítulo. Tenta de novo, amor. ♡";
      if (hasGsap && !reducedMotion) window.gsap.fromTo(elements.keyInput, { x: -8 }, { x: 8, duration: .08, repeat: 5, yoyo: true, clearProps: "x" });
      elements.keyInput.focus();
    }
  });

  updateCountdown();
  timerId = window.setInterval(updateCountdown, CONFIG.tickInterval);
  window.addEventListener("pagehide", () => window.clearInterval(timerId), { once: true });
  window.AppConfig = CONFIG;
  window.AppState = { isUnlocked };
  window.addEventListener("load", bootAnimation, { once: true });
}());
