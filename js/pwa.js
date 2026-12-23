if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/service-worker.js", { updateViaCache: "none" })
        .then((registration) => {
            window.addEventListener("online", () => {
                registration.update().catch((error) => console.error("Could not update offline content:", error));
            });
        })
        .catch((error) => console.error("Could not enable offline content:", error));
}
