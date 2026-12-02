/* Chethan V — portfolio interactions (kept deliberately minimal). */
"use strict";
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;

// theme: remembered choice, else the system setting
try {
  const saved = localStorage.getItem("theme");
  root.dataset.theme = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
} catch {}
$("#themeBtn").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
};

// nav: border on scroll, mobile menu, active section
const nav = $("#nav");
addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 8), { passive: true });
$("#menuBtn").onclick = () => $("#links").classList.toggle("open");
$$("#links a").forEach((a) => a.addEventListener("click", () => $("#links").classList.remove("open")));
const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) $$("#links a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach((s) => spy.observe(s));

// fade-in on scroll (siblings appear one after another) + count-up numbers
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function countUp(el) {
  const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
  const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
  if (reduced) { el.textContent = pre + end.toFixed(dec) + suf; return; }
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / 1200), v = end * (1 - Math.pow(1 - p, 3));
    el.textContent = pre + v.toFixed(dec) + suf;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
$$(".reveal").forEach((el) => {
  const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
  el.style.transitionDelay = Math.min(sibs.indexOf(el), 5) * 70 + "ms";
});
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  e.target.querySelectorAll("[data-count]").forEach(countUp);
  io.unobserve(e.target);
}), { threshold: 0.1 });
$$(".reveal").forEach((el) => io.observe(el));

// project filters
$("#filters").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $$("#filters button").forEach((x) => x.classList.toggle("on", x === b));
  const f = b.dataset.f;
  $$("#projects [data-cat]").forEach((c) => c.classList.toggle("hidden", f !== "all" && !c.dataset.cat.split(" ").includes(f)));
});

// copy email
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove("show"), 1800);
}
const EMAIL = "chethanv765@gmail.com";
async function copyEmail() {
  try { await navigator.clipboard.writeText(EMAIL); } catch {
    const a = Object.assign(document.createElement("textarea"), { value: EMAIL });
    document.body.append(a); a.select(); document.execCommand("copy"); a.remove();
  }
}
$("#copyEmail").onclick = async () => { await copyEmail(); toast("Email copied"); };
// email links open Gmail compose in a new tab; the address is also copied, for people who use another mail app
$$(".mail-link").forEach((a) => a.addEventListener("click", () => { copyEmail(); toast("Opening Gmail · address copied: " + EMAIL); }));
$("#year").textContent = new Date().getFullYear();
