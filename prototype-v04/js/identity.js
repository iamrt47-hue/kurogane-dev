
// KUROGANE HEAVY INDUSTRIES / 黒鉄重工
// Hi-SYS TERMINAL INTERACTION ENGINE
// REV.04.04-E.10-B

const authenticatedMode =
    location.pathname.startsWith("/mainframe/");


// ========================================
// INDUSTRIAL AUDIO ENGINE
// ========================================

class TerminalAudio {

    constructor() {

        this.context = null;
        this.enabled = false;
        this.humEnabled = false;
        this.humNode = null;
        this.humGain = null;
    }


    async enable() {

        const AudioEngine =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioEngine) return false;

        try {

            if (!this.context) {

                this.context = new AudioEngine();
            }

            await this.context.resume();

            this.enabled =
                this.context.state === "running";

            return this.enabled;

        } catch {

            this.enabled = false;

            return false;
        }
    }


    disable() {

        this.enabled = false;

        this.stopHum();
    }


    pulse(
        frequency,
        duration,
        volume,
        type = "sine",
        endFrequency = frequency
    ) {

        if (
            !this.enabled ||
            !this.context ||
            this.context.state !== "running" ||
            document.hidden
        ) return;

        const ctx = this.context;

        const oscillator =
            ctx.createOscillator();

        const gain =
            ctx.createGain();

        const now = ctx.currentTime;

        oscillator.type = type;

        oscillator.frequency.setValueAtTime(
            frequency,
            now
        );

        oscillator.frequency.exponentialRampToValueAtTime(
            endFrequency,
            now + duration
        );

        gain.gain.setValueAtTime(
            0.0001,
            now
        );

        gain.gain.exponentialRampToValueAtTime(
            volume,
            now + 0.003
        );

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + duration
        );

        oscillator.connect(gain);

        gain.connect(ctx.destination);

        oscillator.onended = () => {

            oscillator.disconnect();

            gain.disconnect();
        };

        oscillator.start(now);

        oscillator.stop(now + duration);
    }


    key() {

        this.pulse(
            950 + Math.random() * 180,
            0.022,
            0.018,
            "triangle",
            480
        );
    }


    execute() {

        this.pulse(
            180,
            0.065,
            0.035,
            "triangle",
            65
        );
    }


    data() {

        this.pulse(
            720,
            0.018,
            0.009,
            "triangle",
            480
        );
    }


    success() {

        this.pulse(
            460,
            0.10,
            0.025,
            "sine",
            680
        );
    }


    failure() {

        this.pulse(
            180,
            0.14,
            0.025,
            "triangle",
            90
        );
    }


    startHum() {

        if (
            !this.enabled ||
            !this.humEnabled ||
            !this.context ||
            this.humNode ||
            document.hidden
        ) return;

        const ctx = this.context;

        this.humNode =
            ctx.createOscillator();

        this.humGain =
            ctx.createGain();

        this.humNode.type = "sine";

        this.humNode.frequency.value = 58;

        this.humGain.gain.value = 0.008;

        this.humNode.connect(this.humGain);

        this.humGain.connect(ctx.destination);

        this.humNode.start();
    }


    stopHum() {

        if (!this.humNode) return;

        this.humNode.stop();

        this.humNode.disconnect();

        this.humGain.disconnect();

        this.humNode = null;

        this.humGain = null;
    }
}


// ========================================
// TERMINAL CURSOR
// ========================================

