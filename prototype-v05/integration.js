
// KUROGANE HEAVY INDUSTRIES / 黒鉄重工
// CORPORATE INTEGRATION ENGINE
// REV.05-B

(() => {

    "use strict";

    const $ = selector =>
        document.querySelector(selector);

    const entry = $("#portal-entry");
    const form = $("#portal-command");
    const panel = $("#panel");
    const status = $("#status");
    const identity = $("#portal-identity");
    const transfer = $("#transfer-screen");

    const reducedMotion = matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let transferring = false;
    let controller = null;
    let generation = 0;
    let identityGeneration = 0;


    // ========================================
    // VERIFIED SESSION STATE
    // ========================================

    async function checkSession(signal) {

        const response = await fetch(
            "/auth/session",
            {
                credentials: "same-origin",
                cache: "no-store",
                signal
            }
        );

        if (response.status === 401) {

            return null;
        }

        if (!response.ok) {

            throw new Error(
                "Session service unavailable"
            );
        }

        const session = await response.json();

        if (
            session.authenticated !== true ||
            !Array.isArray(session.roles) ||
            !session.roles.includes("hisys_access")
        ) {

            throw new Error(
                "Invalid session response"
            );
        }

        return session;
    }


    function displayIdentity(session) {

        identity.textContent = session

            ? "認証済 / " +
                String(session.username).toUpperCase()

            : "未認証 / NOT SIGNED IN";
    }


    async function refreshIdentity() {

        const id = ++identityGeneration;

        try {

            const session = await checkSession();

            if (id === identityGeneration) {

                displayIdentity(session);
            }

        } catch {

            if (id === identityGeneration) {

                identity.textContent =
                    "確認失敗 / UNAVAILABLE";
            }
        }
    }


    // ========================================
    // CORPORATE INFORMATION PANELS
    // ========================================

    function showPanel(title, lines) {

        panel.replaceChildren();

        const heading =
            document.createElement("h2");

        heading.textContent = title;

        panel.append(heading);

        for (const line of lines) {

            const p =
                document.createElement("p");

            p.textContent = line;

            panel.append(p);
        }

        panel.hidden = false;
    }


    function showHelp() {

        showPanel(
            "操作案内 / COMMAND REFERENCE",
            [
                "connect — 接続 / Enter enterprise",
                "id.scan — 職員認証 / Employee identity",
                "ls — 企業索引 / Enterprise directory",
                "visual sphere — 球体 / Neural sphere",
                "visual emblem — 企業標章 / Emblem",
                "home — 企業入口 / Corporate portal",
                "clear — 画面消去 / Clear panel",
                "help — 操作案内 / Command reference"
            ]
        );

        status.textContent =
            "操作案内 / HELP";
    }


    async function showIdentity() {

        try {

            const session = await checkSession();

            displayIdentity(session);

            if (!session) {

                showPanel(
                    "鏡 / KAGAMI",
                    [
                        "未認証 / NO ACTIVE Hi-SYS SESSION",
                        "CONNECT — Authenticate through KAGAMI"
                    ]
                );

                return;
            }

            showPanel(
                "職員認証 / EMPLOYEE IDENTITY",
                [
                    "EMPLOYEE : " +
                        session.username.toUpperCase(),

                    "NAME : " + session.name,

                    "AUTHORITY : KAGAMI",

                    "ACCESS : " +
                        session.roles.join(", ")
                ]
            );

        } catch {

            showPanel(
                "鏡 / KAGAMI",
                [
                    "確認失敗 / SESSION CHECK FAILED",
                    "Please retry."
                ]
            );
        }
    }


    function showDirectory() {

        showPanel(
            "企業索引 / ENTERPRISE DIRECTORY",
            [
                "Hi-SYS // CORPORATE INFORMATION",
                "鏡 / KAGAMI // CENTRAL IDENTITY",
                "The protected corporate registry is available through Hi-SYS.",
                "Enter connect to access the registry."
            ]
        );

        status.textContent =
            "企業索引 / ENTERPRISE INDEX";
    }


    function showArchive() {

        showPanel(
            "機密記録 / CORPORATE ARCHIVE",
            [
                "保護領域 / PROTECTED AREA",
                "Corporate archive integration pending.",
                "No classified records are exposed by this portal."
            ]
        );

        status.textContent =
            "機密記録 / ARCHIVE";
    }


    // ========================================
    // SCI-FI TRANSFER ENGINE
    // ========================================

    function cancelTransfer() {

        generation++;

        controller?.abort();

        controller = null;

        transferring = false;

        transfer.hidden = true;

        entry.focus();
    }


    async function connect() {

        if (transferring) return;

        transferring = true;

        const id = ++generation;

        controller = new AbortController();

        const timeout = setTimeout(
            () => controller?.abort(),
            8000
        );

        transfer.hidden = false;

        $("#transfer-message").textContent =
            "認証確認 / IDENTITY CHECK";

        $("#transfer-result").textContent =
            "[ ... ]";

        $("#transfer-progress").className =
            "transfer-bar pending";

        $("#transfer-destination").textContent =
            "DESTINATION : KAGAMI / Hi-SYS";

        $("#transfer-cancel").focus();

        try {

            const session = await checkSession(
                controller.signal
            );

            if (id !== generation) return;

            displayIdentity(session);

            if (session) {

                $("#transfer-message").textContent =
                    "認証済 / SESSION VERIFIED";

                $("#transfer-result").textContent =
                    "[ OK ]";

                $("#transfer-progress").className =
                    "transfer-bar complete";

                $("#transfer-destination").textContent =
                    "DESTINATION : Hi-SYS";

            } else {

                $("#transfer-message").textContent =
                    "認証要求 / AUTHENTICATION REQUIRED";

                $("#transfer-result").textContent =
                    "[ REQ ]";

                $("#transfer-progress").className =
                    "transfer-bar required";

                $("#transfer-destination").textContent =
                    "DESTINATION : KAGAMI";
            }

            // Brief visual handoff, not simulated
            // authentication or loading progress.

            if (!reducedMotion.matches) {

                await new Promise(
                    resolve => setTimeout(resolve, 220)
                );
            }

            if (id !== generation) return;

            location.assign("/connect");

        } catch {

            if (id !== generation) return;

            $("#transfer-message").textContent =
                "接続失敗 / CONNECTION FAILED";

            $("#transfer-result").textContent =
                "[ FAIL ]";

            $("#transfer-progress").className =
                "transfer-bar failed";

            transferring = false;

        } finally {

            clearTimeout(timeout);
        }
    }


    // ========================================
    // COMMAND DISPATCH
    // ========================================

    function execute(raw) {

        const command = raw.trim().toLowerCase();

        entry.value = "";

        switch (command) {

            case "connect":
            case "access":

                connect();

                break;

            case "id.manage":
                window.open("/identity/account", "_blank", "noopener,noreferrer");
                break;
            case "id.scan":
            case "whoami":

                showIdentity();

                break;

            case "ls":
            case "systems":

                showDirectory();

                break;

            case "archive":

                showArchive();

                break;

            case "visual emblem":
            case "home":

                $('[data-mode="emblem"]').click();

                break;

            case "visual sphere":

                select("index");

                break;

            case "clear":

                panel.hidden = true;

                status.textContent =
                    "入力待機中 / AWAITING INPUT";

                break;

            case "help":

                showHelp();

                break;

            case "":

                break;

            default:

                status.textContent =
                    "不明なコマンド / UNKNOWN COMMAND";
        }

        if (!transferring) entry.focus();
    }


    form.addEventListener("submit", event => {

        event.preventDefault();

        execute(entry.value);
    });


    // ========================================
    // NAVIGATION
    // ========================================

    $("#connect-link").addEventListener(
        "click",
        event => {

            if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
            ) return;

            event.preventDefault();

            connect();
        }
    );


    $("#identity-control")
        .addEventListener("click", showIdentity);

    $("#portal-help")
        .addEventListener("click", showHelp);

    $("#transfer-cancel")
        .addEventListener("click", cancelTransfer);


    const modes = {

        archive: showArchive,
        system: connect,
        access: connect
    };


    document.addEventListener(
        "click",
        event => {

            const button =
                event.target.closest("[data-mode]");

            if (!button) return;

            const action = modes[button.dataset.mode];

            if (!action) return;

            event.preventDefault();

            event.stopImmediatePropagation();

            action();

        },
        true
    );


    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape" &&
                !transfer.hidden
            ) {

                event.preventDefault();

                event.stopImmediatePropagation();

                cancelTransfer();

                return;
            }

            if (
                event.ctrlKey ||
                event.metaKey ||
                event.altKey ||
                event.isComposing
            ) return;

            const action = {

                F2: showArchive,
                F3: connect,
                F4: connect

            }[event.key];

            if (!action) return;

            event.preventDefault();

            event.stopImmediatePropagation();

            action();

        },
        true
    );


    document.querySelector(".word")
        .addEventListener(
            "click",
            event => {

                event.preventDefault();

                event.stopImmediatePropagation();

                $('[data-mode="emblem"]').click();

            },
            true
        );


    window.addEventListener(
        "pageshow",
        () => {

            if (transferring) cancelTransfer();

            refreshIdentity();
        }
    );


    refreshIdentity();

})();
