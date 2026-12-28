import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./ScrollReveal.css";

// Gives every page the same scroll animations as the home page: cards and
// sections slide up and fade in as they come into view, a few at a time.
// It only touches elements below the first screen, so nothing that is already
// visible ever blinks, and it does nothing when the user asks for less motion.

// Pages that run their own animations.
const SKIP = ["/", "/dashboard"];

// Class names that mark a block worth animating on its own.
const BLOCK = /(^|[\s-])(card|item|panel|section|box|tile)$/;
const NOT_BLOCK = /-(heading|header|title|top|bottom|label|eyebrow|divider|group)$/;
const EXTRA = "main h1, main h2, .page-hero h1, .page-hero p";

function isBlock(el) {
  return [...el.classList].some((name) => BLOCK.test(name) && !NOT_BLOCK.test(name));
}

export default function ScrollReveal() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (SKIP.includes(pathname)) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (!("IntersectionObserver" in window)) return undefined;

    const seen = new WeakSet();
    const observer = new IntersectionObserver(
      (entries) => {
        // Reveal what came into view together, one after another.
        const shown = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
        shown
          .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
          .forEach((el, index) => {
            el.style.transitionDelay = `${Math.min(index, 5) * 80}ms`;
            el.classList.add("sr-in");
            observer.unobserve(el);
            const clear = () => {
              el.style.transitionDelay = "";
              el.removeAttribute("data-sr");
              el.classList.remove("sr-in");
              el.removeEventListener("transitionend", clear);
            };
            el.addEventListener("transitionend", clear);
            setTimeout(clear, 1400);
          });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    function scan() {
      const root = document.getElementById("root") || document.body;
      const fold = window.innerHeight;
      const blocks = [...root.querySelectorAll("main *, .page-hero *")].filter(isBlock);
      // Animate the smallest blocks, such as each card in a grid, so they come
      // in one after another instead of the whole section at once.
      const leaves = blocks.filter((el) => !blocks.some((other) => other !== el && el.contains(other)));
      const candidates = [...leaves, ...root.querySelectorAll(EXTRA)];
      candidates.forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        // A block inside another animated block moves with it.
        let parent = el.parentElement;
        while (parent && parent !== root) {
          if (parent.hasAttribute("data-sr")) return;
          parent = parent.parentElement;
        }
        if (el.closest(".seeker-sidebar, [role='dialog'], .modal, .notifications-toast")) return;
        const rect = el.getBoundingClientRect();
        if (rect.height === 0 || rect.top < fold) return;
        el.setAttribute("data-sr", "");
        observer.observe(el);
      });
    }

    // Pages fill in after their data loads, so look again when the page changes.
    let timer = 0;
    const mutations = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(scan, 120);
    });
    const start = setTimeout(() => {
      scan();
      mutations.observe(document.getElementById("root") || document.body, { childList: true, subtree: true });
    }, 60);

    return () => {
      clearTimeout(start);
      clearTimeout(timer);
      mutations.disconnect();
      observer.disconnect();
      document.querySelectorAll("[data-sr]").forEach((el) => {
        el.removeAttribute("data-sr");
        el.classList.remove("sr-in");
        el.style.transitionDelay = "";
      });
    };
  }, [pathname]);

  return null;
}
