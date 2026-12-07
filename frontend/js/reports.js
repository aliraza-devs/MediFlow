
// MediFlow Reports Module

// Sample report data
const reportData = {
    totalPatients: 320,
    totalAppointments: 156,
    totalTokens: 120,
    totalDepartments: 12,

    appointments: {
        confirmed: 98,
        pending: 32,
        completed: 0,
        cancelled: 26
    },

    queue: {
        waiting: 45,
        inProgress: 12,
        completed: 60,
        skipped: 3
    },

    departments: [
        {
            name: "Cardiology",
            doctors: 8,
            patients: 85,
            appointments: 42
        },
        {
            name: "Dermatology",
            doctors: 5,
            patients: 64,
            appointments: 31
        },
        {
            name: "Neurology",
            doctors: 4,
            patients: 52,
            appointments: 24
        }
    ]
};


// Update summary cards
function updateSummaryCards() {
    document.getElementById("reportTotalPatients").textContent =
        reportData.totalPatients;

    document.getElementById("reportTotalAppointments").textContent =
        reportData.totalAppointments;

    document.getElementById("reportTotalTokens").textContent =
        reportData.totalTokens;

    document.getElementById("reportTotalDepartments").textContent =
        reportData.totalDepartments;
}


// Update appointment report
function updateAppointmentReport() {
    const data = reportData.appointments;
    const total = Object.values(data).reduce((sum, value) => sum + value, 0);

    document.getElementById("reportConfirmed").textContent = data.confirmed;
    document.getElementById("reportPending").textContent = data.pending;
    document.getElementById("reportCompletedAppointments").textContent = data.completed;
    document.getElementById("reportCancelled").textContent = data.cancelled;

    document.getElementById("confirmedBar").style.width =
        `${total ? (data.confirmed / total) * 100 : 0}%`;

    document.getElementById("pendingBar").style.width =
        `${total ? (data.pending / total) * 100 : 0}%`;

    document.getElementById("completedAppointmentBar").style.width =
        `${total ? (data.completed / total) * 100 : 0}%`;

    document.getElementById("cancelledBar").style.width =
        `${total ? (data.cancelled / total) * 100 : 0}%`;
}


// Update OPD queue report
function updateQueueReport() {
    const data = reportData.queue;
    const total = Object.values(data).reduce((sum, value) => sum + value, 0);

    document.getElementById("reportWaitingTokens").textContent = data.waiting;
    document.getElementById("reportInProgressTokens").textContent = data.inProgress;
    document.getElementById("reportCompletedTokens").textContent = data.completed;
    document.getElementById("reportSkippedTokens").textContent = data.skipped;

    document.getElementById("waitingTokenBar").style.width =
        `${total ? (data.waiting / total) * 100 : 0}%`;

    document.getElementById("inProgressTokenBar").style.width =
        `${total ? (data.inProgress / total) * 100 : 0}%`;

    document.getElementById("completedTokenBar").style.width =
        `${total ? (data.completed / total) * 100 : 0}%`;

    document.getElementById("skippedTokenBar").style.width =
        `${total ? (data.skipped / total) * 100 : 0}%`;
}


// Generate department report table
function generateDepartmentReport() {
    const tableBody = document.getElementById("departmentReportBody");

    tableBody.innerHTML = "";

    reportData.departments.forEach(department => {
        const row = document.createElement("tr");

        const values = [
            department.name,
            department.doctors,
            department.patients,
            department.appointments
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        tableBody.appendChild(row);
    });
}


// Initialize reports
function initializeReports() {
    updateSummaryCards();
    updateAppointmentReport();
    updateQueueReport();
    generateDepartmentReport();
}

initializeReports();
