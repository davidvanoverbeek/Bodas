import { Router } from "express";

import { authenticateAdmin } from "../middlewares/auth.middleware.js";

import {
    createInvitationController,
    getInvitationsController,
    getInvitationController,
    updateInvitationController,
    deactivateInvitationController
} from "../controllers/invitation.controller.js";

const router = Router();


router.use(authenticateAdmin);

router.post("/", createInvitationController);

router.get("/", getInvitationsController);

router.get("/:id", getInvitationController);

router.patch("/:id", updateInvitationController);

router.delete("/:id", deactivateInvitationController);

export default router;