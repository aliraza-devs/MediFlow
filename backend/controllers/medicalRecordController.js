
const prisma = require("../config/prisma");

// GET all medical records
const getAllMedicalRecords = async (req, res) => {
    try {
        const records = await prisma.medicalRecord.findMany({
            include: {
                patient: true,
                doctor: true,
                appointment: true
            },
            orderBy: {
                visitDate: "desc"
            }
        });

        res.json(records);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET medical record by ID
const getMedicalRecordById = async (req, res) => {
    try {
        const record = await prisma.medicalRecord.findUnique({
            where: { id: req.params.id },
            include: {
                patient: true,
                doctor: true,
                appointment: true
            }
        });

        if (!record) {
            return res.status(404).json({
                message: "Medical record not found"
            });
        }

        res.json(record);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CREATE medical record
const createMedicalRecord = async (req, res) => {
    try {
        const {
            patientId,
            doctorId,
            appointmentId,
            diagnosis,
            symptoms,
            treatment,
            prescription,
            notes,
            visitDate
        } = req.body;

        if (!patientId || !doctorId || !diagnosis) {
            return res.status(400).json({
                message: "Patient, doctor and diagnosis are required"
            });
        }

        const record = await prisma.medicalRecord.create({
            data: {
                patientId,
                doctorId,
                appointmentId: appointmentId || null,
                diagnosis,
                symptoms,
                treatment,
                prescription,
                notes,
                visitDate: visitDate ? new Date(visitDate) : new Date()
            },
            include: {
                patient: true,
                doctor: true
            }
        });

        res.status(201).json({
            message: "Medical record created successfully",
            record
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "A medical record already exists for this appointment"
            });
        }

        if (error.code === "P2003") {
            return res.status(400).json({
                message: "Invalid patient, doctor or appointment ID"
            });
        }

        res.status(500).json({ message: error.message });
    }
};

// UPDATE medical record
const updateMedicalRecord = async (req, res) => {
    try {
        const {
            patientId,
            doctorId,
            appointmentId,
            diagnosis,
            symptoms,
            treatment,
            prescription,
            notes,
            visitDate
        } = req.body;

        const data = {};

        if (patientId !== undefined) data.patientId = patientId;
        if (doctorId !== undefined) data.doctorId = doctorId;
        if (appointmentId !== undefined) data.appointmentId = appointmentId || null;
        if (diagnosis !== undefined) data.diagnosis = diagnosis;
        if (symptoms !== undefined) data.symptoms = symptoms;
        if (treatment !== undefined) data.treatment = treatment;
        if (prescription !== undefined) data.prescription = prescription;
        if (notes !== undefined) data.notes = notes;

        if (visitDate !== undefined) {
            data.visitDate = new Date(visitDate);
        }

        const record = await prisma.medicalRecord.update({
            where: { id: req.params.id },
            data,
            include: {
                patient: true,
                doctor: true
            }
        });

        res.json({
            message: "Medical record updated successfully",
            record
        });

    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Medical record not found"
            });
        }

        if (error.code === "P2003") {
            return res.status(400).json({
                message: "Invalid patient, doctor or appointment ID"
            });
        }

        res.status(500).json({ message: error.message });
    }
};

// DELETE medical record
const deleteMedicalRecord = async (req, res) => {
    try {
        await prisma.medicalRecord.delete({
            where: { id: req.params.id }
        });

        res.json({
            message: "Medical record deleted successfully"
        });

    } catch (error) {
        if (error.code === "P2025") {
            return res.status(404).json({
                message: "Medical record not found"
            });
        }

        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllMedicalRecords,
    getMedicalRecordById,
    createMedicalRecord,
    updateMedicalRecord,
    deleteMedicalRecord
};
