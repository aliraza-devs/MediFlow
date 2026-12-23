
const prisma = require("../config/prisma");

// Get all appointments
const getAllAppointments = async (req, res) => {
    try {
        const appointments = await prisma.appointment.findMany({
            include: {
                patient: true,
                doctor: true,
                department: true
            },
            orderBy: {
                scheduledAt: "desc"
            }
        });

        res.status(200).json({
            success: true,
            count: appointments.length,
            data: appointments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch appointments",
            error: error.message
        });
    }
};

// Get single appointment
const getAppointmentById = async (req, res) => {
    try {
        const appointment = await prisma.appointment.findUnique({
            where: {
                id: req.params.id
            },
            include: {
                patient: true,
                doctor: true,
                department: true
            }
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        res.status(200).json({
            success: true,
            data: appointment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch appointment",
            error: error.message
        });
    }
};

// Create appointment
const createAppointment = async (req, res) => {
    try {
        const {
            patientId,
            doctorId,
            departmentId,
            scheduledAt,
            reason
        } = req.body;

        if (!patientId || !doctorId || !scheduledAt) {
            return res.status(400).json({
                success: false,
                message: "Patient, doctor and appointment date are required"
            });
        }

        const appointmentDate = new Date(scheduledAt);

        if (Number.isNaN(appointmentDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment date"
            });
        }

        const appointment = await prisma.appointment.create({
            data: {
                patientId,
                doctorId,
                departmentId: departmentId || null,
                scheduledAt: appointmentDate,
                reason
            },
            include: {
                patient: true,
                doctor: true,
                department: true
            }
        });

        res.status(201).json({
            success: true,
            message: "Appointment created successfully",
            data: appointment
        });
    } catch (error) {
        res.status(error.code === "P2003" ? 400 : 500).json({
            success: false,
            message: error.code === "P2003"
                ? "Invalid patient, doctor or department ID"
                : "Failed to create appointment",
            error: error.message
        });
    }
};

// Update appointment
const updateAppointment = async (req, res) => {
    try {
        const {
            patientId,
            doctorId,
            departmentId,
            scheduledAt,
            status,
            reason
        } = req.body;

        if (scheduledAt !== undefined &&
            Number.isNaN(new Date(scheduledAt).getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment date"
            });
        }

        const appointment = await prisma.appointment.update({
            where: {
                id: req.params.id
            },
            data: {
                ...(patientId !== undefined && { patientId }),
                ...(doctorId !== undefined && { doctorId }),
                ...(departmentId !== undefined && {
                    departmentId: departmentId || null
                }),
                ...(scheduledAt !== undefined && {
                    scheduledAt: new Date(scheduledAt)
                }),
                ...(status !== undefined && { status }),
                ...(reason !== undefined && { reason })
            },
            include: {
                patient: true,
                doctor: true,
                department: true
            }
        });

        res.status(200).json({
            success: true,
            message: "Appointment updated successfully",
            data: appointment
        });
    } catch (error) {
        res.status(
            error.code === "P2025" ? 404 :
            error.code === "P2003" ? 400 : 500
        ).json({
            success: false,
            message: error.code === "P2025"
                ? "Appointment not found"
                : error.code === "P2003"
                ? "Invalid patient, doctor or department ID"
                : "Failed to update appointment",
            error: error.message
        });
    }
};

// Cancel appointment
const cancelAppointment = async (req, res) => {
    try {
        const appointment = await prisma.appointment.update({
            where: {
                id: req.params.id
            },
            data: {
                status: "CANCELLED"
            }
        });

        res.status(200).json({
            success: true,
            message: "Appointment cancelled successfully",
            data: appointment
        });
    } catch (error) {
        res.status(error.code === "P2025" ? 404 : 500).json({
            success: false,
            message: error.code === "P2025"
                ? "Appointment not found"
                : "Failed to cancel appointment",
            error: error.message
        });
    }
};

module.exports = {
    getAllAppointments,
    getAppointmentById,
    createAppointment,
    updateAppointment,
    cancelAppointment
};
