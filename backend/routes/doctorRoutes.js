
const express = require("express");
const router = express.Router();

const {
    getAllDoctors,
    getDoctorById,
    createDoctor,
    updateDoctor,
    deleteDoctor
} = require("../controllers/doctorController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// View doctors
router.get(
    "/",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    getAllDoctors
);

// View single doctor
router.get(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    getDoctorById
);

// Add doctor
router.post(
    "/",
    protect,
    authorizeRoles("ADMIN"),
    createDoctor
);

// Update doctor
router.put(
    "/:id",
    protect,
    authorizeRoles("ADMIN"),
    updateDoctor
);

// Delete (soft delete) doctor
router.delete(
    "/:id",
    protect,
    authorizeRoles("ADMIN"),
    deleteDoctor
);

module.exports = router;
