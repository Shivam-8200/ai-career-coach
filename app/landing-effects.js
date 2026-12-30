// Scroll, video loop, menu blob and card-deal effects. Returns a cleanup function.
export function startLandingEffects(root) {
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ac = new AbortController();
  const on = (el, type, fn, opts) => el.addEventListener(type, fn, { ...opts, signal: ac.signal });
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  // background video: seamless loop, soft copy while scrolled
  const soft = $("#soft"), ctx = soft.getContext("2d"), copy = $(".copy");
  const videos = $$(".bg video");
  let [vid, next] = videos;
  let p = 0, queued = false, last = 0, fading = false, frame = 0;
  const FADE = 1.2;

  videos.forEach((v) => {
    v.muted = true;
    on(v, "ended", () => { if (v === vid && !fading) { v.currentTime = 0; v.play().catch(() => {}); } });
  });
  if (still) vid.pause(); else vid.play().catch(() => {});

  const loop = () => {
    if (still || fading || !vid.duration || vid.duration - vid.currentTime > FADE) return;
    fading = true;
    next.currentTime = 0;
    next.play().then(() => {
      const old = vid;
      vid = next;
      next = old;
      old.style.zIndex = 1;
      vid.style.zIndex = 2;
      vid.style.transition = `opacity ${FADE}s linear`;
      vid.style.opacity = 1;
      later(() => { old.pause(); old.style.transition = "none"; old.style.opacity = 0; fading = false; }, FADE * 1000 + 100);
    }).catch(() => (fading = false));
  };

  const paint = () => {
    queued = false;
    p = Math.min(1, scrollY / innerHeight);
    soft.style.opacity = p;
    videos.forEach((v) => (v.style.visibility = p >= 1 && vid.readyState > 1 ? "hidden" : ""));
    $(".shade").style.opacity = p * 0.55;
    $(".scrim").style.opacity = 1 - p;
    $(".glow").style.opacity = p;
    if (!still) {
      copy.style.transform = `translate3d(0,${-p * 60}px,0)`;
      copy.style.opacity = Math.max(0, 1 - p * 1.2);
    }
  };
  on(window, "scroll", () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });

  const draw = (t) => {
    frame = requestAnimationFrame(draw);
    loop();
    if (p < 0.02 || t - last < 33 || vid.readyState < 2) return;
    last = t;
    ctx.filter = "blur(3px)";
    ctx.drawImage(vid, -8, -8, 336, 196);
  };
  frame = requestAnimationFrame(draw);
  paint();

  // reveal on scroll and count up the numbers
  const count = (n) => {
    const end = Number(n.dataset.t);
    if (still) return;
    let start;
    const step = (t) => {
      start ??= t;
      const k = Math.min(1, (t - start) / 1400);
      n.textContent = Math.round(end * (1 - (1 - k) ** 3)) + n.dataset.s;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const reveal = new IntersectionObserver((entries, o) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    o.unobserve(e.target);
    e.target.classList.add("in");
  }), { threshold: 0.2 });
  $$(".r").forEach((el) => reveal.observe(el));
const stats = root.querySelector(".stats"); const pop = new IntersectionObserver(([e]) => { if (e.intersectionRatio >= 0.5) { if (!stats.classList.contains("pop")) { stats.classList.add("pop"); stats.querySelectorAll("[data-t]").forEach(count); } } else if (!e.isIntersecting) stats.classList.remove("pop"); }, { threshold: [0, 0.5] }); pop.observe(stats); ac.signal.addEventListener("abort", () => pop.disconnect());
const replay = new IntersectionObserver((es) => es.forEach((e) => { if (e.intersectionRatio >= 0.25) e.target.classList.add("in"); else if (!e.isIntersecting) e.target.classList.remove("in"); }), { threshold: [0, 0.25] }); $$(".how > .r, .end").forEach((el) => replay.observe(el)); ac.signal.addEventListener("abort", () => replay.disconnect());

  // liquid blob that follows the menu
  const nav = $(".links"), goo = nav.querySelector(".goo"), [main, ...drops] = goo.children;
  const links = [...nav.querySelectorAll("a")];
  const hide = () => { goo.style.opacity = 0; links.forEach((a) => a.classList.remove("on")); };
  links.forEach((a) => {
    const go = () => {
      const fresh = goo.style.opacity !== "1";
      hide();
      const kids = [main, ...drops];
      if (fresh) kids.forEach((k) => (k.style.transitionProperty = "none"));
      main.style.width = `${a.offsetWidth}px`;
      main.style.transform = `translateX(${a.offsetLeft}px)`;
      drops.forEach((d, i) => {
        d.style.setProperty("--r", `${a.offsetWidth / 2 - 6}px`);
        d.style.transitionDuration = `${[0.5, 0.7, 0.9][i]}s`;
        d.style.transform = `translateX(${a.offsetLeft + a.offsetWidth / 2 - parseFloat(d.style.getPropertyValue("--s")) / 2}px)`;
      });
      if (fresh) { void goo.offsetWidth; kids.forEach((k) => (k.style.transitionProperty = "")); }
      goo.style.opacity = 1;
      a.classList.add("on");
    };
    on(a, "mouseenter", go);
    on(a, "focus", go);
  });
  on(nav, "mouseleave", hide);
  on(nav, "focusout", hide);
  $$(".pill").forEach((el) => el.querySelector(".goo").style.setProperty("--r", `${Math.max(20, el.offsetWidth / 2 - 12)}px`));

  // feature cards: tucked under the heading, then dealt out
  const section = $("#features"), head = section.querySelector(".head"), cards = $$("#features .card");
  const tuck = () => {
    if (section.classList.contains("dealt")) return;
    const grid = cards[0].parentNode, gap = Math.min(125, grid.offsetWidth / 4.5);
    cards.forEach((c, i) => {
      const w = c.offsetWidth, h = c.offsetHeight, k = Math.min(0.72, (gap * 1.35) / w, 260 / h);
      const x = grid.offsetLeft + grid.offsetWidth / 2 + (i - 1.5) * gap - (c.offsetLeft + w / 2);
      const y = head.offsetTop + head.offsetHeight + 80 - Math.abs(i - 1.5) * 8 - (c.offsetTop + h / 2 + (h * k) / 2);
      c.style.setProperty("--fs", `${11 / k}px`);
      c.style.transform = `translate(${x}px,${y}px) rotate(${(i - 1.5) * 9}deg) scale(${k})`;
    });
  };
  const deal = () => {
    if (section.classList.contains("dealt")) return;
    section.classList.add("dealt");
    cards.forEach((c, i) => {
      const from = c.style.transform;
      c.style.transform = "";
      if (still) return;
      c.classList.add("flying");
      c.animate(
        [{ transform: from }, { transform: "translateY(-40px) rotate(200deg) scale(.9)", offset: 0.6 }, { transform: "translate(0,0) rotate(360deg) scale(1)" }],
        { duration: 750, delay: i * 170, easing: "cubic-bezier(.22,.8,.3,1)", fill: "backwards" }
      ).onfinish = () => c.classList.remove("flying");
    });
  };
  on(head, "click", deal);
  on(head, "keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); deal(); } });
  cards.forEach((c) => on(c, "click", deal));
  const auto = new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    later(deal, 2500);
  }, { threshold: 0.8 });
  auto.observe(head);
  tuck();
  on(window, "resize", tuck);
  document.fonts?.ready.then(tuck);

  return () => {
    ac.abort();
    cancelAnimationFrame(frame);
    timers.forEach(clearTimeout);
    reveal.disconnect();
    auto.disconnect();
    section.classList.remove("dealt");
  };
}
