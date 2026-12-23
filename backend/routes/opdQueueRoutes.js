
const express = require("express");
const router = express.Router();

const {
    getAllTokens,
    getTokenById,
    createToken,
    callNextPatient,
    updateTokenStatus
} = require("../controllers/opdQueueController");

// Get all OPD tokens
router.get("/", getAllTokens);

// Call next waiting patient
router.patch("/call-next", callNextPatient);

// Generate new token
router.post("/", createToken);

// Get token by ID
router.get("/:id", getTokenById);

// Update token status
router.patch("/:id/status", updateTokenStatus);

module.exports = router;
