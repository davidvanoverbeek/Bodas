import { Router } from "express";

import { authenticateAdmin } from "../middlewares/auth.middleware.js";

import {
    exportInvitationsCsvController,
    exportInvitationsExcelController
} from "../controllers/export.controller.js";

const router = Router();

router.use(authenticateAdmin);

router.get(
    "/invitations.csv",
    exportInvitationsCsvController
);

router.get(
    "/invitations.xlsx",
    exportInvitationsExcelController
);

export default router;