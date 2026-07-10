/* 朱兴宇 · Samuel Zhu 交互脚本（零依赖） */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 导航滚动态 ---------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (window.scrollY > 8) nav.classList.add("is-scrolled");
    else nav.classList.remove("is-scrolled");
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- 滚动进场（IntersectionObserver） ---------- */
  var reveals = document.querySelectorAll("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          var sibs = Array.prototype.slice.call(el.parentNode.querySelectorAll("[data-reveal]"));
          var idx = Math.max(0, sibs.indexOf(el));
          el.style.transitionDelay = Math.min(idx * 70, 280) + "ms";
          el.classList.add("in");
          io.unobserve(el);
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 磁性主按钮（仅 transform，指针设备） ---------- */
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".magnetic").forEach(function (el) {
      var raf = null, tx = 0, ty = 0;
      function apply() { el.style.transform = "translate(" + tx + "px," + (ty - 2) + "px)"; raf = null; }
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 14;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 14;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      el.addEventListener("mouseleave", function () {
        tx = 0; ty = 0;
        el.style.transform = "";
      });
    });
  }

  /* ---------- 导航锚点高亮 ---------- */
  var sections = ["about", "work", "likes", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var navLinks = {};
  document.querySelectorAll(".nav__links a").forEach(function (a) {
    var href = a.getAttribute("href") || "";
    if (href.charAt(0) === "#") navLinks[href.slice(1)] = a;
  });
  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          Object.keys(navLinks).forEach(function (k) { navLinks[k].style.color = ""; });
          var active = navLinks[en.target.id];
          if (active) active.style.color = "var(--ink)";
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 摄影胶片滚动 ---------- */
  var heroStage = document.querySelector(".photo-hero");
  var storyStage = document.querySelector(".photo-story");
  var heroRibbon = document.querySelector(".film-ribbon--hero");
  var storyRibbon = document.querySelector(".film-ribbon--story");
  var heroBackdrop = document.querySelector(".photo-hero__backdrop img");
  var targetHeroX = 0;
  var currentHeroX = 0;
  var targetStoryX = 0;
  var currentStoryX = 0;
  var filmRaf = null;
  var filmSettled = false;

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function computePhotoTargets() {
    var vh = window.innerHeight || 1;
    if (heroStage && heroRibbon) {
      var heroRect = heroStage.getBoundingClientRect();
      var heroProgress = clamp((vh - heroRect.top) / (vh + heroRect.height), 0, 1);
      targetHeroX = -heroProgress * 12;
    }
    if (storyStage && storyRibbon) {
      var storyRect = storyStage.getBoundingClientRect();
      var storyProgress = clamp((vh - storyRect.top) / (vh + storyRect.height), 0, 1);
      targetStoryX = storyProgress * 22;
    }

    if (heroBackdrop) {
      var backdropProgress = clamp(window.scrollY / Math.max(1, vh), 0, 1);
      heroBackdrop.style.transform = "scale(" + (1.06 + backdropProgress * .04) + ")";
    }
  }

  function animateFilm() {
    var ease = 0.12;
    currentHeroX += (targetHeroX - currentHeroX) * ease;
    currentStoryX += (targetStoryX - currentStoryX) * ease;

    if (heroRibbon) heroRibbon.style.setProperty("--film-x", currentHeroX.toFixed(3) + "vw");
    if (storyRibbon) storyRibbon.style.setProperty("--film-x", currentStoryX.toFixed(3) + "vw");

    var heroDelta = Math.abs(targetHeroX - currentHeroX);
    var storyDelta = Math.abs(targetStoryX - currentStoryX);
    filmSettled = heroDelta < 0.01 && storyDelta < 0.01;

    if (!filmSettled) {
      filmRaf = requestAnimationFrame(animateFilm);
    } else {
      filmRaf = null;
    }
  }

  function requestPhotoMotion() {
    if (reduceMotion) return;
    computePhotoTargets();
    currentHeroX += (targetHeroX - currentHeroX) * 0.18;
    currentStoryX += (targetStoryX - currentStoryX) * 0.18;
    if (heroRibbon) heroRibbon.style.setProperty("--film-x", currentHeroX.toFixed(3) + "vw");
    if (storyRibbon) storyRibbon.style.setProperty("--film-x", currentStoryX.toFixed(3) + "vw");
    if (!filmRaf) filmRaf = requestAnimationFrame(animateFilm);
  }

  if (!reduceMotion && (heroRibbon || storyRibbon)) {
    computePhotoTargets();
    currentHeroX = targetHeroX;
    currentStoryX = targetStoryX;
    if (heroRibbon) heroRibbon.style.setProperty("--film-x", currentHeroX.toFixed(3) + "vw");
    if (storyRibbon) storyRibbon.style.setProperty("--film-x", currentStoryX.toFixed(3) + "vw");
    window.addEventListener("scroll", requestPhotoMotion, { passive: true });
    window.addEventListener("resize", requestPhotoMotion);
  } else {
    if (heroRibbon) heroRibbon.style.setProperty("--film-x", "0px");
    if (storyRibbon) storyRibbon.style.setProperty("--film-x", "0px");
  }

})();
