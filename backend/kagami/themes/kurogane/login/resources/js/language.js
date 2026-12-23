
// KUROGANE HEAVY INDUSTRIES
// 黒鉄重工・統一言語規格
// KAGAMI LANGUAGE ENGINE
// REV.04.04-E.05

(() => {
    "use strict";

    const STORAGE_KEY = "khi.locale.mode";
    const MODES = ["dual", "ja", "en"];

    let mode = "dual";

    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (MODES.includes(stored)) {
            mode = stored;
        }
    } catch {
        // Continue with bilingual defaults.
    }

    function translate(ja, en) {
        if (mode === "ja") return ja;
        if (mode === "en") return en;
        return `${ja} / ${en}`;
    }

    function initialize() {
        const main = document.querySelector(
            ".pf-v5-c-login__main"
        );

        if (!main) return;

        if (document.getElementById("khi-language")) {
            return;
        }

        const panel = document.createElement("section");
        panel.id = "khi-language";
        panel.className = "khi-language";

        const heading = document.createElement("div");
        heading.className = "khi-language-heading";

        const controls = document.createElement("div");
        controls.className = "khi-language-controls";

        const choices = [
            ["dual", "日本語 / EN"],
            ["ja", "日本語"],
            ["en", "ENGLISH"]
        ];

        const buttons = new Map();

        for (const [value, label] of choices) {
            const button = document.createElement("button");

            button.type = "button";
            button.textContent = label;

            button.addEventListener("click", () => {
                mode = value;

                try {
                    localStorage.setItem(
                        STORAGE_KEY,
                        mode
                    );
                } catch {
                    // Preference storage is optional.
                }

                apply();
            });

            controls.appendChild(button);
            buttons.set(value, button);
        }

        const footer = document.createElement("div");
        footer.className = "khi-terminal-footer";

        const warning = document.createElement("div");
        warning.className = "khi-terminal-warning";

        const clock = document.createElement("div");
        clock.className = "khi-terminal-clock";

        footer.append(warning, clock);
        panel.append(heading, controls, footer);
        main.appendChild(panel);

        function updateClock() {
            clock.textContent =
                "KHI.SEC // " +
                new Date().toISOString()
                    .slice(0, 19)
                    .replace("T", " ") +
                " UTC";
        }

        function apply() {
            heading.textContent = translate(
                "言語設定",
                "LANGUAGE CONFIGURATION"
            );

            warning.textContent = translate(
                "警告：許可された職員のみアクセス可能",
                "WARNING: AUTHORIZED PERSONNEL ONLY"
            );

            for (const [value, button] of buttons) {
                button.setAttribute(
                    "aria-pressed",
                    String(value === mode)
                );
            }

            const subtitle = document.querySelector(
                ".khi-subtitle"
            );

            if (subtitle) {
                subtitle.textContent = translate(
                    "鏡・統合認証端末",
                    "KAGAMI AUTH TERMINAL"
                );
            }

            const ja = document.querySelector(
                ".khi-brand-ja"
            );

            const en = document.querySelector(
                ".khi-brand-en"
            );

            if (ja) ja.hidden = mode === "en";
            if (en) en.hidden = mode === "ja";

            const descriptions =
                document.querySelectorAll(
                    ".khi-auth-description"
                );

            for (const description of descriptions) {
                if (!description.dataset.ja) {
                    const parts =
                        description.textContent.split(" / ");

                    if (parts.length !== 2) continue;

                    description.dataset.ja = parts[0];
                    description.dataset.en = parts[1];
                }

                description.textContent = translate(
                    description.dataset.ja,
                    description.dataset.en
                );
            }

            const authHeading = document.querySelector(
                ".khi-auth-heading span"
            );

            if (authHeading) {
                authHeading.textContent = translate(
                    "認証処理",
                    "AUTHENTICATION"
                );
            }
        }

        updateClock();
        setInterval(updateClock, 1000);
        apply();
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
