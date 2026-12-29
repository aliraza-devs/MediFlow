
const express = require("express");
const router = express.Router();

const {
    getAllPatients,
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient
} = require("../controllers/patientController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// View patients
router.get(
    "/",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    getAllPatients
);

// View single patient
router.get(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    getPatientById
);

// Add patient
router.post(
    "/",
    protect,
    authorizeRoles("ADMIN", "RECEPTIONIST"),
    createPatient
);

// Update patient
router.put(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    updatePatient
);

// Delete (soft delete) patient
router.delete(
    "/:id",
    protect,
    authorizeRoles("ADMIN"),
    deletePatient
);

module.exports = router;
