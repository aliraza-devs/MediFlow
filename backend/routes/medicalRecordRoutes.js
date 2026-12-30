
const express = require("express");
const router = express.Router();

const {
    getAllMedicalRecords,
    getMedicalRecordById,
    createMedicalRecord,
    updateMedicalRecord,
    deleteMedicalRecord
} = require("../controllers/medicalRecordController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// View all medical records
router.get(
    "/",
    protect,
    authorizeRoles("ADMIN", "DOCTOR"),
    getAllMedicalRecords
);

// View single medical record
router.get(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "DOCTOR"),
    getMedicalRecordById
);

// Create medical record
router.post(
    "/",
    protect,
    authorizeRoles("ADMIN", "DOCTOR"),
    createMedicalRecord
);

// Update medical record
router.put(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "DOCTOR"),
    updateMedicalRecord
);

// Delete medical record
router.delete(
    "/:id",
    protect,
    authorizeRoles("ADMIN"),
    deleteMedicalRecord
);

module.exports = router;
