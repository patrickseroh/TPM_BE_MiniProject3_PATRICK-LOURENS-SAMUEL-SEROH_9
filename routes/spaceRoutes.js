import { authenticate } from "../middleware/authMiddleware.js";
import { Router } from "express";
import {
  getSpaces,
  getSpaceById,
  createSpace,
  updateSpace,
  deleteSpace,
} from "../controllers/spaceController.js";
import {
  createLeaderboard,
  getLeaderboardsBySpace,
} from "../controllers/leaderboardController.js";

const router = Router();
router.use(authenticate);

router.get("/", getSpaces);
router.post("/", createSpace);
router.get("/:id", getSpaceById);
router.put("/:id", updateSpace);
router.delete("/:id", deleteSpace);

router.get("/:spaceId/leaderboards", getLeaderboardsBySpace);
router.post("/:spaceId/leaderboards", createLeaderboard);
export default router;