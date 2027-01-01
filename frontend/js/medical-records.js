
const recordForm = document.getElementById("recordForm");
const recordModal = document.getElementById("recordModal");
const recordsTableBody = document.getElementById("recordsTableBody");
const viewRecordModal = document.getElementById("viewRecordModal");

let records = [];
let selectedRecordRow = null;
let isEditingRecord = false;
let lastViewButton = null;

// ===================================
// Helper Functions
// ===================================

function getDateOnly(date) {
    if (!date) return "";
    return date.slice(0, 10);
}

function formatDate(date) {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB", {
        timeZone: "UTC"
    });
}

// ===================================
// Load Patients and Doctors
// ===================================

async function loadDropdowns() {
    const patientSelect = document.getElementById("recordPatient");
    const doctorSelect = document.getElementById("recordDoctor");

    try {
        // Load patients
        const patientResponse = await authFetch("/patients");
        const patientResult = await patientResponse.json();

        if (!patientResponse.ok) {
            throw new Error(patientResult.message || "Failed to load patients");
        }

        const activePatients = patientResult.data.filter(
            patient => patient.status === "ACTIVE"
        );

        patientSelect.innerHTML = '<option value="">Select Patient</option>';

        activePatients.forEach(patient => {
            const option = document.createElement("option");
            option.value = patient.id;
            option.textContent = patient.name;
            patientSelect.appendChild(option);
        });

        // Load doctors
        const doctorResponse = await authFetch("/doctors");
        const doctorResult = await doctorResponse.json();

        if (!doctorResponse.ok) {
            throw new Error(doctorResult.message || "Failed to load doctors");
        }

        const availableDoctors = doctorResult.data.filter(
            doctor => doctor.status === "AVAILABLE"
        );

        doctorSelect.innerHTML = '<option value="">Select Doctor</option>';

        availableDoctors.forEach(doctor => {
            const option = document.createElement("option");
            option.value = doctor.id;
            option.textContent = doctor.name;
            doctorSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Dropdown loading error:", error);
        alert(error.message);
    }
}

// ===================================
// Load Medical Records
// ===================================

async function loadRecords() {
    try {
        const response = await authFetch("/medical-records");
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to load medical records");
        }

        records = result;
        renderRecords();

    } catch (error) {
        console.error("Medical records loading error:", error);
        alert(error.message);
    }
}

// ===================================
// Get Form Data
// ===================================

function getRecordFormData() {
    return {
        patientId: document.getElementById("recordPatient").value,
        doctorId: document.getElementById("recordDoctor").value,
        visitDate: document.getElementById("recordDate").value,
        diagnosis: document.getElementById("recordDiagnosis").value,
        symptoms: document.getElementById("recordSymptoms").value,
        treatment: document.getElementById("recordTreatment").value,
        prescription: document.getElementById("recordPrescription").value,
        notes: document.getElementById("recordNotes").value
    };
}

// ===================================
// Render Records Table
// ===================================

function renderRecords() {
    recordsTableBody.innerHTML = "";

    records.forEach(function (record) {
        const row = document.createElement("tr");

        row.dataset.recordDetails = JSON.stringify(record);

        const values = [
            record.id,
            record.patient?.name || "-",
            record.doctor?.name || "-",
            record.diagnosis,
            formatDate(record.visitDate)
        ];

        values.forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value || "-";
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");
        viewButton.className = "btn btn-sm btn-light view-record-btn";
        viewButton.innerHTML = '<i class="bi bi-eye"></i>';

        actionCell.appendChild(viewButton);
        row.appendChild(actionCell);

        recordsTableBody.appendChild(row);
    });

    updateStatistics();
}

// ===================================
// Update Statistics
// ===================================

function updateStatistics() {
    document.getElementById("totalRecords").textContent = records.length;

    const today = new Date().toLocaleDateString("en-CA");

    const todayCount = records.filter(record =>
        getDateOnly(record.visitDate) === today
    ).length;

    const uniquePatients = new Set(
        records.map(record => record.patientId).filter(Boolean)
    );

    const uniqueDoctors = new Set(
        records.map(record => record.doctorId).filter(Boolean)
    );

    document.getElementById("todayRecords").textContent = todayCount;
    document.getElementById("patientsCovered").textContent = uniquePatients.size;
    document.getElementById("doctorsInvolved").textContent = uniqueDoctors.size;
}

// ===================================
// Add / Update Medical Record
// ===================================

recordForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const recordData = getRecordFormData();

    try {
        let response;

        if (isEditingRecord && selectedRecordRow) {
            const recordId = selectedRecordRow.dataset.recordId;

            response = await authFetch(`/medical-records/${recordId}`, {
                method: "PUT",
                body: JSON.stringify(recordData)
            });

        } else {
            response = await authFetch("/medical-records", {
                method: "POST",
                body: JSON.stringify(recordData)
            });
        }

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to save medical record");
        }

        alert(
            isEditingRecord
                ? "Medical record updated successfully!"
                : "Medical record added successfully!"
        );

        resetRecordForm();

        document.activeElement.blur();
        bootstrap.Modal.getOrCreateInstance(recordModal).hide();

        await loadRecords();

    } catch (error) {
        console.error("Save record error:", error);
        alert(error.message);
    }
});

