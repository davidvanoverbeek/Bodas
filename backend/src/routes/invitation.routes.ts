import { Router } from "express";
import { authenticateAdmin } from "../middlewares/auth.middleware.js";
import {
    getAdminRsvpResponsesController
} from "../controllers/admin-rsvp.controller.js";

import {
    createInvitationController,
    getInvitationsController,
    getInvitationController,
    updateInvitationController,
    deactivateInvitationController,
    permanentlyDeleteInvitationController,
    regenerateInvitationTokenController
} from "../controllers/invitation.controller.js";

const router = Router();

router.use(authenticateAdmin);

router.post("/", createInvitationController);

router.get("/", getInvitationsController);
router.get("/responses", getAdminRsvpResponsesController);
router.get("/:id", getInvitationController);

router.patch("/:id", updateInvitationController);

router.post(
    "/:id/regenerate-link",
    regenerateInvitationTokenController
);

router.delete("/:id", deactivateInvitationController);

router.delete(
    "/:id/permanent",
    permanentlyDeleteInvitationController
);

export default router;