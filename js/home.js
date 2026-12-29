/* =====================================================================
   Empowered Teachers Forum: homepage effects
   Load with <script src="js/home.js" defer></script>.
   Purely visual: forms, events, checkout and the Meta Pixel live in
   index.html and don't depend on this file.
   ===================================================================== */

(function () {
    "use strict";

    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Lets home.css hide things that will animate in. Without JS,
    // everything simply shows.
    root.classList.add("js");

    function ready(fn) {
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
        else fn();
    }

    ready(function () {

        // -----------------------------------------------------------
        // Scroll-linked UI: sticky bar style, back to top
        // -----------------------------------------------------------

        const topbar = document.getElementById("topbar");

        const toTop = document.createElement("button");
        toTop.type = "button";
        toTop.className = "to-top";
        toTop.setAttribute("aria-label", "Back to top");
        toTop.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
        toTop.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        });
        document.body.appendChild(toTop);

        let scrollQueued = false;

        function onScroll() {
            scrollQueued = false;
            const y = window.scrollY;
            if (topbar) topbar.classList.toggle("is-scrolled", y > 20);
            toTop.classList.toggle("is-shown", y > 700);
        }

        window.addEventListener("scroll", function () {
            if (!scrollQueued) {
                scrollQueued = true;
                requestAnimationFrame(onScroll);
            }
        }, { passive: true });

        onScroll();

        // -----------------------------------------------------------
        // Scroll reveal. Delays come from style="--d:..." in the HTML.
        // -----------------------------------------------------------

        const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));

        function finishReveal(el) {
            el.classList.add("is-visible");
            const delay = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
            // Once in place, give transform back to hover effects.
            setTimeout(function () {
                el.removeAttribute("data-reveal");
                el.classList.add("reveal-done");
            }, delay + 750);
        }

        if (!("IntersectionObserver" in window)) {
            revealEls.forEach(finishReveal);
        } else {
            const io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    finishReveal(entry.target);
                    io.unobserve(entry.target);
                });
            }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

            revealEls.forEach(function (el) { io.observe(el); });
        }

        // -----------------------------------------------------------
        // Count-up numbers ([data-count], optional [data-suffix])
        // -----------------------------------------------------------

        function countUp(el, startDelay) {
            const target = parseInt(el.getAttribute("data-count"), 10);
            const suffix = el.getAttribute("data-suffix") || "";
            if (isNaN(target)) return;

            const duration = 1300;
            el.textContent = "0" + suffix;

            setTimeout(function () {
                const start = performance.now();
                (function frame(now) {
                    const t = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - t, 4);
                    el.textContent = Math.round(target * eased).toLocaleString() + suffix;
                    if (t < 1) requestAnimationFrame(frame);
                })(start);
            }, startDelay || 0);
        }

        const counters = document.querySelectorAll("[data-count]");

        if (!reduceMotion && "IntersectionObserver" in window && counters.length) {
            const countIO = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    // Hero numbers wait for the hero to finish arriving.
                    const inHero = entry.target.closest(".hero");
                    countUp(entry.target, inHero ? 500 : 150);
                    countIO.unobserve(entry.target);
                });
            }, { threshold: 0.5 });

            counters.forEach(function (el) { countIO.observe(el); });
        }

        // -----------------------------------------------------------
        // Navigation: mark the section being read
        // -----------------------------------------------------------

        const navLinks = Array.from(document.querySelectorAll('#navLinks a[href^="#"]'));

        if ("IntersectionObserver" in window) {
            const spy = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    const link = navLinks.find(function (a) { return a.hash === "#" + entry.target.id; });
                    if (entry.isIntersecting) link.setAttribute("aria-current", "true");
                    else link.removeAttribute("aria-current");
                });
            }, { rootMargin: "-50% 0px -50% 0px" }); // the section across the middle of the screen

            navLinks.forEach(function (a) {
                const section = document.getElementById(a.hash.slice(1));
                if (section) spy.observe(section);
            });
        }
    });
})();
