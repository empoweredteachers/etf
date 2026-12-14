/* =====================================================================
   Empowered Teachers Forum: animations & polish
   Load with <script src="js/animations.js" defer></script>.
   Works on its own: it does not touch the page's forms, events,
   checkout or Meta Pixel code.
   ===================================================================== */

(function () {
    "use strict";

    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // Tells animations.css that JS is running, so hidden-until-revealed
    // content is never stuck invisible if this file fails to load.
    root.classList.add("js-anim");

    function ready(fn) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fn);
        } else {
            fn();
        }
    }

    ready(function () {

        // -----------------------------------------------------------
        // 1. Scroll reveal
        // -----------------------------------------------------------

        // [selector, direction, stagger between siblings in seconds]
        const revealGroups = [
            [".community-heading", "up", 0],
            [".featured-event-left", "left", 0],
            [".featured-event-right", "right", 0],
            [".resources > .container > .section-title, .resources > .container > .section-text", "up", 0.1],
            [".resource-card:not(.reverse) .resource-image", "left", 0],
            [".resource-card:not(.reverse) .resource-content", "right", 0.1],
            [".resource-card.reverse .resource-image", "right", 0],
            [".resource-card.reverse .resource-content", "left", 0.1],
            [".products h2, .products .section-text", "up", 0.1],
            ["#productCards .card", "up", 0.15],
            [".testimonials .section-title", "up", 0],
            [".testimonials .card", "up", 0.15],
            [".team-teaser .container > *", "up", 0.12],
            [".stats .stat", "zoom", 0.15],
            [".events > .container > .section-title, .events > .container > .section-text", "up", 0.1],
            ["#join .community-text, #joinForm", "up", 0.15],
            [".location-text", "left", 0],
            [".location-map", "right", 0.1],
            ["footer .social, footer p", "up", 0.08]
        ];

        const toReveal = [];

        revealGroups.forEach(function ([selector, direction, stagger]) {
            document.querySelectorAll(selector).forEach(function (el, i) {
                if (el.hasAttribute("data-reveal")) return;
                el.setAttribute("data-reveal", direction);
                el.style.setProperty("--reveal-delay", (i * stagger).toFixed(2) + "s");
                toReveal.push(el);
            });
        });

        // Section titles that weren't in a group still get the gold underline.
        document.querySelectorAll(".section-title").forEach(function (el) {
            if (!toReveal.includes(el)) toReveal.push(el);
        });

        // Once revealed, drop data-reveal so the element's own hover
        // effects (lift, tilt) are free to use transform again.
        function finishReveal(el) {
            el.classList.add("is-visible");
            if (!el.hasAttribute("data-reveal")) return;
            const delay = parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0;
            setTimeout(function () {
                el.removeAttribute("data-reveal");
                el.style.removeProperty("--reveal-delay");
            }, (delay + 0.9) * 1000);
        }

        if (reduceMotion || !("IntersectionObserver" in window)) {
            toReveal.forEach(finishReveal);
        } else {
            const revealObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    finishReveal(entry.target);
                    revealObserver.unobserve(entry.target);
                });
            }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

            toReveal.forEach(function (el) { revealObserver.observe(el); });
        }

        // -----------------------------------------------------------
        // 2. Stats count up ("150+" keeps its "+")
        // -----------------------------------------------------------

        function countUp(el) {
            const match = el.textContent.trim().match(/^(\d[\d,]*)(.*)$/);
            if (!match) return;

            const target = parseInt(match[1].replace(/,/g, ""), 10);
            const suffix = match[2];
            const duration = 1600;
            const start = performance.now();

            function frame(now) {
                const t = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = Math.round(target * eased).toLocaleString() + suffix;
                if (t < 1) {
                    requestAnimationFrame(frame);
                } else {
                    el.classList.add("is-counted");
                }
            }

            el.textContent = "0" + suffix;
            requestAnimationFrame(frame);
        }

        const statNumbers = document.querySelectorAll(".stat h2");

        if (!reduceMotion && "IntersectionObserver" in window && statNumbers.length) {
            const statObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    countUp(entry.target);
                    statObserver.unobserve(entry.target);
                });
            }, { threshold: 0.6 });

            statNumbers.forEach(function (el) { statObserver.observe(el); });
        }

        // -----------------------------------------------------------
        // 3. Scroll progress bar + back-to-top button
        // -----------------------------------------------------------

        const progress = document.createElement("div");
        progress.className = "etf-progress";
        progress.setAttribute("aria-hidden", "true");
        document.body.appendChild(progress);

        const toTop = document.createElement("button");
        toTop.type = "button";
        toTop.className = "etf-to-top";
        toTop.setAttribute("aria-label", "Back to top");
        toTop.innerHTML = '<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>';
        toTop.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        });
        document.body.appendChild(toTop);

        let ticking = false;

        function onScroll() {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = max > 0 ? window.scrollY / max : 0;
            progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
            toTop.classList.toggle("is-shown", window.scrollY > 600);
            ticking = false;
        }

        window.addEventListener("scroll", function () {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(onScroll);
            }
        }, { passive: true });

        onScroll();

        if (reduceMotion) return;

        // -----------------------------------------------------------
        // 4. Click ripple on buttons (also works on buttons added later)
        // -----------------------------------------------------------

        const rippleTargets = ".btn, .btn-primary, #joinForm button, #eventRegisterForm button, .event-card button:not([disabled]), .etf-to-top";

        document.addEventListener("pointerdown", function (e) {
            const btn = e.target.closest(rippleTargets);
            if (!btn) return;

            const rect = btn.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const ripple = document.createElement("span");

            ripple.className = "etf-ripple";
            ripple.style.width = ripple.style.height = size + "px";
            ripple.style.left = (e.clientX - rect.left - size / 2) + "px";
            ripple.style.top = (e.clientY - rect.top - size / 2) + "px";

            btn.appendChild(ripple);
            ripple.addEventListener("animationend", function () { ripple.remove(); });
        });

        // -----------------------------------------------------------
        // 5. 3D tilt on product cards (mouse only)
        // -----------------------------------------------------------

        if (finePointer) {
            document.querySelectorAll("#productCards .card").forEach(function (card) {

                card.setAttribute("data-tilt", "");

                card.addEventListener("pointermove", function (e) {
                    const r = card.getBoundingClientRect();
                    const x = (e.clientX - r.left) / r.width - 0.5;
                    const y = (e.clientY - r.top) / r.height - 0.5;
                    card.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
                    card.style.setProperty("--rx", (y * -10).toFixed(2) + "deg");
                });

                card.addEventListener("pointerleave", function () {
                    card.style.removeProperty("--rx");
                    card.style.removeProperty("--ry");
                });
            });

            // -------------------------------------------------------
            // 6. Hero image follows the mouse slightly (parallax)
            // -------------------------------------------------------

            const hero = document.querySelector(".hero");
            const heroImage = document.querySelector(".hero-image");

            if (hero && heroImage) {
                heroImage.style.transition = "translate .6s cubic-bezier(.22,1,.36,1)";

                hero.addEventListener("pointermove", function (e) {
                    const r = hero.getBoundingClientRect();
                    const x = ((e.clientX - r.left) / r.width - 0.5) * 18;
                    const y = ((e.clientY - r.top) / r.height - 0.5) * 18;
                    heroImage.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
                });

                hero.addEventListener("pointerleave", function () {
                    heroImage.style.translate = "0 0";
                });
            }
        }
    });
})();
