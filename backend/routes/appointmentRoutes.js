
const express = require("express");
const router = express.Router();

const {
    getAllAppointments,
    getAppointmentById,
    createAppointment,
    updateAppointment,
    cancelAppointment
} = require("../controllers/appointmentController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// View appointments
router.get(
    "/",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    getAllAppointments
);

// View single appointment
router.get(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    getAppointmentById
);

// Create appointment
router.post(
    "/",
    protect,
    authorizeRoles("ADMIN", "RECEPTIONIST"),
    createAppointment
);

// Update appointment
router.put(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    updateAppointment
);

// Cancel appointment
router.delete(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "RECEPTIONIST"),
    cancelAppointment
);

module.exports = router;
