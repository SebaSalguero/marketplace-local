const CONFIG = {
    API_URL:
        location.hostname === "localhost" ||
        location.hostname === "127.0.0.1"
            ? "http://localhost:3000"
            : "https://marketplace-local-production.up.railway.app"
};