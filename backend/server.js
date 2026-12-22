
const express = require("express");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
// Routes
const testRoutes = require("./routes/testRoutes");
app.use("/api", testRoutes);

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to MediFlow API",
        status: "Server is runing"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`MediFlow server running on port ${PORT}`);
});

const patientRoutes = require("./routes/patientRoutes");
app.use("/api/patients", patientRoutes);