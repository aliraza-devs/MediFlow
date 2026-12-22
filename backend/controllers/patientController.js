
const prisma = require("../config/prisma");

// Get all patients
const getAllPatients = async (req, res) => {
    try {
        const patients = await prisma.patient.findMany({
            orderBy: {
                createdAt: "desc"
            }
        });

        res.status(200).json({
            success: true,
            count: patients.length,
            data: patients
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch patients",
            error: error.message
        });
    }
};

// Get single patient
const getPatientById = async (req, res) => {
    try {
        const patient = await prisma.patient.findUnique({
            where: {
                id: req.params.id
            }
        });

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: "Patient not found"
            });
        }

        res.status(200).json({
            success: true,
            data: patient
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch patient",
            error: error.message
        });
    }
};

// Add new patient
const createPatient = async (req, res) => {
    try {
        const {
            name,
            gender,
            dob,
            phone,
            cnic,
            bloodGroup,
            address,
            emergencyContact
        } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Patient name is required"
            });
        }

        const patient = await prisma.patient.create({
            data: {
                name: name.trim(),
                gender,
                dob: dob ? new Date(dob) : null,
                phone,
                cnic: cnic || null,
                bloodGroup,
                address,
                emergencyContact
            }
        });

        res.status(201).json({
            success: true,
            message: "Patient created successfully",
            data: patient
        });
    } catch (error) {
        res.status(error.code === "P2002" ? 409 : 500).json({
            success: false,
            message: error.code === "P2002"
                ? "CNIC already exists"
                : "Failed to create patient",
            error: error.message
        });
    }
};

// Update patient
const updatePatient = async (req, res) => {
    try {
        const {
            name,
            gender,
            dob,
            phone,
            cnic,
            bloodGroup,
            address,
            emergencyContact,
            status
        } = req.body;

        const patient = await prisma.patient.update({
            where: {
                id: req.params.id
            },
            data: {
                ...(name !== undefined && { name: name.trim() }),
                ...(gender !== undefined && { gender }),
                ...(dob !== undefined && {
                    dob: dob ? new Date(dob) : null
                }),
                ...(phone !== undefined && { phone }),
                ...(cnic !== undefined && { cnic: cnic || null }),
                ...(bloodGroup !== undefined && { bloodGroup }),
                ...(address !== undefined && { address }),
                ...(emergencyContact !== undefined && { emergencyContact }),
                ...(status !== undefined && { status })
            }
        });

        res.status(200).json({
            success: true,
            message: "Patient updated successfully",
            data: patient
        });
    } catch (error) {
        res.status(error.code === "P2025" ? 404 :
            error.code === "P2002" ? 409 : 500).json({
            success: false,
            message: error.code === "P2025"
                ? "Patient not found"
                : error.code === "P2002"
                ? "CNIC already exists"
                : "Failed to update patient",
            error: error.message
        });
    }
};

// Deactivate patient
const deletePatient = async (req, res) => {
    try {
        const patient = await prisma.patient.update({
            where: {
                id: req.params.id
            },
            data: {
                status: "INACTIVE"
            }
        });

        res.status(200).json({
            success: true,
            message: "Patient deactivated successfully",
            data: patient
        });
    } catch (error) {
        res.status(error.code === "P2025" ? 404 : 500).json({
            success: false,
            message: error.code === "P2025"
                ? "Patient not found"
                : "Failed to deactivate patient",
            error: error.message
        });
    }
};

module.exports = {
    getAllPatients,
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient
};
