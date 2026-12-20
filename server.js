import express from "express";
import path from "path";
import spaceRoutes from "./routes/spaceRoutes.js";
import leaderboardRoutes from "./routes/leaderboardRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import { fileURLToPath } from "url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "template", "index.html"));
});

app.get("/health", (req, res) => {
    res.json({status: "ok"});
})

app.use("/spaces", spaceRoutes);
app.use("/leaderboards", leaderboardRoutes);
app.use("/teams", teamRoutes);

app.listen(port, () => {
    console.log(`Run in port: http://localhost:${port}`);
});