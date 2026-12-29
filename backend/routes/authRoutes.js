
const express = require("express");
const router = express.Router();

// Controllers
const {
    registerUser,
    loginUser,
    createStaffUser
} = require("../controllers/authController");

// Middleware
const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Public Routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Authenticated Profile
router.get("/profile", protect, (req, res) => {
    res.json({
        message: "Authentication successful",
        user: req.user
    });
});

// Patient-only Route
router.get(
    "/patient-area",
    protect,
    authorizeRoles("PATIENT"),
    (req, res) => {
        res.json({ message: "Welcome to Patient Area" });
    }
);

// Admin-only Route
router.get(
    "/admin-area",
    protect,
    authorizeRoles("ADMIN"),
    (req, res) => {
        res.json({ message: "Welcome to Admin Area" });
    }
);

// Admin-only Staff Registration
router.post(
    "/create-staff",
    protect,
    authorizeRoles("ADMIN"),
    createStaffUser
);
// Doctor-only Route
router.get(
    "/doctor-area",
    protect,
    authorizeRoles("DOCTOR"),
    (req, res) => {
        res.json({
            message: "Welcome to Doctor Area"
        });
    }
);

// Receptionist-only Route
router.get(
    "/receptionist-area",
    protect,
    authorizeRoles("RECEPTIONIST"),
    (req, res) => {
        res.json({
            message: "Welcome to Receptionist Area"
        });
    }
);

module.exports = router;
