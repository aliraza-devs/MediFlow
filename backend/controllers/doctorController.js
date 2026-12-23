
const prisma = require("../config/prisma");

// Get all doctors
const getAllDoctors = async (req, res) => {
    try {
        const doctors = await prisma.doctor.findMany({
            include: {
                department: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.status(200).json({
            success: true,
            count: doctors.length,
            data: doctors
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch doctors",
            error: error.message
        });
    }
};

// Get single doctor
const getDoctorById = async (req, res) => {
    try {
        const doctor = await prisma.doctor.findUnique({
            where: {
                id: req.params.id
            },
            include: {
                department: true
            }
        });

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        res.status(200).json({
            success: true,
            data: doctor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch doctor",
            error: error.message
        });
    }
};

// Create doctor
const createDoctor = async (req, res) => {
    try {
        const {
            name,
            departmentId,
            email,
            phone,
            specialization,
            qualification,
            experience,
            consultationFee,
            status
        } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Doctor name is required"
            });
        }

        const doctor = await prisma.doctor.create({
            data: {
                name: name.trim(),
                departmentId: departmentId || null,
                email: email || null,
                phone,
                specialization,
                qualification,
                experience: experience !== undefined && experience !== null
                    ? Number(experience)
                    : null,
                consultationFee: consultationFee !== undefined && consultationFee !== null
                    ? Number(consultationFee)
                    : null,
                status: status || "AVAILABLE"
            }
        });

        res.status(201).json({
            success: true,
            message: "Doctor created successfully",
            data: doctor
        });
    } catch (error) {
        res.status(
            error.code === "P2002" ? 409 :
            error.code === "P2003" ? 400 : 500
        ).json({
            success: false,
            message: error.code === "P2002"
                ? "Doctor email already exists"
                : error.code === "P2003"
                ? "Invalid department ID"
                : "Failed to create doctor",
            error: error.message
        });
    }
};

// Update doctor
const updateDoctor = async (req, res) => {
    try {
        const {
            name,
            departmentId,
            email,
            phone,
            specialization,
            qualification,
            experience,
            consultationFee,
            status
        } = req.body;

        const doctor = await prisma.doctor.update({
            where: {
                id: req.params.id
            },
            data: {
                ...(name !== undefined && { name: name.trim() }),
                ...(departmentId !== undefined && {
                    departmentId: departmentId || null
                }),
                ...(email !== undefined && { email: email || null }),
                ...(phone !== undefined && { phone }),
                ...(specialization !== undefined && { specialization }),
                ...(qualification !== undefined && { qualification }),
                ...(experience !== undefined && {
                    experience: experience === null ? null : Number(experience)
                }),
                ...(consultationFee !== undefined && {
                    consultationFee: consultationFee === null
                        ? null
                        : Number(consultationFee)
                }),
                ...(status !== undefined && { status })
            }
        });

        res.status(200).json({
            success: true,
            message: "Doctor updated successfully",
            data: doctor
        });
    } catch (error) {
        res.status(
            error.code === "P2025" ? 404 :
            error.code === "P2002" ? 409 :
            error.code === "P2003" ? 400 : 500
        ).json({
            success: false,
            message: error.code === "P2025"
                ? "Doctor not found"
                : error.code === "P2002"
                ? "Doctor email already exists"
                : error.code === "P2003"
                ? "Invalid department ID"
                : "Failed to update doctor",
            error: error.message
        });
    }
};

// Deactivate doctor
const deleteDoctor = async (req, res) => {
    try {
        const doctor = await prisma.doctor.update({
            where: {
                id: req.params.id
            },
            data: {
                status: "UNAVAILABLE"
            }
        });

        res.status(200).json({
            success: true,
            message: "Doctor deactivated successfully",
            data: doctor
        });
    } catch (error) {
        res.status(error.code === "P2025" ? 404 : 500).json({
            success: false,
            message: error.code === "P2025"
                ? "Doctor not found"
                : "Failed to deactivate doctor",
            error: error.message
        });
    }
};

module.exports = {
    getAllDoctors,
    getDoctorById,
    createDoctor,
    updateDoctor,
    deleteDoctor
};
