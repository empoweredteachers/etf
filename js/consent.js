/* Cookie consent for the Meta Pixel.
   Nothing is sent to Meta until the visitor presses "Accept".
   Load with  <script src="/js/consent.js" data-pixel="PIXEL_ID" defer></script>
   Leave data-pixel out on pages that only need the "Cookie choices" button.
   Any element with data-cookie-choices opens the choice again. */
(function () {
    "use strict";

    var KEY = "etf_cookie_choice";           // "accepted" or "declined"
    var pixelId = document.currentScript && document.currentScript.dataset.pixel;
    var bar = null;

    function read() {
        try { return localStorage.getItem(KEY); } catch (e) { return null; }
    }
    function save(value) {
        try { localStorage.setItem(KEY, value); } catch (e) { /* asked again next visit */ }
    }

    function loadPixel() {
        if (!pixelId || window.fbq) return;
        var n = window.fbq = function () {
            n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!window._fbq) window._fbq = n;
        n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
        var s = document.createElement("script");
        s.async = true;
        s.src = "https://connect.facebook.net/en_US/fbevents.js";
        document.head.appendChild(s);
        window.fbq("init", pixelId);
        window.fbq("track", "PageView");
    }

    function clearPixelCookies() {
        var host = location.hostname.replace(/^www\./, "");
        ["_fbp", "_fbc"].forEach(function (name) {
            ["", "; domain=" + host, "; domain=." + host].forEach(function (domain) {
                document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + domain;
            });
        });
    }

    function choose(value) {
        save(value);
        if (bar) { bar.remove(); bar = null; }
        if (value === "accepted") { loadPixel(); return; }
        clearPixelCookies();
        if (window.fbq) location.reload();   // the pixel was running: stop it now
    }

    function ask(focus) {
        if (!bar) {
            bar = document.createElement("section");
            bar.setAttribute("aria-label", "Cookie choices");
            bar.innerHTML =
                "<style>" +
                ".cc{position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483000;max-width:560px;margin:auto;" +
                "padding:20px 24px;border-radius:26px;background:var(--block,#fcfcfc);color:var(--text,#101012);" +
                "box-shadow:0 6px 24px rgba(0,0,0,.24);font-size:15px;line-height:1.5}" +
                ".cc p{margin:0 0 16px}.cc a{color:inherit;text-decoration:underline}" +
                ".cc div{display:flex;gap:10px}" +
                ".cc button{flex:1;min-height:48px;padding:8px 14px;border-radius:999px;border:0;" +
                "background:var(--fill,#ededf0);color:var(--text,#101012);font-size:15px;font-weight:500;font-family:inherit;cursor:pointer}" +
                ".cc button:hover{background:var(--fill-hover,#e2e2e6)}" +
                ".cc button:focus-visible{outline:3px solid var(--primary,#0b6b4a);outline-offset:2px}" +
                "</style>" +
                "<p>We'd like to use the Meta (Facebook) Pixel to see how our ads perform. " +
                "It only runs if you accept. <a href=\"/privacy.html\">Privacy policy</a></p>" +
                "<div><button type=\"button\" data-v=\"declined\">No thanks</button>" +
                "<button type=\"button\" data-v=\"accepted\">Accept</button></div>";
            bar.className = "cc";
            bar.addEventListener("click", function (e) {
                var v = e.target.getAttribute("data-v");
                if (v) choose(v);
            });
            document.body.appendChild(bar);
        }
        if (focus) bar.querySelector("button").focus();
    }

    document.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest("[data-cookie-choices]")) { e.preventDefault(); ask(true); }
    });

    var choice = read();
    if (choice === "accepted") loadPixel();
    else if (choice !== "declined" && pixelId) ask(false);
})();
