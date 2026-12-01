const patientForm = document.getElementById("patientForm");
const patientModal = document.getElementById("patientModal");
const patientsTableBody = document.getElementById("patientsTableBody");

patientForm.addEventListener("submit", function (event) {

    event.preventDefault();

    // Get patient information
    const patient = {
        name: document.getElementById("patientName").value,
        gender: document.getElementById("patientGender").value,
        dob: document.getElementById("patientDOB").value,
        phone: document.getElementById("patientPhone").value,
        cnic: document.getElementById("patientCNIC").value,
        bloodGroup: document.getElementById("patientBloodGroup").value,
        address: document.getElementById("patientAddress").value,
        emergencyContact: document.getElementById("patientEmergency").value
    };

    // Update existing patient
if (isEditingPatient && selectedPatientRow) {

    selectedPatientRow.cells[1].textContent = patient.name;
    selectedPatientRow.cells[2].textContent = patient.gender;
    selectedPatientRow.cells[3].textContent = patient.phone;

    selectedPatientRow.dataset.patientDetails = JSON.stringify(patient);

    // Reset editing mode
    isEditingPatient = false;
    selectedPatientRow = null;

    // Reset form
    patientForm.reset();

    // Close Add Patient Modal
    document.activeElement.blur();

    const modal = bootstrap.Modal.getInstance(patientModal);
    modal.hide();

    alert("Patient details updated successfully!");

    return;
}

    // Generate patient ID
    const patientID = "PT-" + (1001 + patientsTableBody.rows.length);

    // Create new table row
    const newRow = document.createElement("tr");
    newRow.dataset.patientDetails = JSON.stringify(patient);

    const values = [
        patientID,
        patient.name,
        patient.gender,
        patient.phone,
        new Date().toLocaleDateString("en-GB"),
        "Active"
    ];

    values.forEach(function (value, index) {
    const cell = document.createElement("td");

    if (index === 5) {
        cell.innerHTML = '<span class="badge bg-success">Active</span>';
    } else {
        cell.textContent = value;
    }

    newRow.appendChild(cell);
});
    // Add View button
const actionCell = document.createElement("td");

const viewButton = document.createElement("button");
viewButton.className = "btn btn-sm btn-light view-patient-btn";
viewButton.innerHTML = '<i class="bi bi-eye"></i>';

actionCell.appendChild(viewButton);
newRow.appendChild(actionCell);
    // Add row to table
    patientsTableBody.appendChild(newRow);

    // Reset form and close modal
    patientForm.reset();

  const modal = bootstrap.Modal.getInstance(patientModal);

// Remove focus from the button inside the modal
document.activeElement.blur();

// Return focus after modal closes
patientModal.addEventListener("hidden.bs.modal", function () {
    document.getElementById("addPatientBtn").focus();
}, { once: true });

modal.hide();

    alert("Patient registered successfully!");

});

// Patient Search and Status Filter
const patientSearch = document.getElementById("patientSearch");
const patientStatusFilter = document.getElementById("patientStatusFilter");

function filterPatients() {

    const searchText = patientSearch.value.toLowerCase();
    const selectedStatus = patientStatusFilter.value;
    const rows = patientsTableBody.querySelectorAll("tr");

    rows.forEach(function (row) {

        const patientName = row.cells[1].textContent.toLowerCase();
        const phone = row.cells[3].textContent.toLowerCase();
        const status = row.cells[5].textContent.trim();

        const matchesSearch =
            patientName.includes(searchText) ||
            phone.includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            status === selectedStatus;

        if (matchesSearch && matchesStatus) {
            row.style.display = "";
        } else {
            row.style.display = "none";
        }

    });
}

patientSearch.addEventListener("input", filterPatients);
patientStatusFilter.addEventListener("change", filterPatients);

// View Patient Details
let selectedPatientRow = null;
let lastViewButton = null;

const viewPatientModal = document.getElementById("viewPatientModal");

