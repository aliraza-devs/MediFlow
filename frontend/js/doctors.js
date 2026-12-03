
const doctorForm = document.getElementById("doctorForm");
const doctorsTableBody = document.getElementById("doctorsTableBody");

const doctorModal = document.getElementById("doctorModal");
const doctorSubmitBtn = document.getElementById("doctorSubmitBtn");


// Register New Doctor
// Register or Update Doctor
doctorForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const doctor = {
        name: document.getElementById("doctorName").value.trim(),
        gender: document.getElementById("doctorGender").value,
        specialization: document.getElementById("doctorSpecialization").value.trim(),
        department: document.getElementById("doctorDepartment").value,
        qualification: document.getElementById("doctorQualification").value.trim(),
        experience: document.getElementById("doctorExperience").value,
        phone: document.getElementById("doctorPhone").value.trim(),
        email: document.getElementById("doctorEmail").value.trim(),
        fee: document.getElementById("doctorFee").value,
        status: document.getElementById("doctorStatus").value
    };

    // Update existing doctor
    if (isEditingDoctor && selectedDoctorRow) {

        const cells = selectedDoctorRow.cells;

        cells[1].textContent = doctor.name;
        cells[2].textContent = doctor.specialization;
        cells[3].textContent = doctor.department;
        cells[4].textContent = doctor.phone;

        const badge = document.createElement("span");
        badge.className = doctor.status === "Available"
            ? "badge bg-success"
            : "badge bg-secondary";
        badge.textContent = doctor.status;

        cells[5].textContent = "";
        cells[5].appendChild(badge);

        selectedDoctorRow.dataset.doctorDetails = JSON.stringify(doctor);

        isEditingDoctor = false;
        selectedDoctorRow = null;

        alert("Doctor updated successfully!");

    } else {

        // Register new doctor
        const doctorID = "DR-" + (1001 + doctorsTableBody.rows.length);

        const newRow = document.createElement("tr");
        newRow.dataset.doctorDetails = JSON.stringify(doctor);

        const values = [
            doctorID,
            doctor.name,
            doctor.specialization,
            doctor.department,
            doctor.phone,
            doctor.status
        ];

        values.forEach(function (value, index) {

            const cell = document.createElement("td");

            if (index === 5) {
                const badge = document.createElement("span");
                badge.className = doctor.status === "Available"
                    ? "badge bg-success"
                    : "badge bg-secondary";
                badge.textContent = doctor.status;
                cell.appendChild(badge);
            } else {
                cell.textContent = value;
            }

            newRow.appendChild(cell);

        });

        const actionCell = document.createElement("td");
        const viewButton = document.createElement("button");

        viewButton.className = "btn btn-sm btn-light view-doctor-btn";
        viewButton.innerHTML = '<i class="bi bi-eye"></i>';
        viewButton.type = "button";

        actionCell.appendChild(viewButton);
        newRow.appendChild(actionCell);

        doctorsTableBody.appendChild(newRow);

        alert("Doctor registered successfully!");
    }

    doctorForm.reset();
    doctorSubmitBtn.textContent = "Add Doctor";

    bootstrap.Modal.getOrCreateInstance(doctorModal).hide();

});


const doctorSearch = document.getElementById("doctorSearch");
const doctorStatusFilter = document.getElementById("doctorStatusFilter");


// Search and filter doctors
function filterDoctors() {

    const searchText = doctorSearch.value.toLowerCase().trim();
    const selectedStatus = doctorStatusFilter.value;

    const rows = doctorsTableBody.querySelectorAll("tr");

    rows.forEach(function (row) {

        const doctorID = row.cells[0].textContent.toLowerCase();
        const doctorName = row.cells[1].textContent.toLowerCase();
        const doctorStatus = row.cells[5].textContent.trim();

        const matchesSearch =
            doctorID.includes(searchText) ||
            doctorName.includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            doctorStatus === selectedStatus;

        row.style.display =
            matchesSearch && matchesStatus ? "" : "none";

    });

}


// Run search when typing
doctorSearch.addEventListener("input", filterDoctors);


// Run filter when status changes
doctorStatusFilter.addEventListener("change", filterDoctors);


let selectedDoctorRow = null;

const viewDoctorModal = document.getElementById("viewDoctorModal");


// View Doctor Details
doctorsTableBody.addEventListener("click", function (event) {

    const viewButton = event.target.closest(".view-doctor-btn");

    if (!viewButton) return;

    selectedDoctorRow = viewButton.closest("tr");

    const cells = selectedDoctorRow.cells;

    // Get saved doctor details
    const doctorData = selectedDoctorRow.dataset.doctorDetails;

    let doctor = {};

    if (doctorData) {
        doctor = JSON.parse(doctorData);
    }

    // Display basic information
    document.getElementById("viewDoctorID").textContent =
        cells[0].textContent;

    document.getElementById("viewDoctorName").textContent =
        cells[1].textContent;

    document.getElementById("viewDoctorSpecialization").textContent =
        cells[2].textContent;

    document.getElementById("viewDoctorDepartment").textContent =
        cells[3].textContent;

    document.getElementById("viewDoctorPhone").textContent =
        cells[4].textContent;

    document.getElementById("viewDoctorStatus").textContent =
        cells[5].textContent.trim();


    // Display additional information
    document.getElementById("viewDoctorGender").textContent =
        doctor.gender || "-";

    document.getElementById("viewDoctorQualification").textContent =
        doctor.qualification || "-";

    document.getElementById("viewDoctorExperience").textContent =
        doctor.experience
            ? doctor.experience + " years"
            : "-";

    document.getElementById("viewDoctorEmail").textContent =
        doctor.email || "-";

    document.getElementById("viewDoctorFee").textContent =
        doctor.fee
            ? "PKR " + doctor.fee
            : "-";


    // Open View Doctor Modal
    bootstrap.Modal.getOrCreateInstance(viewDoctorModal).show();

});

// Edit Doctor
let isEditingDoctor = false;

const editDoctorBtn = document.getElementById("editDoctorBtn");

editDoctorBtn.addEventListener("click", function () {

    if (!selectedDoctorRow) return;

    const cells = selectedDoctorRow.cells;

    // Get saved doctor details
    const doctorData = selectedDoctorRow.dataset.doctorDetails;
    const doctor = doctorData ? JSON.parse(doctorData) : {};

    // Fill form with existing data
    document.getElementById("doctorName").value = cells[1].textContent;
    document.getElementById("doctorGender").value = doctor.gender || "";
    document.getElementById("doctorSpecialization").value = cells[2].textContent;
    document.getElementById("doctorDepartment").value = cells[3].textContent;
    document.getElementById("doctorQualification").value = doctor.qualification || "";
    document.getElementById("doctorExperience").value = doctor.experience || "";
    document.getElementById("doctorPhone").value = cells[4].textContent;
    document.getElementById("doctorEmail").value = doctor.email || "";
    document.getElementById("doctorFee").value = doctor.fee || "";
    document.getElementById("doctorStatus").value = cells[5].textContent.trim();

    isEditingDoctor = true;

    doctorSubmitBtn.textContent = "Update Doctor";

    // Close View modal first
    bootstrap.Modal.getOrCreateInstance(viewDoctorModal).hide();

    // Open Add/Edit modal after View modal closes
    viewDoctorModal.addEventListener("hidden.bs.modal", function openEditModal() {

        bootstrap.Modal.getOrCreateInstance(doctorModal).show();

        viewDoctorModal.removeEventListener("hidden.bs.modal", openEditModal);

    });

});
