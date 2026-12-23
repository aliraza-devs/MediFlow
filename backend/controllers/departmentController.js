
const prisma = require("../config/prisma");

// Get all departments
const getAllDepartments = async (req, res) => {
    try {
        const departments = await prisma.department.findMany({
            include: {
                doctors: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.status(200).json({
            success: true,
            count: departments.length,
            data: departments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch departments",
            error: error.message
        });
    }
};

// Get single department
const getDepartmentById = async (req, res) => {
    try {
        const department = await prisma.department.findUnique({
            where: {
                id: req.params.id
            },
            include: {
                doctors: true
            }
        });

        if (!department) {
            return res.status(404).json({
                success: false,
                message: "Department not found"
            });
        }

        res.status(200).json({
            success: true,
            data: department
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch department",
            error: error.message
        });
    }
};

// Create department
const createDepartment = async (req, res) => {
    try {
        const {
            name,
            head,
            location,
            phone,
            description
        } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Department name is required"
            });
        }

        const department = await prisma.department.create({
            data: {
                name: name.trim(),
                head,
                location,
                phone,
                description
            }
        });

        res.status(201).json({
            success: true,
            message: "Department created successfully",
            data: department
        });
    } catch (error) {
        res.status(error.code === "P2002" ? 409 : 500).json({
            success: false,
            message: error.code === "P2002"
                ? "Department name already exists"
                : "Failed to create department",
            error: error.message
        });
    }
};

// Update department
const updateDepartment = async (req, res) => {
    try {
        const {
            name,
            head,
            location,
            phone,
            description,
            status
        } = req.body;

        const department = await prisma.department.update({
            where: {
                id: req.params.id
            },
            data: {
                ...(name !== undefined && { name: name.trim() }),
                ...(head !== undefined && { head }),
                ...(location !== undefined && { location }),
                ...(phone !== undefined && { phone }),
                ...(description !== undefined && { description }),
                ...(status !== undefined && { status })
            }
        });

        res.status(200).json({
            success: true,
            message: "Department updated successfully",
            data: department
        });
    } catch (error) {
        res.status(
            error.code === "P2025" ? 404 :
            error.code === "P2002" ? 409 : 500
        ).json({
            success: false,
            message: error.code === "P2025"
                ? "Department not found"
                : error.code === "P2002"
                ? "Department name already exists"
                : "Failed to update department",
            error: error.message
        });
    }
};

// Deactivate department
const deleteDepartment = async (req, res) => {
    try {
        const department = await prisma.department.update({
            where: {
                id: req.params.id
            },
            data: {
                status: "INACTIVE"
            }
        });

        res.status(200).json({
            success: true,
            message: "Department deactivated successfully",
            data: department
        });
    } catch (error) {
        res.status(error.code === "P2025" ? 404 : 500).json({
            success: false,
            message: error.code === "P2025"
                ? "Department not found"
                : "Failed to deactivate department",
            error: error.message
        });
    }
};

module.exports = {
    getAllDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment
};
