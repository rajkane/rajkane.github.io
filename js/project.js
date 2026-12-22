const labels = document.currentScript.dataset;

function writeWithFallback(text) {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    if (!copied) throw new Error("The browser rejected the copy command.");
}

async function copyCode(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }
    writeWithFallback(text);
}

function setButtonState(button, icon, label, title) {
    icon.textContent = label;
    button.title = title;
    button.setAttribute("aria-label", title);
}

function initCodeCopyButtons() {
    document.querySelectorAll(".project-content pre > code").forEach((code) => {
        const pre = code.parentElement;
        const wrapper = document.createElement("div");
        const button = document.createElement("button");
        const icon = document.createElement("span");

        wrapper.className = "code-block";
        pre.replaceWith(wrapper);
        wrapper.appendChild(pre);

        button.type = "button";
        button.className = "code-copy";
        icon.className = "copy-icon";
        icon.setAttribute("aria-hidden", "true");
        setButtonState(button, icon, "⧉", labels.copyCode);
        button.appendChild(icon);
        wrapper.appendChild(button);

        button.addEventListener("click", async () => {
            try {
                await copyCode(code.textContent);
                setButtonState(button, icon, "✓", labels.copied);
            } catch (error) {
                console.error("Could not copy project code:", error);
                setButtonState(button, icon, "!", labels.copyFailed);
            }
            window.setTimeout(() => {
                setButtonState(button, icon, "⧉", labels.copyCode);
            }, 1800);
        });
    });
}

document.addEventListener("DOMContentLoaded", initCodeCopyButtons);
