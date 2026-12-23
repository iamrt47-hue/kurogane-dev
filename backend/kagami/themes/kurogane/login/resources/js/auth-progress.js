
// KUROGANE HEAVY INDUSTRIES
// 黒鉄重工・認証処理表示機構
// KAGAMI AUTHENTICATION PROGRESS ENGINE
// REV.04.04-E.04

(() => {
    "use strict";

    function initialize() {
        if (document.getElementById("khi-auth-progress")) {
            return;
        }

        const main = document.querySelector(
            ".pf-v5-c-login__main"
        );

        if (!main) return;

        const panel = document.createElement("section");
        panel.id = "khi-auth-progress";
        panel.className = "khi-auth-progress";

        const prompt = document.createElement("div");
        prompt.className = "khi-auth-prompt";
        prompt.textContent = "KAGAMI:> auth --init";

        const heading = document.createElement("div");
        heading.className = "khi-auth-heading";

        const headingText = document.createElement("span");
        headingText.textContent =
            "認証処理 / AUTHENTICATION";

        const counter = document.createElement("span");
        counter.className = "khi-auth-counter";

        heading.append(headingText, counter);

        const taskContainer = document.createElement("div");
        taskContainer.className = "khi-auth-tasks";

        const status = document.createElement("div");
        status.className = "khi-auth-message";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");

        const definitions = [
            [
                "AUTH.RUNTIME",
                "認証端末初期化",
                "INITIALIZE AUTH TERMINAL"
            ],
            [
                "AUTH.FORM",
                "認証入力準備",
                "AUTHENTICATION FORM READY"
            ],
            [
                "AUTH.REQUEST",
                "認証要求送信",
                "SUBMIT AUTHENTICATION REQUEST"
            ],
            [
                "AUTH.RESPONSE",
                "認証応答待機",
                "AWAIT SERVER RESPONSE"
            ]
        ];

        const rows = new Map();

        for (const [id, ja, en] of definitions) {
            const row = document.createElement("div");
            row.className = "khi-auth-task";

            const identifier = document.createElement("div");
            identifier.className = "khi-auth-task-id";
            identifier.textContent = id;

            const description = document.createElement("div");
            description.className = "khi-auth-description";
            description.textContent = `${ja} / ${en}`;

            const barline = document.createElement("div");
            barline.className = "khi-auth-barline";

            const track = document.createElement("div");
            track.className = "khi-auth-track";
            track.setAttribute("aria-hidden", "true");

            for (let i = 0; i < 32; i++) {
                const segment = document.createElement("span");
                segment.className = "khi-auth-segment";
                track.appendChild(segment);
            }

            const indicator = document.createElement("span");
            indicator.className = "khi-auth-indicator";
            indicator.textContent = "[ -- ]";

            barline.append(track, indicator);
            row.append(identifier, description, barline);
            taskContainer.appendChild(row);

            rows.set(id, {
                row,
                indicator,
                state: "pending"
            });
        }

        function updateCounter() {
            const completed = [...rows.values()]
                .filter(item => item.state === "ok")
                .length;

            counter.textContent =
                `[${completed}/${rows.size}]`;
        }

        function setState(id, state) {
            const item = rows.get(id);
            if (!item) return;

            const indicators = {
                pending: "[ -- ]",
                running: "[ ... ]",
                required: "[ REQ ]",
                ok: "[ OK ]",
                failed: "[ FAIL ]"
            };

            item.state = state;
            item.row.dataset.state = state;
            item.indicator.textContent = indicators[state];

            updateCounter();
        }

        function setMessage(message) {
            status.textContent = message;
        }

        panel.append(
            prompt,
            heading,
            taskContainer,
            status
        );

        const forms = main.querySelectorAll(
            'form#kc-form-login[method="post"]'
        );
        
        if (!forms.length) return;

        const form = forms[0];

        form.before(panel);

        // These states describe actual local UI readiness,
        // not successful server authentication.

        setState("AUTH.RUNTIME", "ok");
        setState("AUTH.FORM", "ok");
        setState("AUTH.REQUEST", "required");

        setMessage(
            "認証入力待機中 / AWAITING AUTHENTICATION"
        );

        for (const authForm of forms) {
            authForm.addEventListener("submit", event => {
                if (event.defaultPrevented) return;

                // Do not read credentials.
                // Do not prevent or delay native submission.
                // Do not perform additional network requests.

                setState("AUTH.REQUEST", "running");
                setState("AUTH.RESPONSE", "running");

                setMessage(
                    "認証要求処理中 / AUTHENTICATION REQUEST PENDING"
                );

                document.dispatchEvent(
                    new CustomEvent("khi:auth-start")
                );
            });
        }

        // Restore readiness when navigating back.

        window.addEventListener("pageshow", () => {
            setState("AUTH.REQUEST", "required");
            setState("AUTH.RESPONSE", "pending");

            setMessage(
                "認証入力待機中 / AWAITING AUTHENTICATION"
            );
        });

        // Preserve native server error messages.

        const nativeError = main.querySelector(
            ".pf-m-danger, .alert-error"
        );

        if (nativeError) {
            setMessage(
                "警告表示を確認 / REVIEW SERVER MESSAGE"
            );
        }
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