// ===================================
// Reset Form
// ===================================

function resetRecordForm() {
    recordForm.reset();

    isEditingRecord = false;
    selectedRecordRow = null;

    document.getElementById("recordSubmitBtn").innerHTML =
        '<i class="bi bi-plus-lg"></i> Save Record';
}

// ===================================
// Search Records
// ===================================

document.getElementById("recordSearch").addEventListener("input", function () {
    const searchText = this.value.toLowerCase();

    recordsTableBody.querySelectorAll("tr").forEach(function (row) {
        const record = JSON.parse(row.dataset.recordDetails);

        const patientName = record.patient?.name || "";
        const doctorName = record.doctor?.name || "";
        const diagnosis = record.diagnosis || "";

        const matches =
            patientName.toLowerCase().includes(searchText) ||
            doctorName.toLowerCase().includes(searchText) ||
            diagnosis.toLowerCase().includes(searchText);

        row.style.display = matches ? "" : "none";
    });
});

// ===================================
// View Medical Record
// ===================================

recordsTableBody.addEventListener("click", function (event) {
    const viewButton = event.target.closest(".view-record-btn");

    if (!viewButton) return;

    lastViewButton = viewButton;
    selectedRecordRow = viewButton.closest("tr");

    const record = JSON.parse(selectedRecordRow.dataset.recordDetails);

    selectedRecordRow.dataset.recordId = record.id;

    document.getElementById("viewRecordID").textContent = record.id;

    document.getElementById("viewRecordDate").textContent =
        formatDate(record.visitDate);

    document.getElementById("viewRecordPatient").textContent =
        record.patient?.name || "-";

    document.getElementById("viewRecordDoctor").textContent =
        record.doctor?.name || "-";

    document.getElementById("viewRecordDiagnosis").textContent =
        record.diagnosis || "-";

    document.getElementById("viewRecordSymptoms").textContent =
        record.symptoms || "-";

    document.getElementById("viewRecordTreatment").textContent =
        record.treatment || "-";

    document.getElementById("viewRecordPrescription").textContent =
        record.prescription || "-";

    document.getElementById("viewRecordNotes").textContent =
        record.notes || "-";

    bootstrap.Modal.getOrCreateInstance(viewRecordModal).show();
});

// ===================================
// Edit Medical Record
// ===================================

document.getElementById("editRecordBtn").addEventListener("click", function () {
    if (!selectedRecordRow) return;

    const record = JSON.parse(selectedRecordRow.dataset.recordDetails);

    isEditingRecord = true;

    document.getElementById("recordPatient").value = record.patientId || "";
    document.getElementById("recordDoctor").value = record.doctorId || "";

    document.getElementById("recordDate").value =
        getDateOnly(record.visitDate);

    document.getElementById("recordDiagnosis").value = record.diagnosis || "";
    document.getElementById("recordSymptoms").value = record.symptoms || "";
    document.getElementById("recordTreatment").value = record.treatment || "";
    document.getElementById("recordPrescription").value = record.prescription || "";
    document.getElementById("recordNotes").value = record.notes || "";

    document.getElementById("recordSubmitBtn").innerHTML =
        '<i class="bi bi-pencil-square"></i> Update Record';

    document.activeElement.blur();

    viewRecordModal.addEventListener("hidden.bs.modal", function () {
        bootstrap.Modal.getOrCreateInstance(recordModal).show();
    }, { once: true });

    bootstrap.Modal.getInstance(viewRecordModal).hide();
});

// ===================================
// Modal Cleanup
// ===================================

recordModal.addEventListener("hidden.bs.modal", function () {
    if (isEditingRecord) {
        resetRecordForm();
    }
});

viewRecordModal.addEventListener("hide.bs.modal", function () {
    if (viewRecordModal.contains(document.activeElement)) {
        document.activeElement.blur();
    }
});

viewRecordModal.addEventListener("hidden.bs.modal", function () {
    if (lastViewButton && lastViewButton.isConnected) {
        lastViewButton.focus();
    }
});

// ===================================
// Initialize Medical Records
// ===================================

records = [];

renderRecords();
loadDropdowns();
loadRecords();
