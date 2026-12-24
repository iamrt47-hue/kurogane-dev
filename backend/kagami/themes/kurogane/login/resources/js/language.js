
// KUROGANE HEAVY INDUSTRIES
// 黒鉄重工・統一言語規格
// KAGAMI LANGUAGE ENGINE
// REV.04.04-E.08-A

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
        // Preference storage is optional.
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

        const nativeSelector = document.getElementById(
            "login-select-toggle"
        );

        const nativeLocales = new Map();

        // Use only locale URLs supplied by Keycloak.
        // Never construct authentication destinations.

        if (nativeSelector) {
            for (const option of nativeSelector.options) {
                try {
                    const url = new URL(
                        option.value,
                        window.location.href
                    );

                    const locale =
                        url.searchParams.get("kc_locale");

                    if (
                        url.origin === window.location.origin &&
                        ["ja", "en"].includes(locale)
                    ) {
                        nativeLocales.set(locale, url.href);
                    }
                } catch {
                    // Preserve the native selector as fallback.
                }
            }
        }

        const canSynchronize =
            nativeLocales.has("ja") &&
            nativeLocales.has("en");

        const currentNativeLocale =
            document.documentElement.lang
                .toLowerCase()
                .split("-")[0];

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
                    // Continue without saved preference.
                }

                const target =
                    mode === "dual" ? "ja" : mode;

                if (
                    canSynchronize &&
                    currentNativeLocale !== target
                ) {
                    window.location.assign(
                        nativeLocales.get(target)
                    );

                    return;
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

        // Translate known static text only.
        // Unknown server-generated text remains untouched.

        const nativePairs = [
            [
                "#kc-page-title",
                "アカウントにサインイン",
                "Sign in to your account"
            ],
            [
                'label[for="username"] .pf-v5-c-form__label-text',
                "ユーザー名",
                "Username"
            ],
            [
                'label[for="username"] .pf-v5-c-form__label-text',
                "ユーザー名またはメールアドレス",
                "Username or email"
            ],
            [
                'label[for="password"] .pf-v5-c-form__label-text',
                "パスワード",
                "Password"
            ],
            [
                "#kc-login",
                "サインイン",
                "Sign In"
            ]
        ];

        const nativeLabels = [];

        if (document.getElementById("kc-form-login")) {
            for (const [selector, ja, en] of nativePairs) {
                const element =
                    document.querySelector(selector);

                if (!element) continue;

                const original =
                    element.textContent.trim();

                if (
                    original === ja ||
                    original.toLowerCase() ===
                        en.toLowerCase()
                ) {
                    nativeLabels.push({
                        element,
                        ja,
                        en
                    });
                }
            }
        }

        function applyNativeLabels() {
            for (const item of nativeLabels) {
                item.element.textContent =
                    translate(item.ja, item.en);
            }
        }

        // Synchronize dynamic custom status messages
        // without changing authentication state.

        const statusPairs = [
            [
                "認証入力待機中",
                "AWAITING AUTHENTICATION"
            ],
            [
                "認証要求処理中",
                "AUTHENTICATION REQUEST PENDING"
            ],
            [
                "警告表示を確認",
                "REVIEW SERVER MESSAGE"
            ]
        ];

        function translateStatus() {
            const status = document.querySelector(
                ".khi-auth-message"
            );

            if (!status) return;

            const current = status.textContent.trim();

            for (const [ja, en] of statusPairs) {
                if (
                    current === ja ||
                    current === en ||
                    current === `${ja} / ${en}`
                ) {
                    const next = translate(ja, en);

                    if (current !== next) {
                        status.textContent = next;
                    }

                    break;
                }
            }
        }

        function translateMotionControl() {
            const button = document.querySelector(
                ".khi-motion-control"
            );

            if (!button) return;

            const paused =
                button.getAttribute("aria-pressed") ===
                "true";

            const next = paused
                ? translate("動作再開", "RESUME MOTION")
                : translate("動作停止", "PAUSE MOTION");

            if (button.textContent !== next) {
                button.textContent = next;
            }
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

            applyNativeLabels();
            translateStatus();
            translateMotionControl();
        }

        // Observe only custom presentation components.

        const status = document.querySelector(
            ".khi-auth-message"
        );

        if (status) {
            new MutationObserver(translateStatus)
                .observe(status, {
                    childList: true,
                    characterData: true,
                    subtree: true
                });
        }

        const motion = document.querySelector(
            ".khi-motion-control"
        );

        if (motion) {
            new MutationObserver(translateMotionControl)
                .observe(motion, {
                    childList: true,
                    characterData: true,
                    subtree: true,
                    attributes: true,
                    attributeFilter: ["aria-pressed"]
                });
        }

        // Hide the duplicate native language control only
        // when both server-supplied locale URLs are valid.

        if (canSynchronize) {
            document.documentElement.classList.add(
                "khi-locale-synchronized"
            );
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
