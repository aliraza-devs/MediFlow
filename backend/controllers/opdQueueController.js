
const prisma = require("../config/prisma");

// Get all OPD tokens
const getAllTokens = async (req, res) => {
    try {
        const tokens = await prisma.oPDToken.findMany({
            include: {
                patient: true,
                doctor: true,
                department: true
            },
            orderBy: [
                { queueDate: "desc" },
                { tokenNumber: "asc" }
            ]
        });

        res.status(200).json({
            success: true,
            count: tokens.length,
            data: tokens
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch OPD tokens",
            error: error.message
        });
    }
};

// Get token by ID
const getTokenById = async (req, res) => {
    try {
        const token = await prisma.oPDToken.findUnique({
            where: { id: req.params.id },
            include: {
                patient: true,
                doctor: true,
                department: true
            }
        });

        if (!token) {
            return res.status(404).json({
                success: false,
                message: "OPD token not found"
            });
        }

        res.status(200).json({
            success: true,
            data: token
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch OPD token",
            error: error.message
        });
    }
};

// Generate OPD token
const createToken = async (req, res) => {
    try {
        const {
            patientId,
            doctorId,
            departmentId,
            appointmentId
        } = req.body;

        if (!patientId || !doctorId) {
            return res.status(400).json({
                success: false,
                message: "Patient ID and Doctor ID are required"
            });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const lastToken = await prisma.oPDToken.findFirst({
            where: {
                queueDate: {
                    gte: today,
                    lt: tomorrow
                }
            },
            orderBy: {
                tokenNumber: "desc"
            }
        });

        const nextTokenNumber = lastToken
            ? lastToken.tokenNumber + 1
            : 1;

        const token = await prisma.oPDToken.create({
            data: {
                tokenNumber: nextTokenNumber,
                patientId,
                doctorId,
                departmentId: departmentId || null,
                appointmentId: appointmentId || null,
                queueDate: today
            },
            include: {
                patient: true,
                doctor: true,
                department: true
            }
        });

        res.status(201).json({
            success: true,
            message: "OPD token generated successfully",
            data: token
        });

    } catch (error) {
        res.status(error.code === "P2003" ? 400 : 500).json({
            success: false,
            message: error.code === "P2003"
                ? "Invalid patient, doctor, department or appointment ID"
                : "Failed to generate OPD token",
            error: error.message
        });
    }
};

// Call next waiting patient
const callNextPatient = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const nextToken = await prisma.oPDToken.findFirst({
            where: {
                queueDate: {
                    gte: today,
                    lt: tomorrow
                },
                status: "WAITING"
            },
            orderBy: {
                tokenNumber: "asc"
            }
        });

        if (!nextToken) {
            return res.status(404).json({
                success: false,
                message: "No waiting patients in the queue"
            });
        }

        const updatedToken = await prisma.oPDToken.update({
            where: { id: nextToken.id },
            data: {
                status: "IN_PROGRESS",
                calledAt: new Date()
            },
            include: {
                patient: true,
                doctor: true,
                department: true
            }
        });

        res.status(200).json({
            success: true,
            message: "Next patient called successfully",
            data: updatedToken
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to call next patient",
            error: error.message
        });
    }
};

// Update token status
const updateTokenStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "WAITING",
            "IN_PROGRESS",
            "COMPLETED",
            "SKIPPED"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid token status"
            });
        }

        const token = await prisma.oPDToken.update({
            where: { id: req.params.id },
            data: {
                status,
                ...(status === "COMPLETED" && {
                    completedAt: new Date()
                })
            }
        });

        res.status(200).json({
            success: true,
            message: "Token status updated successfully",
            data: token
        });

    } catch (error) {
        res.status(error.code === "P2025" ? 404 : 500).json({
            success: false,
            message: error.code === "P2025"
                ? "OPD token not found"
                : "Failed to update token status",
            error: error.message
        });
    }
};

module.exports = {
    getAllTokens,
    getTokenById,
    createToken,
    callNextPatient,
    updateTokenStatus
};
