
const recordForm = document.getElementById("recordForm");
const recordModal = document.getElementById("recordModal");
const recordsTableBody = document.getElementById("recordsTableBody");

let records = [];
let selectedRecordRow = null;
let isEditingRecord = false;

// Get record details from form
function getRecordFormData() {
    return {
        patient: document.getElementById("recordPatient").value,
        doctor: document.getElementById("recordDoctor").value,
        visitDate: document.getElementById("recordDate").value,
        diagnosis: document.getElementById("recordDiagnosis").value,
        symptoms: document.getElementById("recordSymptoms").value,
        treatment: document.getElementById("recordTreatment").value,
        prescription: document.getElementById("recordPrescription").value,
        notes: document.getElementById("recordNotes").value
    };
}

// Display records in table
function renderRecords() {
    recordsTableBody.innerHTML = "";

    records.forEach(function (record) {
        const row = document.createElement("tr");
        row.dataset.recordDetails = JSON.stringify(record);

        const values = [
            record.id,
            record.patient,
            record.doctor,
            record.diagnosis,
            new Date(record.visitDate + "T00:00:00").toLocaleDateString("en-GB")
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

// Update statistics
function updateStatistics() {
    document.getElementById("totalRecords").textContent = records.length;

    const today = new Date().toISOString().split("T")[0];

    const todayCount = records.filter(record =>
        record.visitDate === today
    ).length;

    const uniquePatients = new Set(records.map(record => record.patient));
    const uniqueDoctors = new Set(records.map(record => record.doctor));

    document.getElementById("todayRecords").textContent = todayCount;
    document.getElementById("patientsCovered").textContent = uniquePatients.size;
    document.getElementById("doctorsInvolved").textContent = uniqueDoctors.size;
}

// Add or update record
recordForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const recordData = getRecordFormData();

    if (isEditingRecord && selectedRecordRow) {
        const recordId = selectedRecordRow.dataset.recordId;

        const index = records.findIndex(record => record.id === recordId);

        if (index !== -1) {
            records[index] = {
                ...records[index],
                ...recordData
            };
        }

        alert("Medical record updated successfully!");

    } else {
        const record = {
            id: "MR-" + (1001 + records.length),
            ...recordData
        };

        records.push(record);

        alert("Medical record added successfully!");
    }

    resetRecordForm();
    renderRecords();

    document.activeElement.blur();
    bootstrap.Modal.getOrCreateInstance(recordModal).hide();
});

// Reset form
function resetRecordForm() {
    recordForm.reset();
    isEditingRecord = false;
    selectedRecordRow = null;

    document.getElementById("recordSubmitBtn").innerHTML =
        '<i class="bi bi-plus-lg"></i> Save Record';
}

// Search records
document.getElementById("recordSearch").addEventListener("input", function () {
    const searchText = this.value.toLowerCase();

    recordsTableBody.querySelectorAll("tr").forEach(function (row) {
        const record = JSON.parse(row.dataset.recordDetails);

        const matches =
            record.patient.toLowerCase().includes(searchText) ||
            record.diagnosis.toLowerCase().includes(searchText);

        row.style.display = matches ? "" : "none";
    });
});

// View record
const viewRecordModal = document.getElementById("viewRecordModal");
let lastViewButton = null;

recordsTableBody.addEventListener("click", function (event) {
    const viewButton = event.target.closest(".view-record-btn");

    if (!viewButton) return;

    lastViewButton = viewButton;

    selectedRecordRow = viewButton.closest("tr");

    const record = JSON.parse(selectedRecordRow.dataset.recordDetails);

    selectedRecordRow.dataset.recordId = record.id;

    document.getElementById("viewRecordID").textContent = record.id;
    document.getElementById("viewRecordDate").textContent =
        new Date(record.visitDate + "T00:00:00").toLocaleDateString("en-GB");
    document.getElementById("viewRecordPatient").textContent = record.patient;
    document.getElementById("viewRecordDoctor").textContent = record.doctor;
    document.getElementById("viewRecordDiagnosis").textContent = record.diagnosis;
    document.getElementById("viewRecordSymptoms").textContent = record.symptoms || "-";
    document.getElementById("viewRecordTreatment").textContent = record.treatment || "-";
    document.getElementById("viewRecordPrescription").textContent = record.prescription || "-";
    document.getElementById("viewRecordNotes").textContent = record.notes || "-";

    bootstrap.Modal.getOrCreateInstance(viewRecordModal).show();
});

// Edit record
document.getElementById("editRecordBtn").addEventListener("click", function () {
    if (!selectedRecordRow) return;

    const record = JSON.parse(selectedRecordRow.dataset.recordDetails);

    isEditingRecord = true;

    document.getElementById("recordPatient").value = record.patient;
    document.getElementById("recordDoctor").value = record.doctor;
    document.getElementById("recordDate").value = record.visitDate;
    document.getElementById("recordDiagnosis").value = record.diagnosis;
    document.getElementById("recordSymptoms").value = record.symptoms;
    document.getElementById("recordTreatment").value = record.treatment;
    document.getElementById("recordPrescription").value = record.prescription;
    document.getElementById("recordNotes").value = record.notes;

    document.getElementById("recordSubmitBtn").innerHTML =
        '<i class="bi bi-pencil-square"></i> Update Record';

    document.activeElement.blur();

    viewRecordModal.addEventListener("hidden.bs.modal", function () {
        bootstrap.Modal.getOrCreateInstance(recordModal).show();
    }, { once: true });

    bootstrap.Modal.getInstance(viewRecordModal).hide();
});

// Modal cleanup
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

// Initial sample data
records = [
    {
        id: "MR-1001",
        patient: "Ali Raza",
        doctor: "Dr. Ahmed Khan",
        visitDate: "2026-12-23",
        diagnosis: "Hypertension",
        symptoms: "Headache and high blood pressure.",
        treatment: "Blood pressure monitoring and lifestyle changes.",
        prescription: "As prescribed by the doctor.",
        notes: "Follow-up recommended after two weeks."
    },
    {
        id: "MR-1002",
        patient: "Ahmed Khan",
        doctor: "Dr. Sara Malik",
        visitDate: "2026-12-22",
        diagnosis: "Common Cold",
        symptoms: "Cough, sneezing and runny nose.",
        treatment: "Rest and adequate fluids.",
        prescription: "As prescribed by the doctor.",
        notes: "Patient advised to rest."
    },
    {
        id: "MR-1003",
        patient: "Sara Ahmed",
        doctor: "Dr. Ahmed Khan",
        visitDate: "2026-12-20",
        diagnosis: "Vitamin Deficiency",
        symptoms: "Fatigue and weakness.",
        treatment: "Dietary improvements.",
        prescription: "As prescribed by the doctor.",
        notes: "Follow-up may be required."
    }
];

renderRecords();
