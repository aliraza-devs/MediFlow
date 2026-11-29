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

    // Generate patient ID
    const patientID = "PT-" + (1001 + patientsTableBody.rows.length);

    // Create new table row
    const newRow = document.createElement("tr");

    const values = [
        patientID,
        patient.name,
        patient.gender,
        patient.phone,
        new Date().toLocaleDateString("en-GB"),
        "Active"
    ];

    values.forEach(function (value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        newRow.appendChild(cell);
    });

    // Add action button
    const actionCell = document.createElement("td");
    actionCell.textContent = "View";
    newRow.appendChild(actionCell);

    // Add row to table
    patientsTableBody.appendChild(newRow);

    // Reset form and close modal
    patientForm.reset();

    const modal = bootstrap.Modal.getInstance(patientModal);

patientModal.addEventListener("hidden.bs.modal", function () {
    document.getElementById("addPatientBtn").focus();
}, { once: true });

modal.hide();

    alert("Patient registered successfully!");

});
