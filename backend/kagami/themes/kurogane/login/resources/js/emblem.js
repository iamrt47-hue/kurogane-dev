
// KUROGANE HEAVY INDUSTRIES
// 黒鉄重工・動的企業紋章
// KAGAMI GEOMETRY ENGINE
// REV.04.04-E.03

(() => {
    "use strict";

    function initialize() {
        if (document.getElementById("khi-geometry")) {
            return;
        }

        const main = document.querySelector(
            ".pf-v5-c-login__main"
        );

        if (!main) return;

        const panel = document.createElement("section");
        panel.id = "khi-geometry";
        panel.className = "khi-geometry";

        const telemetry = document.createElement("div");
        telemetry.className = "khi-geometry-telemetry";
        telemetry.textContent =
            "KHI.SEC // AUTH.NODE.01";

        const canvas = document.createElement("canvas");
        canvas.className = "khi-emblem";
        canvas.setAttribute("aria-hidden", "true");

        const identity = document.createElement("div");
        identity.className = "khi-identity";

        const japanese = document.createElement("div");
        japanese.className = "khi-brand-ja";
        japanese.lang = "ja";
        japanese.textContent = "黒鉄重工";

        const english = document.createElement("div");
        english.className = "khi-brand-en";
        english.lang = "en";
        english.textContent =
            "KUROGANE HEAVY INDUSTRIES";

        const subtitle = document.createElement("div");
        subtitle.className = "khi-subtitle";
        subtitle.textContent =
            "鏡・統合認証端末 / KAGAMI AUTH TERMINAL";

        const pause = document.createElement("button");
        pause.type = "button";
        pause.className = "khi-motion-control";

        identity.append(japanese, english, subtitle);
        panel.append(telemetry, canvas, identity, pause);
        main.prepend(panel);

        const ctx = canvas.getContext("2d");
        if (!ctx) {
            canvas.hidden = true;
            pause.hidden = true;
            return;
        }

        const motion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        let paused = motion.matches;
        let phase = 0;
        let previous = 0;
        let frameId = 0;
        let authenticating = false;

        function updateControl() {
            pause.textContent = paused
                ? "動作再開 / RESUME MOTION"
                : "動作停止 / PAUSE MOTION";

            pause.setAttribute(
                "aria-pressed",
                String(paused)
            );
        }

        function project(x, y, z, cx, cy, scale) {
            const a = phase;
            const b = 0.38 +
                Math.sin(phase * 0.4) * 0.15;

            let X = x * Math.cos(a) +
                z * Math.sin(a);

            let Z = -x * Math.sin(a) +
                z * Math.cos(a);

            let Y = y * Math.cos(b) -
                Z * Math.sin(b);

            Z = y * Math.sin(b) +
                Z * Math.cos(b);

            const perspective = 330 / (330 + Z);

            return [
                cx + X * perspective * scale,
                cy + Y * perspective * scale,
                Z
            ];
        }

        function line(a, b, opacity) {
            ctx.strokeStyle =
                `rgba(227,113,57,${opacity})`;

            ctx.beginPath();
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(b[0], b[1]);
            ctx.stroke();
        }

        function draw() {
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;

            if (!w || !h) return;

            const dpr = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            const pw = Math.round(w * dpr);
            const ph = Math.round(h * dpr);

            if (
                canvas.width !== pw ||
                canvas.height !== ph
            ) {
                canvas.width = pw;
                canvas.height = ph;
            }

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2;
            const scale = Math.min(w / 290, h / 260);
            const radius = 85;

            const p = (x, y, z) =>
                project(x, y, z, cx, cy, scale);

            // Wireframe sphere and phosphor points.

            ctx.lineWidth = 0.7;

            for (let j = 0; j < 9; j++) {
                const lat =
                    -Math.PI / 2 + j * Math.PI / 8;

                for (let i = 0; i < 48; i++) {
                    const lon = i * Math.PI / 24;
                    const next = lon + Math.PI / 24;

                    const v = p(
                        radius * Math.cos(lat) *
                            Math.cos(lon),
                        radius * Math.sin(lat),
                        radius * Math.cos(lat) *
                            Math.sin(lon)
                    );

                    const q = p(
                        radius * Math.cos(lat) *
                            Math.cos(next),
                        radius * Math.sin(lat),
                        radius * Math.cos(lat) *
                            Math.sin(next)
                    );

                    line(v, q, 0.18);

                    if (i % 2 === 0) {
                        ctx.fillStyle = v[2] < 0
                            ? "#E37139"
                            : "#784028";

                        ctx.fillRect(
                            v[0], v[1], 1.4, 1.4
                        );
                    }
                }
            }

            for (let i = 0; i < 12; i++) {
                const lon = i * Math.PI / 6;

                for (let j = 0; j < 32; j++) {
                    const a =
                        -Math.PI / 2 + j * Math.PI / 32;

                    const b = a + Math.PI / 32;

                    line(
                        p(
                            radius * Math.cos(a) *
                                Math.cos(lon),
                            radius * Math.sin(a),
                            radius * Math.cos(a) *
                                Math.sin(lon)
                        ),
                        p(
                            radius * Math.cos(b) *
                                Math.cos(lon),
                            radius * Math.sin(b),
                            radius * Math.cos(b) *
                                Math.sin(lon)
                        ),
                        0.16
                    );
                }
            }

            // Original nested octahedral emblem.

            const vertices = [
                [0, -70, 0],
                [65, 0, 0],
                [0, 70, 0],
                [-65, 0, 0],
                [0, 0, 65],
                [0, 0, -65]
            ];

            const edges = [
                [0, 1], [1, 2], [2, 3], [3, 0],
                [0, 4], [1, 4], [2, 4], [3, 4],
                [0, 5], [1, 5], [2, 5], [3, 5]
            ];

            ctx.lineWidth = 1.5;

            for (const size of [1, 0.72]) {
                for (const [a, b] of edges) {
                    line(
                        p(...vertices[a].map(v => v * size)),
                        p(...vertices[b].map(v => v * size)),
                        size === 1 ? 0.9 : 0.7
                    );
                }
            }

            // Calibration rings.

            ctx.lineWidth = 0.8;
            ctx.strokeStyle = "#784028";
            ctx.beginPath();

            ctx.arc(
                cx, cy, 105 * scale,
                0, Math.PI * 2
            );

            ctx.stroke();

            ctx.strokeStyle = "#E37139";

            for (const a of [-phase, Math.PI - phase]) {
                ctx.beginPath();

                ctx.arc(
                    cx, cy, 105 * scale,
                    a, a + 0.6
                );

                ctx.stroke();
            }

            // Radial calibration markers.

            for (let i = 0; i < 72; i++) {
                const a = i * Math.PI / 36;
                const inner = 109 * scale;

                const outer =
                    (i % 6 === 0 ? 116 : 112) * scale;

                line(
                    [
                        cx + Math.cos(a) * inner,
                        cy + Math.sin(a) * inner
                    ],
                    [
                        cx + Math.cos(a) * outer,
                        cy + Math.sin(a) * outer
                    ],
                    i % 6 === 0 ? 0.8 : 0.35
                );
            }

            line(
                [cx - 130 * scale, cy],
                [cx - 90 * scale, cy],
                0.4
            );

            line(
                [cx + 90 * scale, cy],
                [cx + 130 * scale, cy],
                0.4
            );

            // Central KAGAMI character.

            ctx.fillStyle = "#E37139";
            ctx.textAlign = "center";

            ctx.font =
                `${30 * scale}px "M PLUS 1 Code", monospace`;

            ctx.fillText(
                "鏡",
                cx,
                cy + 10 * scale
            );
        }

        function animate(now) {
            const dt = Math.min(
                now - (previous || now),
                40
            );

            previous = now;

            if (!paused) {
                phase += dt *
                    (authenticating ? 0.00162 : 0.00054);
            }

            draw();

            if (!paused && !document.hidden) {
                frameId = requestAnimationFrame(animate);
            }
        }

        function restart() {
            cancelAnimationFrame(frameId);
            previous = 0;
            draw();

            if (!paused && !document.hidden) {
                frameId = requestAnimationFrame(animate);
            }
        }

        pause.addEventListener("click", () => {
            paused = !paused;
            updateControl();
            restart();
        });

        motion.addEventListener("change", event => {
            paused = event.matches;
            updateControl();
            restart();
        });

        document.addEventListener(
            "visibilitychange",
            restart
        );

        document.addEventListener(
            "khi:auth-start",
            () => {
                authenticating = true;
            }
        );

        window.addEventListener("pageshow", () => {
            authenticating = false;
            restart();
        });

        new ResizeObserver(draw).observe(canvas);

        if (document.fonts) {
            document.fonts.ready.then(draw);
        }

        updateControl();
        restart();
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initialize,
            { once: true }
        );
    } else {
        initialize();
    }
})();
