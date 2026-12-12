import { Router } from "express";

import {
    authenticateAdmin
} from "../middlewares/auth.middleware.js";

import {
    getWeddingController,
    updateWeddingController
} from "../controllers/wedding.controller.js";


const router = Router();

router.use(authenticateAdmin);

router.get(
    "/",
    getWeddingController
);

router.patch(
    "/",
    updateWeddingController
);

export default router;