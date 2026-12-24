
// KUROGANE HEAVY INDUSTRIES / 黒鉄重工
// Hi-SYS AUTHENTICATED IDENTITY
// REV.04.04-E.09-C

async function initializeIdentity() {

    const authenticatedMode =
        location.port === "8095" &&
        location.pathname.startsWith("/mainframe/");

    if (!authenticatedMode) return;

    try {

        const response = await fetch(
            "/auth/session",
            {
                credentials: "same-origin",
                cache: "no-store"
            }
        );

        if (response.status === 401) {

            location.replace("/auth/login");
            return;
        }

        if (!response.ok) {

            throw new Error("Session unavailable");
        }

        const identity = await response.json();

        if (
            identity.authenticated !== true ||
            !Array.isArray(identity.roles) ||
            !identity.roles.includes("hisys_access")
        ) {

            location.replace("/auth/login");
            return;
        }

        const panel = document.createElement("nav");

        panel.id = "employee-session";

        panel.setAttribute(
            "aria-label",
            "Employee session / 職員認証"
        );

        const label = document.createElement("span");

        label.textContent =
            "認証済 / AUTHENTICATED // " +
            String(identity.username || "").toUpperCase() +
            " // " +
            String(identity.name || "");

        const logout = document.createElement("button");

        logout.type = "button";

        logout.textContent =
            "セッション終了 / LOGOUT";

        logout.addEventListener("click", async () => {

            logout.disabled = true;

            try {

                const result = await fetch(
                    "/auth/logout",
                    {
                        method: "POST",
                        credentials: "same-origin",
                        cache: "no-store"
                    }
                );

                if (!result.ok) {

                    throw new Error("Logout failed");
                }

                location.replace("/auth/session");

            } catch {

                logout.textContent =
                    "終了失敗 / LOGOUT FAILED";

                logout.disabled = false;
            }
        });

        panel.append(label, logout);

        document.querySelector("footer")
            .before(panel);

    } catch {

        const message = document.createElement("p");

        message.textContent =
            "認証確認失敗 / SESSION CHECK FAILED";

        document.querySelector("main")
            .prepend(message);
    }
}

initializeIdentity();
