
const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
};


// Register Patient
const registerUser = async (req, res) => {
    try {
        const { name, email, password, gender, dob, phone } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await prisma.$transaction(async (tx) => {
            return tx.user.create({
                data: {
                    name,
                    email: normalizedEmail,
                    passwordHash,
                    role: "PATIENT",

                    patient: {
                        create: {
                            name,
                            gender,
                            dob: dob ? new Date(dob) : null,
                            phone
                        }
                    }
                },
                include: {
                    patient: true
                }
            });
        });

        const token = generateToken(user);

        res.status(201).json({
            message: "Patient registered successfully",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            patient: user.patient
        });

    } catch (error) {
        console.error("Registration Error:", error);

        res.status(500).json({
            message: "Registration failed"
        });
    }
};


// Login User
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await prisma.user.findUnique({
            where: { email: normalizedEmail }
        });

        if (!user || !user.isActive) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user);

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Create Staff Account (Admin Only)
const createStaffUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!["DOCTOR", "RECEPTIONIST"].includes(role)) {
            return res.status(400).json({
                message: "Only DOCTOR and RECEPTIONIST roles are allowed"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail }
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const user = await prisma.$transaction(async (tx) => {

            // Check whether an existing unlinked Doctor profile exists
            let existingDoctor = null;

            if (role === "DOCTOR") {
                existingDoctor = await tx.doctor.findUnique({
                    where: { email: normalizedEmail }
                });

                if (existingDoctor && existingDoctor.userId) {
                    throw new Error(
                        "This Doctor profile is already linked to another account"
                    );
                }
            }

            // Create User account
            const newUser = await tx.user.create({
                data: {
                    name,
                    email: normalizedEmail,
                    passwordHash,
                    role
                }
            });

            // Link existing Doctor profile or create a new one
            if (role === "DOCTOR") {

                if (existingDoctor) {
                    await tx.doctor.update({
                        where: { id: existingDoctor.id },
                        data: {
                            userId: newUser.id
                        }
                    });
                } else {
                    await tx.doctor.create({
                        data: {
                            name,
                            email: normalizedEmail,
                            userId: newUser.id
                        }
                    });
                }
            }

            return newUser;
        });

        const linkedDoctor = role === "DOCTOR"
            ? await prisma.doctor.findUnique({
                where: { userId: user.id }
            })
            : null;

        res.status(201).json({
            message: "Staff account created successfully",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            doctor: linkedDoctor
        });

    } catch (error) {
        console.error("Staff Creation Error:", error);

        if (
            error.code === "P2002" ||
            error.message.includes("already linked")
        ) {
            return res.status(409).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Staff account creation failed"
        });
    }
};


module.exports = {
    registerUser,
    loginUser,
    createStaffUser
};
