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
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // Lets home.css hide things that will animate in. Without JS,
    // everything simply shows.
    root.classList.add("js");

    function ready(fn) {
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
        else fn();
    }

    ready(function () {

        // -----------------------------------------------------------
        // Scroll-linked UI: sticky bar style, progress, back to top
        // -----------------------------------------------------------

        const topbar = document.getElementById("topbar");

        const progress = document.createElement("div");
        progress.className = "scroll-progress";
        progress.setAttribute("aria-hidden", "true");
        document.body.appendChild(progress);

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
            const max = document.documentElement.scrollHeight - window.innerHeight;
            if (topbar) topbar.classList.toggle("is-scrolled", y > 20);
            progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0).toFixed(4) + ")";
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

        if (reduceMotion || !finePointer) return;

        // ===========================================================
        // Mouse-only decoration below. Each effect is driven by a
        // spring so it has weight and can be interrupted at any time.
        // ===========================================================

        function createSpring(onUpdate, onRest, opts) {
            const k = (opts && opts.stiffness) || 170;
            const c = (opts && opts.damping) || 22;
            const x0 = (opts && opts.x0) || 0;
            const y0 = (opts && opts.y0) || 0;
            const s = { x: x0, y: y0, vx: 0, vy: 0, tx: x0, ty: y0 };
            let raf = null;
            let last = 0;

            function step(now) {
                const dt = Math.min((now - last) / 1000, 1 / 30);
                last = now;
                s.vx += (k * (s.tx - s.x) - c * s.vx) * dt;
                s.vy += (k * (s.ty - s.y) - c * s.vy) * dt;
                s.x += s.vx * dt;
                s.y += s.vy * dt;

                const settled =
                    Math.abs(s.tx - s.x) < 0.05 && Math.abs(s.ty - s.y) < 0.05 &&
                    Math.abs(s.vx) < 0.05 && Math.abs(s.vy) < 0.05;

                if (settled) {
                    s.x = s.tx; s.y = s.ty; s.vx = 0; s.vy = 0;
                    onUpdate(s.x, s.y);
                    raf = null;
                    if (onRest) onRest(s.x, s.y);
                } else {
                    onUpdate(s.x, s.y);
                    raf = requestAnimationFrame(step);
                }
            }

            return function setTarget(x, y) {
                s.tx = x;
                s.ty = y;
                if (raf === null) {
                    last = performance.now();
                    raf = requestAnimationFrame(step);
                }
            };
        }

        // -----------------------------------------------------------
        // Magnetic buttons ([data-magnetic]): lean toward the mouse as
        // it approaches. Uses "translate" so press-scale still works.
        // -----------------------------------------------------------

        const MAGNET_RANGE = 70;
        const MAGNET_STRENGTH = 0.3;
        const MAGNET_MAX = 10;
        const magnets = new Map();
        let pointer = null;
        let magnetQueued = false;

        function clamp(v) { return Math.max(-MAGNET_MAX, Math.min(MAGNET_MAX, v)); }

        function magnetFor(btn) {
            let m = magnets.get(btn);
            if (!m) {
                m = { x: 0, y: 0 };
                m.set = createSpring(function (x, y) {
                    m.x = x; m.y = y;
                    btn.style.translate = x.toFixed(2) + "px " + y.toFixed(2) + "px";
                }, function (x, y) {
                    if (x === 0 && y === 0) btn.style.translate = "";
                });
                magnets.set(btn, m);
            }
            return m;
        }

        function updateMagnets() {
            magnetQueued = false;
            // Re-query: the join button can be replaced by the page's own script.
            document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
                if (btn.disabled || btn.closest("[hidden]")) return;
                const m = magnetFor(btn);
                if (!pointer) { if (m.x || m.y) m.set(0, 0); return; }

                const r = btn.getBoundingClientRect();
                const dx = pointer.x - (r.left + r.width / 2 - m.x);
                const dy = pointer.y - (r.top + r.height / 2 - m.y);

                if (Math.abs(dx) < r.width / 2 + MAGNET_RANGE && Math.abs(dy) < r.height / 2 + MAGNET_RANGE) {
                    m.set(clamp(dx * MAGNET_STRENGTH), clamp(dy * MAGNET_STRENGTH));
                } else if (m.x || m.y) {
                    m.set(0, 0);
                }
            });
        }

        function queueMagnets() {
            if (!magnetQueued) {
                magnetQueued = true;
                requestAnimationFrame(updateMagnets);
            }
        }

        window.addEventListener("pointermove", function (e) {
            if (e.pointerType && e.pointerType !== "mouse") return;
            pointer = { x: e.clientX, y: e.clientY };
            queueMagnets();
        }, { passive: true });

        root.addEventListener("mouseleave", function () { pointer = null; queueMagnets(); });
        window.addEventListener("blur", function () { pointer = null; queueMagnets(); });
        window.addEventListener("scroll", queueMagnets, { passive: true });

        // -----------------------------------------------------------
        // Book covers tilt toward the mouse ([data-tilt] inside a card)
        // -----------------------------------------------------------

        document.querySelectorAll("[data-tilt]").forEach(function (cover) {
            const card = cover.closest(".product-card") || cover;
            const img = cover.querySelector("img") || cover;

            const setTilt = createSpring(function (ry, rx) {
                img.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
            }, function (ry, rx) {
                if (rx === 0 && ry === 0) img.style.transform = "";
            });

            card.addEventListener("pointermove", function (e) {
                const r = cover.getBoundingClientRect();
                const x = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
                const y = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
                setTilt(x * 18, y * -14);
            });

            card.addEventListener("pointerleave", function () { setTilt(0, 0); });
        });

        // -----------------------------------------------------------
        // Spotlight that follows the mouse in dark sections
        // ([data-spotlight] sets --mx / --my used by home.css)
        // -----------------------------------------------------------

        document.querySelectorAll("[data-spotlight]").forEach(function (section) {
            const setLight = createSpring(function (x, y) {
                section.style.setProperty("--mx", x.toFixed(1) + "%");
                section.style.setProperty("--my", y.toFixed(1) + "%");
            // Starts where the CSS default sits, so the first move doesn't jump.
            }, null, { stiffness: 60, damping: 16, x0: 75, y0: 30 });

            section.addEventListener("pointermove", function (e) {
                const r = section.getBoundingClientRect();
                setLight(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
            });

            section.addEventListener("pointerleave", function () { setLight(75, 30); });
        });

        // -----------------------------------------------------------
        // Hero photo drifts gently against the mouse
        // -----------------------------------------------------------

        const hero = document.querySelector(".hero");
        const arch = document.querySelector(".hero-arch");

        if (hero && arch) {
            const setDrift = createSpring(function (x, y) {
                arch.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
            });

            hero.addEventListener("pointermove", function (e) {
                const r = hero.getBoundingClientRect();
                setDrift(((e.clientX - r.left) / r.width - 0.5) * -12,
                         ((e.clientY - r.top) / r.height - 0.5) * -12);
            });

            hero.addEventListener("pointerleave", function () { setDrift(0, 0); });
        }
    });
})();
