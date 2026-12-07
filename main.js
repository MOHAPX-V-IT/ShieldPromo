import { mountAsciiShield } from "./ascii-shield.js";

const root = document.documentElement;
const header = document.querySelector(".site-header");
const anchor = document.querySelector(".shield-anchor");
const canvas = document.querySelector("#shield-canvas");
const title = document.querySelector(".hero-title__glyphs");
const motion = matchMedia("(prefers-reduced-motion: reduce)");

const titleArt = title.textContent;
const titleRows = titleArt.split("\n");
const terminalGlyphs = "#%+:.";
const typedDuration = 820;
const logoLead = 950;
let titleFrame = 0;
let scrollFrame = 0;
let compact = false;
let titleScatter = 0;

const shield = mountAsciiShield(canvas);

function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(value) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

function settleTitle() {
  cancelAnimationFrame(titleFrame);
  titleFrame = 0;
  title.textContent = titleArt;
  root.classList.remove("intro-running");
}

function drawTitle(glyphAt) {
  title.textContent = titleRows.map((row, y) => Array.from(row, (char, x) => (
    char === "#" ? glyphAt(x, y) : char
  )).join("")).join("\n");
}

function typeTitle() {
  root.classList.add("intro-running");
  title.textContent = titleArt.replaceAll("#", " ");
  const started = performance.now();

  function draw(now) {
    const elapsed = now - started - logoLead;
    if (elapsed >= typedDuration || scrollY > 50 || document.hidden) {
      settleTitle();
      return;
    }

    if (elapsed > 0) {
      const progress = elapsed / typedDuration;
      const tick = Math.floor(elapsed / 39);
      drawTitle((x, y) => {
        const delay = x * .021 + y * .017 + ((x * 7 + y * 17) % 9) * .009;
        if (progress < delay) return " ";
        if (progress - delay > .11) return "#";
        return terminalGlyphs[(x + y * 3 + tick) % terminalGlyphs.length];
      });
    }

    titleFrame = requestAnimationFrame(draw);
  }

  titleFrame = requestAnimationFrame(draw);
}

function updateScroll() {
  scrollFrame = 0;
  const bounds = anchor.getBoundingClientRect();
  const headerCenter = header.clientHeight / 2;
  const distance = Math.min(510, Math.max(270, innerHeight * .51));
  const scrollProgress = clamp(scrollY / distance);
  const docked = motion.matches ? Number(scrollProgress >= 1) : smoothstep(scrollProgress);
  const heroCenter = bounds.top + scrollY + bounds.height / 2;
  const centerY = motion.matches && !docked
    ? bounds.top + bounds.height / 2
    : heroCenter + (headerCenter - heroCenter) * docked;
  const scale = 1 + (39 / bounds.height - 1) * docked;
  const iconOpacity = smoothstep((docked - .88) / .12);
  const dissolve = smoothstep(scrollY / (distance * .56));
  const copyOpacity = 1 - (motion.matches ? Number(scrollY > 180) : dissolve);

  root.style.setProperty("--shield-y", `${centerY - bounds.height / 2}px`);
  root.style.setProperty("--shield-scale", scale);
  root.style.setProperty("--shield-opacity", 1 - iconOpacity);
  root.style.setProperty("--compact-icon", iconOpacity);
  root.style.setProperty("--hero-copy", copyOpacity);
  root.style.setProperty("--hero-field", 1 - smoothstep(scrollProgress));
  root.style.setProperty("--header-tone", .55 + docked * .39);

  const nextCompact = iconOpacity >= 1;
  if (nextCompact !== compact) {
    compact = nextCompact;
    shield?.setCompact(compact);
  }

  if (titleFrame && scrollY > 50) settleTitle();
  const nextScatter = motion.matches || titleFrame ? 0 : Math.round(dissolve * 32);
  if (nextScatter !== titleScatter) {
    titleScatter = nextScatter;
    drawTitle((x, y) => {
      const release = ((x * 13 + y * 11) % 25) + 2;
      if (titleScatter >= release + 5) return " ";
      if (titleScatter >= release) return terminalGlyphs[(x + y + titleScatter) % terminalGlyphs.length];
      return "#";
    });
  }
}

function scheduleUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
}

updateScroll();
root.classList.add("app-ready");
if (!motion.matches && scrollY < 50 && !location.hash) typeTitle();
root.classList.remove("intro-pending");

addEventListener("scroll", scheduleUpdate, { passive: true });
addEventListener("resize", scheduleUpdate);
addEventListener("pageshow", scheduleUpdate);
if ("ResizeObserver" in window) new ResizeObserver(scheduleUpdate).observe(anchor);
motion.addEventListener?.("change", () => {
  if (motion.matches) settleTitle();
  scheduleUpdate();
});
