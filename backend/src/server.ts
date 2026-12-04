import "dotenv/config";
import app from "./app.js";
import { processSchema } from "zod/v4/core";

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutandose en http://localhost:${PORT}`);
});