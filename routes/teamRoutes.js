import { Router } from "express";
import { updateTeam, deleteTeam } from "../controllers/teamController.js";

const router = Router();

router.put("/:id", updateTeam);
router.delete("/:id", deleteTeam);

export default router;