(function () {
  "use strict";

  function isPrivateIpv4(hostname) {
    const parts = hostname.split(".");
    if (parts.length !== 4 || parts.some(part => !/^\d{1,3}$/.test(part) || Number(part) > 255)) return false;
    const [first, second] = parts.map(Number);
    return first === 10 || (first === 172 && second >= 16 && second <= 31) || (first === 192 && second === 168);
  }
  const hostname = window.location.hostname;
  const localPreview = ["localhost", "127.0.0.1", "::1"].includes(hostname) || isPrivateIpv4(hostname) || window.location.protocol === "file:";
  const query = new URLSearchParams(window.location.search);
  const requestedPreview = localPreview ? query.get("preview") : "";

  const CONFIG = Object.freeze({
    celebrationAt: Date.UTC(2026, 11, 25, 3, 0, 0),
    storyKey: "25122025",
    tickInterval: 1000,
    audioSrc: "assets/audio/te-vivo.mp3",
    preview: requestedPreview === "before" || requestedPreview === "after" ? requestedPreview : "",
    chapters: [
      { id: "01", title: "Eu nem sabia que você existia", text: "É engraçado pensar que eu nem sabia que você existia. Mal sabia que estava prestes a conhecer a pessoa que um dia eu chamaria de Bem.", theme: "dark", align: "left" },
      { id: "02", title: "Nossa amizade", text: "Aos poucos, entre conversas e risadas, você foi se tornando uma pessoa cada vez mais especial para mim.", theme: "pink", align: "right" },
      { id: "03", title: "O cupcake", text: "Lembra daquele cupcake da padaria? Talvez fosse meu jeitinho de tentar ser romântico e te agradar. Meu coração já estava começando a escolher você.", theme: "warm", align: "left" },
      { id: "04", title: "O beijo que eu quis repetir", text: "Foi no calor do momento te beijar na cama ao lado. Mas aquele beijo foi tão bom que eu percebi que era ele que queria sentir todos os dias.", theme: "pink", align: "right" },
      { id: "05", title: "Nosso Natal", text: "Naquele Natal, fui conversar com seus pais. Eu estava morrendo de medo, Bem. Desde então, o Natal também virou o nosso dia.", theme: "night", align: "left", date: "25.12.2025" },
      { id: "06", title: "Nosso carnaval particular", text: "Enquanto todo mundo saiu, nós ficamos ali. Só nós dois, comendo, cantando e brincando. Até ficar em casa virou uma das minhas lembranças favoritas.", theme: "warm", align: "right" },
      { id: "07", title: "Apostando as vidas", text: "Quem diria que nossas partidas de dominó valeriam tantas vidas? KKKKKKKK. Com você, até essas disputas viram momentos que quero repetir.", theme: "dark", align: "left", visual: "domino" },
      { id: "08", title: "Nossas brincadeiras", text: "Viviane Farias! Calma, Bem, só queria ver você ficar brava de novo KKKKK. Até nossas brincadeiras, as lutinhas e os anéis de prata que deixaram marcas viram lembranças nossas.", theme: "pink", align: "right" },
      { id: "09", title: "Minha melhor amiga", text: "Quando a gente está junto, conversando, brincando ou jogando, eu percebo que você é também minha melhor amiga. E eu amo isso, Bem.", theme: "dark", align: "left" },
      { id: "10", title: "Seu coração", text: "Amo a bondade do seu coração, sua simplicidade e a paz que sinto quando te abraço. É nos pequenos detalhes que vejo a pessoa linda que você é.", theme: "gold", align: "right", visual: "sunflower" },
      { id: "11", title: "Nina", text: "Eu sei o quanto a Nina é importante para você. Vi de perto o amor que você tinha por ela e o quanto sentiu sua falta. Ela sempre vai fazer parte da sua história.", theme: "dark", align: "left", visual: "memorial" },
      { id: "12", title: "Nossos sonhos", text: "Quero casar com você, construir nossa família, ter nossos filhos e conhecer tantos lugares ao seu lado. E um dia ainda vou segurar sua mão enquanto você vê aqueles balões iluminados de perto. Vamos realizar esse sonho juntos, Bem.", theme: "night", align: "right" },
    ],
  });

  const elements = {
    gate: document.querySelector("#gate"), scene: document.querySelector(".gate__image"),
    countdownState: document.querySelector("#countdown-state"), teaseState: document.querySelector("#tease-state"), unlockState: document.querySelector("#unlock-state"),
    surpriseButton: document.querySelector("#surprise-button"), waitButton: document.querySelector("#wait-button"), unlockForm: document.querySelector("#unlock-form"), keyInput: document.querySelector("#key-input"), keyError: document.querySelector("#key-error"),
    days: document.querySelector("#days"), hours: document.querySelector("#hours"), minutes: document.querySelector("#minutes"), seconds: document.querySelector("#seconds"), flash: document.querySelector("#unlock-flash"), story: document.querySelector("#story"), chapters: document.querySelector("#chapters"), progress: document.querySelector("#story-progress-bar"), endingQuestion: document.querySelector("#ending-question"), foreverButton: document.querySelector("#forever-button"), finalReveal: document.querySelector("#final-reveal"), replayButton: document.querySelector("#replay-button"), audio: document.querySelector("#love-audio"), musicToggle: document.querySelector("#music-toggle"),
  };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
  let currentGateState = "countdown";
  let timerId;
  let gateBusy = false;
  let storyOpened = false;

  function now() { if (CONFIG.preview === "before") return CONFIG.celebrationAt - 86400000; if (CONFIG.preview === "after") return CONFIG.celebrationAt + 86400000; return Date.now(); }
  function isUnlocked() { return now() >= CONFIG.celebrationAt; }
  function pad(value) { return String(value).padStart(2, "0"); }
  function updateCountdown() {
    const remaining = CONFIG.celebrationAt - now();
    const ready = remaining <= 0;
    const countdown = document.getElementById("countdown");
    if (countdown.hidden !== ready) {
      countdown.hidden = ready;
      document.querySelector("#countdown-title em").textContent = ready ? "chegou, Bem!" : "está chegando...";
      elements.countdownState.querySelector(".lead").textContent = ready
        ? "Feliz um ano, meu amor. A sua surpresa está pronta."
        : "Algumas surpresas merecem ser esperadas.";
    }
    if (ready && currentGateState === "tease" && !gateBusy) returnToCountdown();
    const totalSeconds = Math.ceil(Math.max(0, remaining) / 1000);
    elements.days.textContent = pad(Math.floor(totalSeconds / 86400)); elements.hours.textContent = pad(Math.floor((totalSeconds % 86400) / 3600)); elements.minutes.textContent = pad(Math.floor((totalSeconds % 3600) / 60)); elements.seconds.textContent = pad(totalSeconds % 60);
  }
  function hideState(state) { state.classList.add("gate-state--hidden"); state.style.removeProperty("display"); state.setAttribute("aria-hidden", "true"); }
  function prepareState(state) { state.classList.remove("gate-state--hidden"); state.style.removeProperty("display"); }
  function showGateState(nextName) {
    const states = { countdown: elements.countdownState, tease: elements.teaseState, unlock: elements.unlockState }; const previous = states[currentGateState]; const next = states[nextName]; if (gateBusy || !next || next === previous) return; currentGateState = nextName;
    gateBusy = true;
    window.setTimeout(() => { gateBusy = false; }, hasGsap && !reducedMotion ? 1300 : 0);
    if (hasGsap && !reducedMotion) window.gsap.timeline({ defaults: { ease: "power3.inOut" } }).to(previous, { autoAlpha: 0, y: -18, duration: .35 }).add(() => { hideState(previous); prepareState(next); next.setAttribute("aria-hidden", "false"); }).fromTo(next, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .62 }).fromTo(next.querySelectorAll("h1, h2, .lead, .countdown, .button, .unlock-form, .state-kicker"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .5, stagger: .06, ease: "power2.out" }, "-=.3");
    else { hideState(previous); prepareState(next); next.setAttribute("aria-hidden", "false"); }
    if (nextName === "unlock") window.setTimeout(() => elements.keyInput.focus(), reducedMotion ? 0 : 650);
  }
  function renderChapters() {
    window.StoryV3.render(CONFIG.chapters);
    window.StoryBook.bindReader();
  }
  function initStoryMotion() {
    window.StoryV3.motion();
  }
  function revealStory() {
    if (storyOpened || !isUnlocked()) return;
    storyOpened = true;
    window.StoryV3.playAudio(elements.audio, CONFIG.audioSrc);
    const reveal = () => { elements.gate.hidden = true; elements.story.hidden = false; window.scrollTo({ top: 0, behavior: "instant" }); document.querySelector('#story-start').focus({ preventScroll: true }); initStoryMotion(); };
    if (!hasGsap || reducedMotion) { reveal(); return; }
    elements.flash.style.display = "flex";
    window.gsap.timeline({ onComplete: reveal }).to(elements.unlockState, { autoAlpha: 0, scale: .96, duration: .45, ease: "power2.in" }).to(elements.flash, { autoAlpha: 1, duration: .6 }).fromTo(elements.flash.querySelector(".unlock-flash__heart"), { scale: .35, rotation: -12 }, { scale: 1, rotation: 0, duration: .8, ease: "back.out(1.7)" }).fromTo(elements.flash.querySelectorAll('.spark'), { opacity: 0, scale: 0 }, { opacity: .8, scale: 1, duration: .7, stagger: .05 }, '-=.4').to(elements.flash, { autoAlpha: 0, duration: .5, delay: .3 });
  }
  function setupAudio() { window.StoryV3.audio(elements.audio, elements.musicToggle, CONFIG.audioSrc); }

  elements.surpriseButton.addEventListener("click", () => { if (isUnlocked()) showGateState("unlock"); else { if (hasGsap && !reducedMotion) window.gsap.to(elements.scene, { filter: "blur(9px)", scale: 1.1, duration: .8, ease: "power2.inOut" }); showGateState("tease"); } });
  function returnToCountdown() {
    if (hasGsap && !reducedMotion) window.gsap.to(elements.scene, { filter: "blur(0px)", scale: 1.04, duration: .75, ease: "power2.inOut" });
    showGateState("countdown");
  }
  elements.waitButton.addEventListener("click", returnToCountdown);
  elements.keyInput.addEventListener("input", () => { elements.keyInput.value = elements.keyInput.value.replace(/\D/g, "").slice(0, 8); elements.keyError.textContent = ""; });
  elements.unlockForm.addEventListener("submit", (event) => { event.preventDefault(); if (elements.keyInput.value === CONFIG.storyKey) revealStory(); else { elements.keyError.textContent = "Eita, Bem! Esqueceu foi? Tenta de novo KKKKK ♡"; if (hasGsap && !reducedMotion) window.gsap.fromTo(elements.keyInput, { x: -8 }, { x: 8, duration: .08, repeat: 5, yoyo: true, clearProps: "x" }); elements.keyInput.focus(); } });
  elements.foreverButton.addEventListener("click", () => window.StoryV3.finale());
  function startCountdown() {
    window.clearInterval(timerId);
    updateCountdown();
    timerId = window.setInterval(updateCountdown, CONFIG.tickInterval);
  }
  renderChapters(); setupAudio(); startCountdown();
  window.addEventListener("pagehide", () => window.clearInterval(timerId));
  window.addEventListener("pageshow", event => { if (event.persisted) startCountdown(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) updateCountdown(); });
  window.AppConfig = CONFIG; window.AppState = { isUnlocked, previewEnabled: localPreview };
  window.addEventListener("load", () => { if (!hasGsap || reducedMotion) return; window.gsap.fromTo(document.querySelectorAll("[data-gate-reveal]"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8, stagger: .1, delay: .25, ease: "power3.out" }); window.gsap.to(".gate__glow", { opacity: .24, scale: 1.08, duration: 5, ease: "sine.inOut", yoyo: true, repeat: -1 }); }, { once: true });
}());
