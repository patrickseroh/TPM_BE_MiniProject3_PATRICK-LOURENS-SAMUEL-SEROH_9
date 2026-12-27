import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware.js";
import { uploadImage } from "../middleware/upload.js";
import { updateTeam, deleteTeam, uploadTeamImage} from "../controllers/teamController.js";

const router = Router();
router.use(authenticate);

router.put("/:id", updateTeam);
router.put("/:id/image", uploadImage, uploadTeamImage);
router.delete("/:id", deleteTeam);

export default router;