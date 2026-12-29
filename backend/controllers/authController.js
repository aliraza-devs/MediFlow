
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

// Register User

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
 const normalizedEmail = email.trim().toLowerCase();

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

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
            return tx.user.create({
                data: {
                    name,
                    email: normalizedEmail,
                    passwordHash,
                    role,

                    ...(role === "DOCTOR" && {
                        doctor: {
                            create: {
                                name,
                                email: normalizedEmail
                            }
                        }
                    })
                },
                include: {
                    doctor: true
                }
            });
        });

        res.status(201).json({
            message: "Staff account created successfully",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            doctor: user.doctor
        });

    } catch (error) {
        console.error("Staff Creation Error:", error);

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
