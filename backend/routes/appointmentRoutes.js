
const express = require("express");
const router = express.Router();

const {
    getAllAppointments,
    getAppointmentById,
    createAppointment,
    updateAppointment,
    cancelAppointment
} = require("../controllers/appointmentController");

router.get("/", getAllAppointments);
router.get("/:id", getAppointmentById);
router.post("/", createAppointment);
router.put("/:id", updateAppointment);
router.delete("/:id", cancelAppointment);

module.exports = router;