function initializeCursor(entry) {

    const wrapper =
        document.createElement("div");

    wrapper.className = "khi-entry-wrap";

    entry.before(wrapper);

    wrapper.append(entry);

    const canvas =
        document.createElement("canvas");

    canvas.className = "khi-block-cursor";

    canvas.setAttribute(
        "aria-hidden",
        "true"
    );

    wrapper.append(canvas);

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let composing = false;


    function draw() {

        const active =
            document.activeElement === entry &&
            !composing &&
            entry.selectionStart ===
                entry.selectionEnd;

        wrapper.classList.toggle(
            "khi-cursor-active",
            active
        );

        const bounds =
            canvas.getBoundingClientRect();

        const ratio =
            window.devicePixelRatio || 1;

        const width =
            Math.round(bounds.width * ratio);

        const height =
            Math.round(bounds.height * ratio);

        if (canvas.width !== width) {

            canvas.width = width;
        }

        if (canvas.height !== height) {

            canvas.height = height;
        }

        ctx.setTransform(
            ratio, 0, 0, ratio, 0, 0
        );

        ctx.clearRect(
            0,
            0,
            bounds.width,
            bounds.height
        );

        if (!active) return;

        const css =
            getComputedStyle(entry);

        const fontSize =
            parseFloat(css.fontSize) || 14;

        ctx.font =
            `${css.fontWeight} ` +
            `${css.fontSize} ` +
            `${css.fontFamily}`;

        ctx.textBaseline = "middle";

        if ("letterSpacing" in ctx) {

            ctx.letterSpacing =
                css.letterSpacing === "normal"
                    ? "0px"
                    : css.letterSpacing;
        }

        const position =
            entry.selectionStart || 0;

        const prefix =
            entry.value.slice(0, position);

        const next =
            Array.from(
                entry.value.slice(position)
            )[0] || "";

        const padding =
            parseFloat(css.paddingLeft) || 0;

        const border =
            parseFloat(css.borderLeftWidth) || 0;

        const x =
            padding +
            border +
            ctx.measureText(prefix).width -
            entry.scrollLeft;

        const blockWidth =
            Math.max(
                7,
                ctx.measureText(
                    next || "M"
                ).width
            );

        const blockHeight =
            fontSize * 1.15;

        const y =
            (bounds.height - blockHeight) / 2;

        if (
            x < padding ||
            x > bounds.width - blockWidth
        ) {

            wrapper.classList.remove(
                "khi-cursor-active"
            );

            return;
        }

        ctx.fillStyle = "#E37139";

        ctx.fillRect(
            x,
            y,
            blockWidth,
            blockHeight
        );

        if (next) {

            ctx.fillStyle = "#000000";

            ctx.fillText(
                next,
                x,
                bounds.height / 2
            );
        }
    }


    for (const event of [
        "focus",
        "blur",
        "input",
        "click",
        "keyup",
        "scroll",
        "select"
    ]) {

        entry.addEventListener(
            event,
            () => requestAnimationFrame(draw)
        );
    }


    entry.addEventListener(
        "compositionstart",
        () => {

            composing = true;

            draw();
        }
    );


    entry.addEventListener(
        "compositionend",
        () => {

            composing = false;

            draw();
        }
    );


    document.addEventListener(
        "selectionchange",
        draw
    );


    window.addEventListener(
        "resize",
        draw
    );


    if (window.ResizeObserver) {

        new ResizeObserver(draw)
            .observe(wrapper);
    }


    document.fonts?.ready.then(draw);

    draw();

    return draw;
}


// ========================================
// TELETYPE RESPONSE ENGINE
// ========================================

