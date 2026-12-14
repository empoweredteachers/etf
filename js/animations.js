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

        // [selector, direction, delays in ms for 1st, 2nd, 3rd... sibling]
        // Delays shrink as they go, so a group reads as one motion
        // instead of a metronome.
        const STAGGER = [0, 60, 110, 150, 180, 200];
        const PAIR = [0, 80];

        const revealGroups = [
            [".community-heading", "up", PAIR],
            [".featured-event-left", "left", PAIR],
            [".featured-event-right", "right", [80]],
            [".resources > .container > .section-title, .resources > .container > .section-text", "up", PAIR],
            [".resource-card:not(.reverse) .resource-image", "left", PAIR],
            [".resource-card:not(.reverse) .resource-content", "right", [80]],
            [".resource-card.reverse .resource-image", "right", PAIR],
            [".resource-card.reverse .resource-content", "left", [80]],
            [".products h2, .products .section-text", "up", PAIR],
            ["#productCards .card", "up", STAGGER],
            [".testimonials .section-title", "up", PAIR],
            [".testimonials .card", "up", STAGGER],
            [".team-teaser .container > *", "up", STAGGER],
            [".stats .stat", "zoom", STAGGER],
            [".events > .container > .section-title, .events > .container > .section-text", "up", PAIR],
            ["#join .community-text, #joinForm", "up", PAIR],
            [".location-text", "left", PAIR],
            [".location-map", "right", [80]],
            ["footer .social, footer p", "up", STAGGER]
        ];

        const toReveal = [];

        revealGroups.forEach(function ([selector, direction, delays]) {
            document.querySelectorAll(selector).forEach(function (el, i) {
                if (el.hasAttribute("data-reveal")) return;
                const delay = delays[Math.min(i, delays.length - 1)];
                el.setAttribute("data-reveal", direction);
                el.style.setProperty("--reveal-delay", delay + "ms");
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
            }, delay + 700);
        }

        // Reduced motion still reveals on scroll: animations.css turns the
        // movement into a short fade.
        if (!("IntersectionObserver" in window)) {
            toReveal.forEach(finishReveal);
        } else {
            const revealObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    finishReveal(entry.target);
                    revealObserver.unobserve(entry.target);
                });
            }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });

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
            const duration = 1200;
            const start = performance.now();

            function frame(now) {
                const t = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - t, 4);
                el.textContent = Math.round(target * eased).toLocaleString() + suffix;
                if (t < 1) requestAnimationFrame(frame);
            }

            el.textContent = "0" + suffix;
            requestAnimationFrame(frame);
        }

        const statNumbers = document.querySelectorAll(".stat h2");

        if (!reduceMotion && "IntersectionObserver" in window && statNumbers.length) {

            // Equal-width digits, so the numbers don't wobble as they count.
            statNumbers.forEach(function (el) {
                el.style.fontVariantNumeric = "tabular-nums";
            });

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

        if (reduceMotion || !finePointer) return;

        // -----------------------------------------------------------
        // 4. Spring helper for mouse-driven decoration.
        //    Following the mouse directly feels mechanical; a spring
        //    gives it weight, and it can be interrupted at any point.
        // -----------------------------------------------------------

        function createSpring(onUpdate, onRest) {
            const STIFFNESS = 170;
            const DAMPING = 22;
            const state = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
            let raf = null;
            let last = 0;

            function step(now) {
                const dt = Math.min((now - last) / 1000, 1 / 30);
                last = now;

                const ax = STIFFNESS * (state.tx - state.x) - DAMPING * state.vx;
                const ay = STIFFNESS * (state.ty - state.y) - DAMPING * state.vy;
                state.vx += ax * dt;
                state.vy += ay * dt;
                state.x += state.vx * dt;
                state.y += state.vy * dt;

                onUpdate(state.x, state.y);

                const settled =
                    Math.abs(state.tx - state.x) < 0.05 && Math.abs(state.ty - state.y) < 0.05 &&
                    Math.abs(state.vx) < 0.05 && Math.abs(state.vy) < 0.05;

                if (settled) {
                    state.x = state.tx;
                    state.y = state.ty;
                    onUpdate(state.x, state.y);
                    raf = null;
                    if (onRest) onRest(state.x, state.y);
                } else {
                    raf = requestAnimationFrame(step);
                }
            }

            return function setTarget(x, y) {
                state.tx = x;
                state.ty = y;
                if (raf === null) {
                    last = performance.now();
                    raf = requestAnimationFrame(step);
                }
            };
        }

        // -----------------------------------------------------------
        // 5. 3D tilt on product cards
        // -----------------------------------------------------------

        document.querySelectorAll("#productCards .card").forEach(function (card) {

            let hovering = false;
            const pose = { rx: 0, ry: 0, lift: 0, tiltDone: true, liftDone: true };

            function render() {
                card.style.transform =
                    "perspective(900px) rotateX(" + pose.rx.toFixed(2) + "deg) rotateY(" + pose.ry.toFixed(2) +
                    "deg) translateY(" + pose.lift.toFixed(2) + "px)";
            }

            function maybeRest() {
                // Back at rest: hand transform back to the stylesheet.
                if (!hovering && pose.tiltDone && pose.liftDone) {
                    card.style.transform = "";
                    card.removeAttribute("data-tilting");
                }
            }

            const setTilt = createSpring(
                function (ry, rx) { pose.ry = ry; pose.rx = rx; pose.tiltDone = false; render(); },
                function () { pose.tiltDone = true; maybeRest(); }
            );

            // The lift springs too, so leaving the card eases down instead of snapping.
            const setLift = createSpring(
                function (lift) { pose.lift = lift; pose.liftDone = false; render(); },
                function () { pose.liftDone = true; maybeRest(); }
            );

            card.addEventListener("pointermove", function (e) {
                // Wait until the scroll reveal has finished with this card.
                if (card.hasAttribute("data-reveal")) return;
                hovering = true;
                card.setAttribute("data-tilting", "");
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                setTilt(x * 8, y * -8);
                setLift(-4, 0);
            });

            card.addEventListener("pointerleave", function () {
                hovering = false;
                setTilt(0, 0);
                setLift(0, 0);
            });
        });

        // -----------------------------------------------------------
        // 6. Hero image drifts slightly toward the mouse
        // -----------------------------------------------------------

        const hero = document.querySelector(".hero");
        const heroImage = document.querySelector(".hero-image");

        if (hero && heroImage) {

            // "translate" is separate from "transform", so this never
            // fights the entrance or float animations.
            const setDrift = createSpring(function (x, y) {
                heroImage.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
            });

            hero.addEventListener("pointermove", function (e) {
                const r = hero.getBoundingClientRect();
                setDrift(((e.clientX - r.left) / r.width - 0.5) * 14,
                         ((e.clientY - r.top) / r.height - 0.5) * 14);
            });

            hero.addEventListener("pointerleave", function () {
                setDrift(0, 0);
            });
        }
    });
})();
