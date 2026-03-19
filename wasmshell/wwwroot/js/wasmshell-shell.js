(() => {
    const statusSelector = "[data-shell-status]";
    const activeClass = "is-active";

    function setStatus(text) {
        document.querySelectorAll(statusSelector).forEach((node) => {
            node.textContent = text;
        });
    }

    function highlightAction(actionId) {
        document.querySelectorAll(".shell-action-button").forEach((node) => {
            node.classList.toggle(activeClass, node.dataset.actionId === actionId);
        });
    }

    function bindFrameEvents() {
        const frame = document.getElementById("battleisles-frame");
        if (!frame || frame.dataset.wasmshellBound === "true") {
            return;
        }

        frame.dataset.wasmshellBound = "true";
        frame.addEventListener("load", () => {
            setStatus("battleisles viewport ready");
        });
    }

    window.wasmshellShell = {
        trigger(actionId, side) {
            const payload = {
                type: "wasmshell-action",
                actionId,
                side,
                triggeredAt: new Date().toISOString()
            };
            const frame = document.getElementById("battleisles-frame");

            highlightAction(actionId);

            if (frame?.contentWindow) {
                frame.contentWindow.postMessage(payload, window.location.origin);
                setStatus(`sent ${side}:${actionId}`);
            } else {
                setStatus("battleisles frame not ready");
            }

            window.dispatchEvent(new CustomEvent("wasmshell:action", { detail: payload }));
            return false;
        }
    };

    window.addEventListener("message", (event) => {
        if (event.origin !== window.location.origin) {
            return;
        }

        if (!event.data || typeof event.data !== "object") {
            return;
        }

        if (event.data.type === "battleisles-status" && typeof event.data.message === "string") {
            setStatus(event.data.message);
        }
    });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bindFrameEvents, { once: true });
    } else {
        bindFrameEvents();
    }
})();