function initializeTeletype(
    output,
    entry,
    audio
) {

    const reducedMotion =
        matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

    let enabled = !reducedMotion.matches;

    let frame = 0;

    let pendingCommand = null;

    let active = null;

    let lastSound = 0;


    function finish() {

        cancelAnimationFrame(frame);

        if (active) {

            active.node.textContent =
                active.fullText;
        }

        active = null;
    }


    function animate(text, command) {

        finish();

        observer.disconnect();

        const fullText =
            "KHI:> " +
            command +
            "\n\n" +
            text;

        const visual =
            document.createElement("span");

        visual.setAttribute(
            "aria-hidden",
            "true"
        );

        const accessible =
            document.createElement("span");

        accessible.className =
            "khi-sr-only";

        accessible.textContent =
            fullText;

        output.replaceChildren(
            accessible,
            visual
        );

        observer.observe(
            output,
            { childList: true }
        );

        const characters =
            Array.from(fullText);

        const duration =
            Math.min(
                1500,
                Math.max(
                    160,
                    characters.length * 4
                )
            );

        if (
            !enabled ||
            reducedMotion.matches
        ) {

            visual.textContent = fullText;

            return;
        }

        active = {
            node: visual,
            fullText
        };

        const started = performance.now();

        function step(now) {

            if (!active) return;

            const progress =
                Math.min(
                    1,
                    (now - started) / duration
                );

            const count =
                Math.floor(
                    characters.length *
                    progress
                );

            visual.textContent =
                characters
                    .slice(0, count)
                    .join("");

            if (
                now - lastSound > 55 &&
                progress < 1
            ) {

                audio.data();

                lastSound = now;
            }

            if (progress < 1) {

                frame =
                    requestAnimationFrame(step);

            } else {

                active = null;
            }
        }

        frame = requestAnimationFrame(step);
    }


    function capture(raw) {

        const command = raw.trim();

        if (!command) return;

        finish();

        audio.execute();

        if (
            /^(lang|visual|clear)(\s|$)/i
                .test(command)
        ) {

            pendingCommand = null;

            return;
        }

        pendingCommand = command.slice(0, 120);
    }


    const observer =
        new MutationObserver(() => {

            const text = output.textContent;

            finish();

            if (!pendingCommand) return;

            const header =
                document.querySelector(
                    "header [data-t=offline]"
                )?.textContent || "";

            const loading =
                /QUERYING DATABASE|照会中/
                    .test(header);

            if (loading) return;

            const command = pendingCommand;

            pendingCommand = null;

            animate(text, command);

            if (
                /DB RESPONSE RECEIVED|DB応答確認/
                    .test(header)
            ) {

                audio.success();

            } else if (
                /DATABASE QUERY FAILED|照会失敗/
                    .test(header)
            ) {

                audio.failure();
            }
        });


    observer.observe(
        output,
        { childList: true }
    );


    document.querySelector("#command")
        .addEventListener(
            "submit",
            () => capture(entry.value),
            true
        );


    document.addEventListener(
        "click",
        event => {

            const button =
                event.target.closest(
                    "button[data-c]"
                );

            if (button) {

                capture(button.dataset.c);
            }
        },
        true
    );


    document.addEventListener(
        "keydown",
        event => {

            if (event.key === "Escape") {

                finish();

                return;
            }

            if (
                event.altKey ||
                event.ctrlKey ||
                event.metaKey
            ) return;

            const command = {
                F1: "ls",
                F2: "archive",
                F3: "status",
                F4: "help"
            }[event.key];

            if (command) {

                capture(command);
            }
        },
        true
    );


    entry.addEventListener(
        "input",
        event => {

            if (!event.isComposing) {

                audio.key();
            }
        }
    );


    return {

        enabled: () => enabled,

        toggle: () => {

            enabled = !enabled;

            if (!enabled) finish();

            return enabled;
        },

        finish
    };
}


// ========================================
// TERMINAL CONTROL PANEL
// ========================================

function createControls(
    panel,
    audio,
    teletype
) {

    const sound =
        document.createElement("button");

    const hum =
        document.createElement("button");

    const typing =
        document.createElement("button");

    for (const button of [
        sound,
        hum,
        typing
    ]) {

        button.type = "button";
    }


    function refresh() {

        sound.textContent =
            audio.enabled
                ? "音響 / AUDIO [ ON ]"
                : "音響 / AUDIO [ OFF ]";

        sound.setAttribute(
            "aria-pressed",
            String(audio.enabled)
        );

        hum.textContent =
            audio.humEnabled
                ? "環境音 / HUM [ ON ]"
                : "環境音 / HUM [ OFF ]";

        hum.disabled = !audio.enabled;

        hum.setAttribute(
            "aria-pressed",
            String(audio.humEnabled)
        );

        typing.textContent =
            teletype.enabled()
                ? "電信 / TTY [ ON ]"
                : "電信 / TTY [ OFF ]";

        typing.setAttribute(
            "aria-pressed",
            String(teletype.enabled())
        );
    }


    sound.addEventListener(
        "click",
        async () => {

            if (audio.enabled) {

                audio.disable();

            } else {

                const available =
                    await audio.enable();

                if (available) {

                    audio.execute();

                    audio.startHum();
                }
            }

            refresh();
        }
    );


    hum.addEventListener(
        "click",
        () => {

            audio.humEnabled =
                !audio.humEnabled;

            if (audio.humEnabled) {

                audio.startHum();

            } else {

                audio.stopHum();
            }

            refresh();
        }
    );


    typing.addEventListener(
        "click",
        () => {

            teletype.toggle();

            refresh();
        }
    );


    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.hidden) {

                audio.stopHum();

            } else {

                audio.startHum();
            }
        }
    );


    window.addEventListener(
        "pagehide",
        () => audio.disable()
    );

    panel.append(
        sound,
        hum,
        typing
    );

    refresh();
}


