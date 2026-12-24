
// KUROGANE HEAVY INDUSTRIES / 黒鉄重工
// ENTERPRISE NAVIGATION ENGINE
// REV.05-C.01
// LOCAL DEVELOPMENT

(() => {

    "use strict";

    if (
        !location.pathname.startsWith("/mainframe/")
    ) return;

    const $ = selector =>
        document.querySelector(selector);

    const entry = $("#entry");
    const output = $("#output");

    const reducedMotion = matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let transferring = false;

    let commandGeneration = 0;


    // ========================================
    // VERIFIED EMPLOYEE IDENTITY
    // ========================================

    async function whoami() {

        const generation = ++commandGeneration;

        output.textContent =
            "KHI:> id.scan\n\n" +
            "照会中 / QUERYING IDENTITY...";

        try {

            const response = await fetch(
                "/auth/session",
                {
                    credentials: "same-origin",
                    cache: "no-store",
                    signal: AbortSignal.timeout(8000)
                }
            );

            if (generation !== commandGeneration) return;

            if (response.status === 401) {

                location.replace("/connect");

                return;
            }

            if (!response.ok) {

                throw Error(
                    "Identity unavailable"
                );
            }

            const session = await response.json();

            if (generation !== commandGeneration) return;

            if (
                session.authenticated !== true ||
                !Array.isArray(session.roles) ||
                !session.roles.includes("hisys_access")
            ) {

                throw Error(
                    "Invalid identity response"
                );
            }

            output.textContent = [

                "KHI:> id.scan",

                "",

                "職員認証 / EMPLOYEE IDENTITY",

                "────────────────────────────",

                "EMPLOYEE  : " +
                    String(session.username).toUpperCase(),

                "NAME      : " +
                    String(session.name),

                "AUTHORITY : " +
                    String(session.identity_provider),

                "SYSTEM    : " +
                    String(session.system),

                "ACCESS    : " +
                    session.roles.join(", "),

                "",

                "認証確認 / IDENTITY VERIFIED [ OK ]"

            ].join("\n");

        } catch {

            if (generation !== commandGeneration) return;

            output.textContent =
                "KHI:> id.scan\n\n" +
                "認証確認失敗 / IDENTITY CHECK FAILED\n" +
                "[ FAIL ]";
        }
    }


    // ========================================
    // INDUSTRIAL RETURN TRANSITION
    // ========================================

    function element(tag, text, className) {

        const node = document.createElement(tag);

        if (text) node.textContent = text;

        if (className) node.className = className;

        return node;
    }


    function stage(parent, label, result) {

        const row = element(
            "div", "", "khi-return-stage"
        );

        row.append(
            element("span", label),
            element("span", result)
        );

        const bar = element(
            "div", "", "khi-return-bar"
        );

        parent.append(row, bar);
    }


    function home() {

        if (transferring) return;

        transferring = true;

        commandGeneration++;

        const screen = element(
            "section", "", "khi-return-screen"
        );

        screen.setAttribute(
            "role", "status"
        );

        const frame = element(
            "div", "", "khi-return-frame"
        );

        frame.append(
            element(
                "div",
                "/// KHI // RETURN.PROTOCOL.01",
                "khi-return-header"
            )
        );

        const geometry = element(
            "div", "", "khi-return-geometry"
        );

        geometry.setAttribute(
            "aria-hidden", "true"
        );

        geometry.append(
            element(
                "div", "", "khi-return-ring"
            ),
            element(
                "div", "", "khi-return-diamond"
            )
        );

        frame.append(
            geometry,
            element(
                "h2",
                "企業入口 / CORPORATE PORTAL"
            ),
            element(
                "p",
                "SOURCE : Hi-SYS"
            ),
            element(
                "p",
                "DESTINATION : KHI.CORP / EMBLEM.01"
            )
        );

        stage(
            frame,
            "転送要求 / NAVIGATION REQUEST",
            "[ OK ]"
        );

        frame.append(
            element(
                "p",
                "セッション維持 / NO LOGOUT REQUESTED"
            ),
            element(
                "p",
                "企業入口へ移動 / RETURNING TO PORTAL"
            )
        );

        screen.append(frame);

        document.body.append(screen);

        $("main").inert = true;

        // Visual handoff only.
        // No simulated server-side progress.

        setTimeout(
            () => location.assign("/corporate/"),
            reducedMotion.matches ? 0 : 350
        );
    }


    // ========================================
    // COMMAND DISPATCH
    // ========================================

    document.addEventListener(
        "submit",
        event => {

            if (event.target.id !== "command") return;

            commandGeneration++;

            const command =
                entry.value.trim().toLowerCase();

            if (
                command !== "home" &&
                command !== "whoami" && command !== "id.scan"
            ) return;

            event.preventDefault();

            event.stopImmediatePropagation();

            entry.value = "";

            if (command === "home") {

                home();

            } else {

                whoami();
            }

        },
        true
    );


    // Invalidate outstanding identity output
    // when another terminal action is selected.

    document.addEventListener(
        "click",
        event => {

            if (
                event.target.closest(
                    "[data-c], [data-lang], #motion"
                )
            ) commandGeneration++;

        },
        true
    );


    // ========================================
    // NAVIGATION CONTROLS
    // ========================================

    const nav = element(
        "nav", "", "khi-enterprise-navigation"
    );

    nav.setAttribute(
        "aria-label",
        "Enterprise navigation / 企業ナビゲーション"
    );

    const homeButton = element(
        "button",
        "企業入口 / CORPORATE PORTAL"
    );

    homeButton.type = "button";

    homeButton.addEventListener(
        "click", home
    );

    const identityButton = element(
        "button",
        "職員識別 / ID.SCAN"
    );

    identityButton.type = "button";

    identityButton.addEventListener(
        "click", whoami
    );

    nav.append(
        homeButton,
        identityButton
    );

    $("footer").before(nav);


    window.addEventListener(
        "pageshow",
        () => {

            $(".khi-return-screen")?.remove();

            $("main").inert = false;

            transferring = false;
        }
    );

})();
