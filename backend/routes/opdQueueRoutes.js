
const express = require("express");
const router = express.Router();

const {
    getAllTokens,
    getTokenById,
    createToken,
    callNextPatient,
    updateTokenStatus
} = require("../controllers/opdQueueController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Get all OPD tokens
router.get(
    "/",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    getAllTokens
);

// Call next waiting patient
router.patch(
    "/call-next",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    callNextPatient
);

// Generate new token
router.post(
    "/",
    protect,
    authorizeRoles("ADMIN", "RECEPTIONIST"),
    createToken
);

// Get token by ID
router.get(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    getTokenById
);

// Update token status
router.patch(
    "/:id/status",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    updateTokenStatus
);

module.exports = router;