patientsTableBody.addEventListener("click", function (event) {

    const viewButton = event.target.closest(".view-patient-btn");

    if (!viewButton) return;

    lastViewButton = viewButton;

    const row = viewButton.closest("tr");
    selectedPatientRow = row;

    document.getElementById("viewPatientID").textContent = row.cells[0].textContent;
    document.getElementById("viewPatientName").textContent = row.cells[1].textContent;
    document.getElementById("viewPatientGender").textContent = row.cells[2].textContent;
    document.getElementById("viewPatientPhone").textContent = row.cells[3].textContent;
    document.getElementById("viewPatientDate").textContent = row.cells[4].textContent;
    document.getElementById("viewPatientStatus").textContent = row.cells[5].textContent;
    // Get complete patient details
const patient = row.dataset.patientDetails
    ? JSON.parse(row.dataset.patientDetails)
    : null;

// Display additional details
document.getElementById("viewPatientDOB").textContent = patient?.dob || "-";
document.getElementById("viewPatientCNIC").textContent = patient?.cnic || "-";
document.getElementById("viewPatientBloodGroup").textContent = patient?.bloodGroup || "-";
document.getElementById("viewPatientAddress").textContent = patient?.address || "-";
document.getElementById("viewPatientEmergency").textContent = patient?.emergencyContact || "-";

    const viewModal = bootstrap.Modal.getOrCreateInstance(viewPatientModal);

    viewModal.show();
});

// Remove focus before modal closes
viewPatientModal.addEventListener("hide.bs.modal", function () {

    if (viewPatientModal.contains(document.activeElement)) {
        document.activeElement.blur();
    }

});

// Restore focus after modal closes
viewPatientModal.addEventListener("hidden.bs.modal", function () {

    if (lastViewButton && lastViewButton.isConnected) {
        lastViewButton.focus();
    }

});

// Edit Patient Button
let isEditingPatient = false;
const editPatientBtn = document.getElementById("editPatientBtn");

editPatientBtn.addEventListener("click", function () {

    if (!selectedPatientRow) return;
    isEditingPatient = true;

// Get patient details
const patientData = selectedPatientRow.dataset.patientDetails;

let patient = {};

if (patientData) {
    patient = JSON.parse(patientData);

    document.getElementById("patientName").value = patient.name;
    document.getElementById("patientGender").value = patient.gender;
    document.getElementById("patientDOB").value = patient.dob;
    document.getElementById("patientPhone").value = patient.phone;
    document.getElementById("patientCNIC").value = patient.cnic;
    document.getElementById("patientBloodGroup").value = patient.bloodGroup;
    document.getElementById("patientAddress").value = patient.address;
    document.getElementById("patientEmergency").value = patient.emergencyContact;

} else {

    const cells = selectedPatientRow.cells;

    document.getElementById("patientName").value = cells[1].textContent;
    document.getElementById("patientGender").value = cells[2].textContent;
    document.getElementById("patientPhone").value = cells[3].textContent;

}



    // Remove focus before closing View Modal
    document.activeElement.blur();

    // Wait until View Modal is completely closed
    viewPatientModal.addEventListener("hidden.bs.modal", function () {

        // Open Add Patient Modal
        const patientModalInstance =
            bootstrap.Modal.getOrCreateInstance(patientModal);

        patientModalInstance.show();
        document.getElementById("patientSubmitBtn").textContent = "Update Patient";

    }, { once: true });

    // Close View Patient Modal
    bootstrap.Modal.getInstance(viewPatientModal).hide();

    
});

// Reset form when Add Patient Modal closes
patientModal.addEventListener("hidden.bs.modal", function () {

    if (isEditingPatient) {
        isEditingPatient = false;
        selectedPatientRow = null;

        patientForm.reset();

        document.getElementById("patientSubmitBtn").innerHTML =
            '<i class="bi bi-person-plus"></i> Register Patient';
    }

});