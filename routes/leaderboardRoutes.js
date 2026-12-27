import { authenticate } from "../middleware/authMiddleware.js";
import { Router } from "express";
import {
  getLeaderboardById,
  updateLeaderboard,
  deleteLeaderboard,
} from "../controllers/leaderboardController.js";
import { createTeam, saveTeams } from "../controllers/teamController.js";

const router = Router();
router.use(authenticate);

router.get("/:id", getLeaderboardById);
router.put("/:id", updateLeaderboard);
router.delete("/:id", deleteLeaderboard);
router.post("/:leaderboardId/teams", createTeam);
router.put("/:leaderboardId/teams", saveTeams);

export default router;