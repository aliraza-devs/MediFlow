
const prisma = require("../config/prisma");

// Get Doctor Profile Linked to Logged-in User
const getDoctorProfile = async (userId) => {
    return prisma.doctor.findUnique({
        where: { userId },
        select: { id: true }
    });
};


// Validate Appointment, Patient and Doctor relationship
const validateAppointment = async (appointmentId, patientId, doctorId) => {
    if (!appointmentId) {
        return { valid: true };
    }

    const appointment = await prisma.appointment.findUnique({
        where: { id: appointmentId },
        select: {
            id: true,
            patientId: true,
            doctorId: true
        }
    });

    if (!appointment) {
        return {
            valid: false,
            message: "Appointment not found"
        };
    }

    if (appointment.patientId !== patientId) {
        return {
            valid: false,
            message: "Patient does not match the selected appointment"
        };
    }

    if (appointment.doctorId !== doctorId) {
        return {
            valid: false,
            message: "Doctor does not match the selected appointment"
        };
    }

    return { valid: true };
};


// GET all medical records
const getAllMedicalRecords = async (req, res) => {
    try {
        const where = {};

        if (req.user.role === "DOCTOR") {
            const doctor = await getDoctorProfile(req.user.id);

            if (!doctor) {
                return res.status(403).json({
                    message: "Doctor profile not found"
                });
            }

            where.doctorId = doctor.id;
        }

        const records = await prisma.medicalRecord.findMany({
            where,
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
        const where = {
            id: req.params.id
        };

        if (req.user.role === "DOCTOR") {
            const doctor = await getDoctorProfile(req.user.id);

            if (!doctor) {
                return res.status(403).json({
                    message: "Doctor profile not found"
                });
            }

            where.doctorId = doctor.id;
        }

        const record = await prisma.medicalRecord.findFirst({
            where,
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

        if (!patientId || !diagnosis) {
            return res.status(400).json({
                message: "Patient and diagnosis are required"
            });
        }

        let assignedDoctorId = doctorId;

        // Doctors must use their own profile
        if (req.user.role === "DOCTOR") {
            const doctor = await getDoctorProfile(req.user.id);

            if (!doctor) {
                return res.status(403).json({
                    message: "Doctor profile not found"
                });
            }

            assignedDoctorId = doctor.id;
        }

        if (!assignedDoctorId) {
            return res.status(400).json({
                message: "Doctor is required"
            });
        }

        // Validate appointment relationship
        const validation = await validateAppointment(
            appointmentId,
            patientId,
            assignedDoctorId
        );

        if (!validation.valid) {
            return res.status(400).json({
                message: validation.message
            });
        }

        const record = await prisma.medicalRecord.create({
            data: {
                patientId,
                doctorId: assignedDoctorId,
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
                doctor: true,
                appointment: true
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

        const where = {
            id: req.params.id
        };

        // Doctors can update only their own records
        if (req.user.role === "DOCTOR") {
            const doctor = await getDoctorProfile(req.user.id);

            if (!doctor) {
                return res.status(403).json({
                    message: "Doctor profile not found"
                });
            }

            where.doctorId = doctor.id;
        }

        const existingRecord = await prisma.medicalRecord.findFirst({
            where
        });

        if (!existingRecord) {
            return res.status(404).json({
                message: "Medical record not found"
            });
        }

        const data = {};

        if (patientId !== undefined) data.patientId = patientId;

        // Only Admin can change the assigned doctor
        if (req.user.role === "ADMIN" && doctorId !== undefined) {
            data.doctorId = doctorId;
        }

        if (appointmentId !== undefined) {
            data.appointmentId = appointmentId || null;
        }

        if (diagnosis !== undefined) data.diagnosis = diagnosis;
        if (symptoms !== undefined) data.symptoms = symptoms;
        if (treatment !== undefined) data.treatment = treatment;
        if (prescription !== undefined) data.prescription = prescription;
        if (notes !== undefined) data.notes = notes;

        if (visitDate !== undefined) {
            data.visitDate = new Date(visitDate);
        }

        // Validate final Patient, Doctor and Appointment combination
        const finalPatientId = data.patientId || existingRecord.patientId;
        const finalDoctorId = data.doctorId || existingRecord.doctorId;
        const finalAppointmentId =
            data.appointmentId !== undefined
                ? data.appointmentId
                : existingRecord.appointmentId;

        const validation = await validateAppointment(
            finalAppointmentId,
            finalPatientId,
            finalDoctorId
        );

        if (!validation.valid) {
            return res.status(400).json({
                message: validation.message
            });
        }

        const record = await prisma.medicalRecord.update({
            where: { id: req.params.id },
            data,
            include: {
                patient: true,
                doctor: true,
                appointment: true
            }
        });

        res.json({
            message: "Medical record updated successfully",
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