// ========================================
// AUTHENTICATED EMPLOYEE IDENTITY
// ========================================

async function initializeIdentity() {

    if (!authenticatedMode) return;

    const entry =
        document.querySelector("#entry");

    const output =
        document.querySelector("#output");

    const audio =
        new TerminalAudio();

    const drawCursor =
        initializeCursor(entry);

    const teletype =
        initializeTeletype(
            output,
            entry,
            audio
        );

    document.querySelector("#command")
        .addEventListener(
            "submit",
            () => requestAnimationFrame(
                () => drawCursor?.()
            )
        );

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

            throw Error(
                "Session unavailable"
            );
        }

        const identity =
            await response.json();

        if (
            identity.authenticated !== true ||
            !Array.isArray(identity.roles) ||
            !identity.roles.includes(
                "hisys_access"
            )
        ) {

            location.replace("/auth/login");

            return;
        }

        const panel =
            document.createElement("nav");

        panel.id = "employee-session";

        panel.setAttribute(
            "aria-label",
            "Employee session / 職員認証"
        );

        const label =
            document.createElement("span");

        label.textContent =
            "認証済 / AUTHENTICATED // " +
            String(
                identity.username || ""
            ).toUpperCase() +
            " // " +
            String(identity.name || "");

        const logout =
            document.createElement("button");

        logout.type = "button";

        logout.textContent =
            "システム終了 / EXIT SYSTEM";

        logout.addEventListener(
            "click",
            async () => {

                logout.disabled = true;

                audio.disable();

                teletype.finish();

                try {

                    const result =
                        await fetch(
                            "/auth/logout",
                            {
                                method: "POST",
                                credentials:
                                    "same-origin",
                                cache: "no-store"
                            }
                        );

                    if (!result.ok) {

                        throw Error(
                            "Exit failed"
                        );
                    }

                    location.replace(
                        "/corporate/"
                    );

                } catch {

                    logout.textContent =
                        "終了失敗 / EXIT FAILED";

                    logout.disabled = false;
                }
            }
        );

        document.querySelector("#command").addEventListener("submit", event => {
            if (entry.value.trim().toLowerCase() === "id.manage") {
                event.preventDefault();
                event.stopImmediatePropagation();
                entry.value = "";
                window.open("/identity/account", "_blank", "noopener,noreferrer");
                return;
            }
            if (entry.value.trim().toLowerCase() !== "exit") return;
            event.preventDefault();
            event.stopImmediatePropagation();
            entry.value = "";
            logout.click();
        }, true);

        panel.append(label, logout);
        const kagamiManageButton = document.createElement("button");
        kagamiManageButton.type = "button";
        kagamiManageButton.textContent = "統合認証 / KAGAMI SSO";
        kagamiManageButton.addEventListener("click", () => {
            window.open("/identity/account", "_blank", "noopener,noreferrer");
        });
        panel.insertBefore(kagamiManageButton, logout);

        document.querySelector("footer")
            .before(panel);

        const controls =
            document.createElement("nav");

        controls.id =
            "khi-terminal-controls";

        controls.setAttribute(
            "aria-label",
            "Terminal controls / 端末制御"
        );

        panel.after(controls);

        createControls(
            controls,
            audio,
            teletype
        );

    } catch {

        const message =
            document.createElement("p");

        message.textContent =
            "認証確認失敗 / " +
            "SESSION CHECK FAILED";

        document.querySelector("main")
            .prepend(message);
    }
}


initializeIdentity();
