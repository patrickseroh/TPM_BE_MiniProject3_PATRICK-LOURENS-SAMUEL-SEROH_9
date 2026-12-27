import express from "express";
import path from "path";
import spaceRoutes from "./routes/spaceRoutes.js";
import leaderboardRoutes from "./routes/leaderboardRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import { fileURLToPath } from "url";
import "dotenv/config";
import authRoutes from "./routes/authRoutes.js";
import { UPLOAD_DIR } from "./middleware/upload.js";

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing in .env");
    process.exit(1);
}

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(UPLOAD_DIR));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "template", "index.html"));
});

app.get("/health", (req, res) => {
    res.json({status: "ok"});
})

app.use("/spaces", spaceRoutes);
app.use("/leaderboards", leaderboardRoutes);
app.use("/teams", teamRoutes);
app.use("/api/auth", authRoutes);

app.listen(port, () => {
    console.log(`Run in port: http://localhost:${port}`);
});