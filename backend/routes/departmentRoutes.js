
const express = require("express");
const router = express.Router();

const {
    getAllDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment
} = require("../controllers/departmentController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// View departments
router.get(
    "/",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    getAllDepartments
);

// View single department
router.get(
    "/:id",
    protect,
    authorizeRoles("ADMIN", "DOCTOR", "RECEPTIONIST"),
    getDepartmentById
);

// Add department
router.post(
    "/",
    protect,
    authorizeRoles("ADMIN"),
    createDepartment
);

// Update department
router.put(
    "/:id",
    protect,
    authorizeRoles("ADMIN"),
    updateDepartment
);

// Delete (soft delete) department
router.delete(
    "/:id",
    protect,
    authorizeRoles("ADMIN"),
    deleteDepartment
);

module.exports = router;
