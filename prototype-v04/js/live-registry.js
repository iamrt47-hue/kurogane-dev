
// KUROGANE HEAVY INDUSTRIES / 黒鉄重工
// Hi-SYS LIVE CORPORATE REGISTRY
// REV.04.04-E.09-C
// Local development only.
// No arbitrary URLs or live application launches.

export function createLiveRegistry({
    enabled,
    render,
    language,
    tr,
    fetcher = globalThis.fetch
}) {

    let generation = 0;
    let state = "idle";
    let data = null;
    let controller;

    const authenticatedMode =
        location.port === "8095" &&
        location.pathname.startsWith("/mainframe/");

    const labels = {

        loading: [
            "照会中",
            "QUERYING DATABASE"
        ],

        error: [
            "照会失敗",
            "DATABASE QUERY FAILED"
        ],

        ready: [
            "DB応答確認",
            "DB RESPONSE RECEIVED"
        ],

        idle: [
            "ローカル",
            "LOCAL"
        ],

        source: [
            "企業データベース",
            "CORPORATE DATABASE"
        ],

        facilities: [
            "施設台帳",
            "FACILITY REGISTRY"
        ],

        development: [
            "開発中",
            "DEVELOPMENT"
        ],

        operational: [
            "運用段階",
            "OPERATIONAL"
        ],

        maintenance: [
            "保守中",
            "MAINTENANCE"
        ],

        retired: [
            "廃止",
            "RETIRED"
        ],

        planned: [
            "計画中",
            "PLANNED"
        ],

        unknown: [
            "未計測",
            "UNKNOWN"
        ],

        healthy: [
            "正常",
            "HEALTHY"
        ],

        degraded: [
            "性能低下",
            "DEGRADED"
        ],

        unreachable: [
            "到達不能",
            "UNREACHABLE"
        ],

        lifecycle: [
            "登録状態",
            "LIFECYCLE"
        ],

        health: [
            "記録上の稼働状態",
            "RECORDED HEALTH"
        ],

        checked: [
            "確認日時",
            "CHECKED AT"
        ],

        empty: [
            "該当なし",
            "NO RECORDS"
        ],

        retry: [
            "再度コマンドを入力",
            "RETRY COMMAND"
        ],

        archive: [
            "記録閲覧未実装",
            "ARCHIVE NOT IMPLEMENTED"
        ],

        unavailable: [
            "該当システムなし",
            "SYSTEM NOT FOUND"
        ]
    };


    function pair(ja, en) {

        return language() === "ja"
            ? ja
            : language() === "en"
                ? en
                : ja + " / " + en;
    }


    function label(k) {

        return labels[k]
            ? pair(...labels[k])
            : String(k);
    }


    const dynamic = new Set([
        "ls",
        "systems",
        "divisions",
        "facilities",
        "search",
        "profile",
        "status",
        "systemStatus"
    ]);


    async function get(path, signal) {

        const response = await fetcher(
            "/api/v1/" + path,
            {
                signal,
                cache: "no-store",
                credentials: "same-origin"
            }
        );

        if (
            authenticatedMode &&
            response.status === 401
        ) {

            location.replace("/auth/login");

            throw Error("Session expired");
        }

        if (!response.ok) {

            throw Error("HTTP " + response.status);
        }

        return response.json();
    }


    async function load(view) {

        if (!enabled) return;

        const id = ++generation;

        controller?.abort();

        if (!dynamic.has(view.kind)) {

            state = "idle";
            data = null;

            return;
        }

        const current = new AbortController();

        controller = current;

        state = "loading";
        data = null;

        const timer = setTimeout(
            () => current.abort(),
            8000
        );

        try {

            const code =
                view.system?.key.toUpperCase();

            let result;

            switch (view.kind) {

                case "profile":

                    result = await get(
                        "systems/" +
                        encodeURIComponent(code),
                        current.signal
                    );

                    break;


                case "systemStatus":

                case "status":

                    result = await get(
                        "status",
                        current.signal
                    );

                    break;


                case "divisions":

                    result = await get(
                        "divisions",
                        current.signal
                    );

                    break;


                case "facilities":

                    result = await get(
                        "facilities",
                        current.signal
                    );

                    break;


                case "search": {

                    const q =
                        view.arg === "fintech"
                            ? "financial"
                            : view.arg;

                    result = await get(
                        "search?" +
                        new URLSearchParams({ q }),
                        current.signal
                    );

                    break;
                }


                default:

                    result = await get(
                        "systems",
                        current.signal
                    );
            }

            if (id !== generation) return;

            if (
                !result ||
                typeof result !== "object" ||
                (
                    view.kind !== "profile" &&
                    !Array.isArray(
                        result.systems ??
                        result.divisions ??
                        result.facilities
                    )
                )
            ) {

                throw Error("Invalid response");
            }

            data = result;
            state = "ready";

        } catch {

            if (id === generation) {

                state = "error";
            }

        } finally {

            clearTimeout(timer);

            if (id === generation) {

                render();
            }
        }
    }


    function listing(rows) {

        return rows.map(x =>
            `${String(x.id).padStart(2, "0")}  ` +
            `${x.name}  ` +
            `[${label(x.lifecycle_state)}]\n` +
            `    ${pair(
                x.description_ja,
                x.description_en
            )}`
        ).join("\n\n");
    }


    function status(rows) {

        return rows.map(x =>
            `${x.name}  [${label(x.health)}]\n` +
            `    ${label("lifecycle")}: ` +
            `${label(x.lifecycle_state)}\n` +
            `    ${label("checked")}: ` +
            `${x.checked_at ?? "—"}`
        ).join("\n\n");
    }


    function output(view, fallback) {

        if (!enabled) {

            return fallback;
        }

        if (view.kind === "archive") {

            return label("archive");
        }

        if (!dynamic.has(view.kind)) {

            return fallback;
        }

        if (state === "loading") {

            return label("loading");
        }

        if (state !== "ready") {

            return (
                label("error") +
                "\n" +
                label("retry")
            );
        }

        let title = "";
        let body = "";

        switch (view.kind) {

            case "profile":

                title = tr("profile");

                body =
                    data.name +
                    "\n" +
                    pair(
                        data.description_ja,
                        data.description_en
                    ) +
                    "\n\n" +
                    pair(
                        data.division_ja,
                        data.division_en
                    ) +
                    "\n" +
                    label("lifecycle") +
                    ": " +
                    label(data.lifecycle_state);

                break;


            case "status":

            case "systemStatus":

                title = label("health");

                body = status(
                    data.systems.filter(x =>
                        view.kind === "status" ||
                        x.system_code ===
                            view.system.key.toUpperCase()
                    )
                );

                break;


            case "divisions":

                title = tr("divisions");

                body = data.divisions.map(x =>
                    x.code +
                    "  " +
                    pair(
                        x.name_ja,
                        x.name_en
                    )
                ).join("\n");

                break;


            case "facilities":

                title = label("facilities");

                body = data.facilities.map(x =>
                    x.facility_code +
                    "  " +
                    pair(
                        x.name_ja,
                        x.name_en
                    ) +
                    " / " +
                    pair(
                        x.city_ja,
                        x.city_en
                    )
                ).join("\n");

                break;


            default:

                title = tr(
                    view.kind === "search"
                        ? "searchResults"
                        : "directory"
                );

                body = listing(data.systems);
        }

        const source =
            title +
            "\n────────────────────────────\n" +
            (body || label("empty")) +
            "\n\n" +
            label("source");

        if (!authenticatedMode) {

            return source + "\n" + tr("noauth");
        }

        return source;
    }


    return {
        enabled,
        load,
        output,
        header: () => label(state)
    };
}
