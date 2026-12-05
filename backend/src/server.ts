import "dotenv/config";

import app from "./app.js";

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const server = app.listen(PORT, HOST, () => {
    console.log(`Wedding API escuchando en ${HOST}:${PORT}`);
});

server.on("error", (error) => {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
});