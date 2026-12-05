
// ======================================
// MediFlow - Appointments Management
// ======================================

const appointmentForm = document.getElementById("appointmentForm");
const appointmentsTableBody = document.getElementById("appointmentsTableBody");

const appointmentModalElement = document.getElementById("appointmentModal");
const viewAppointmentModalElement = document.getElementById("viewAppointmentModal");

const appointmentModal = bootstrap.Modal.getOrCreateInstance(appointmentModalElement);
const viewAppointmentModal = bootstrap.Modal.getOrCreateInstance(viewAppointmentModalElement);

const appointmentSearch = document.getElementById("appointmentSearch");
const appointmentStatusFilter = document.getElementById("appointmentStatusFilter");

const appointmentSubmitBtn = document.getElementById("appointmentSubmitBtn");
const appointmentModalTitle = document.getElementById("appointmentModalTitle");
const editAppointmentBtn = document.getElementById("editAppointmentBtn");

let selectedAppointmentRow = null;
let isEditingAppointment = false;


// ======================================
// Helper Functions
// ======================================

function getAppointmentStatusBadge(status) {

    const badgeClasses = {
        Confirmed: "bg-success",
        Pending: "bg-warning text-dark",
        Completed: "bg-primary",
        Cancelled: "bg-danger"
    };

    return `<span class="badge ${badgeClasses[status] || "bg-secondary"}">${status}</span>`;
}


function getAppointmentDetails(row) {

    const cells = row.querySelectorAll("td");

    const savedDetails = row.dataset.appointmentDetails;

    if (savedDetails) {
        return JSON.parse(savedDetails);
    }

    return {
        id: cells[0].textContent.trim(),
        patient: cells[1].textContent.trim(),
        doctor: cells[2].textContent.trim(),
        department: cells[3].textContent.trim(),
        date: cells[4].textContent.trim(),
        time: cells[5].textContent.trim(),
        status: cells[6].textContent.trim(),
        reason: "-"
    };
}


function saveAppointmentDetails(row, details) {
    row.dataset.appointmentDetails = JSON.stringify(details);
}


// ======================================
// Create Table Row
// ======================================

function createAppointmentRow(details) {

    const row = document.createElement("tr");

    row.innerHTML = `
        <td>${details.id}</td>
        <td>${details.patient}</td>
        <td>${details.doctor}</td>
        <td>${details.department}</td>
        <td>${details.date}</td>
        <td>${details.time}</td>
        <td>${getAppointmentStatusBadge(details.status)}</td>
        <td>
            <button class="btn btn-sm btn-light view-appointment-btn" type="button">
                <i class="bi bi-eye"></i>
            </button>
        </td>
    `;

    saveAppointmentDetails(row, details);

    return row;
}


// ======================================
// Reset Form
// ======================================

function resetAppointmentForm() {

    appointmentForm.reset();

    selectedAppointmentRow = null;
    isEditingAppointment = false;

    appointmentModalTitle.textContent = "New Appointment";

    appointmentSubmitBtn.innerHTML =
        '<i class="bi bi-calendar-plus me-1"></i> Book Appointment';
}


// ======================================
// Add / Edit Appointment
// ======================================

appointmentForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const appointmentDetails = {

        patient: document.getElementById("appointmentPatient").value,
        doctor: document.getElementById("appointmentDoctor").value,
        department: document.getElementById("appointmentDepartment").value,
        date: document.getElementById("appointmentDate").value,
        time: document.getElementById("appointmentTime").value,
        status: document.getElementById("appointmentStatus").value,
        reason: document.getElementById("appointmentReason").value.trim() || "-"

    };


    if (isEditingAppointment && selectedAppointmentRow) {

        appointmentDetails.id = getAppointmentDetails(selectedAppointmentRow).id;

        selectedAppointmentRow.innerHTML = `
            <td>${appointmentDetails.id}</td>
            <td>${appointmentDetails.patient}</td>
            <td>${appointmentDetails.doctor}</td>
            <td>${appointmentDetails.department}</td>
            <td>${appointmentDetails.date}</td>
            <td>${appointmentDetails.time}</td>
            <td>${getAppointmentStatusBadge(appointmentDetails.status)}</td>
            <td>
                <button class="btn btn-sm btn-light view-appointment-btn" type="button">
                    <i class="bi bi-eye"></i>
                </button>
            </td>
        `;

        saveAppointmentDetails(selectedAppointmentRow, appointmentDetails);

    } else {

        appointmentDetails.id = "APT-" + (1001 + appointmentsTableBody.rows.length);

        const newRow = createAppointmentRow(appointmentDetails);

        appointmentsTableBody.appendChild(newRow);
    }

    appointmentModal.hide();

    resetAppointmentForm();

    applyAppointmentFilters();

});


// ======================================
// View Appointment
// ======================================

appointmentsTableBody.addEventListener("click", function (event) {

    const viewButton = event.target.closest(".view-appointment-btn");

    if (!viewButton) return;

    selectedAppointmentRow = viewButton.closest("tr");

    const details = getAppointmentDetails(selectedAppointmentRow);

    document.getElementById("viewAppointmentID").textContent = details.id;
    document.getElementById("viewAppointmentPatient").textContent = details.patient;
    document.getElementById("viewAppointmentDoctor").textContent = details.doctor;
    document.getElementById("viewAppointmentDepartment").textContent = details.department;
    document.getElementById("viewAppointmentDate").textContent = details.date;
    document.getElementById("viewAppointmentTime").textContent = details.time;
    document.getElementById("viewAppointmentStatus").textContent = details.status;
    document.getElementById("viewAppointmentReason").textContent = details.reason;

    viewAppointmentModal.show();

});


// ======================================
// Edit Appointment
// ======================================

editAppointmentBtn.addEventListener("click", function () {

    if (!selectedAppointmentRow) return;

    const details = getAppointmentDetails(selectedAppointmentRow);

    document.getElementById("appointmentPatient").value = details.patient;
    document.getElementById("appointmentDoctor").value = details.doctor;
    document.getElementById("appointmentDepartment").value = details.department;
    document.getElementById("appointmentDate").value = details.date;
    document.getElementById("appointmentTime").value = convertToTimeInput(details.time);
    document.getElementById("appointmentStatus").value = details.status;
    document.getElementById("appointmentReason").value =
        details.reason === "-" ? "" : details.reason;

    isEditingAppointment = true;

    appointmentModalTitle.textContent = "Edit Appointment";

    appointmentSubmitBtn.innerHTML =
        '<i class="bi bi-check-lg me-1"></i> Update Appointment';

    viewAppointmentModal.hide();

    viewAppointmentModalElement.addEventListener("hidden.bs.modal", function openEditModal() {

        viewAppointmentModalElement.removeEventListener("hidden.bs.modal", openEditModal);

        appointmentModal.show();

    });

});


// ======================================
// Convert Time
// ======================================

function convertToTimeInput(time) {

    if (!time || !time.includes(" ")) {
        return time;
    }

    const [clock, period] = time.split(" ");

    let [hours, minutes] = clock.split(":");

    hours = Number(hours);

    if (period === "PM" && hours !== 12) {
        hours += 12;
    }

    if (period === "AM" && hours === 12) {
        hours = 0;
    }

    return String(hours).padStart(2, "0") + ":" + minutes;
}


// ======================================
// Search and Status Filter
// ======================================

function applyAppointmentFilters() {

    const searchValue = appointmentSearch.value.toLowerCase().trim();
    const statusValue = appointmentStatusFilter.value;

    Array.from(appointmentsTableBody.rows).forEach(row => {

        const details = getAppointmentDetails(row);

        const searchableText = [
            details.id,
            details.patient,
            details.doctor,
            details.department,
            details.date
        ].join(" ").toLowerCase();

        const matchesSearch = searchableText.includes(searchValue);

        const matchesStatus =
            statusValue === "All" || details.status === statusValue;

        row.style.display = matchesSearch && matchesStatus ? "" : "none";

    });

}


appointmentSearch.addEventListener("input", applyAppointmentFilters);

appointmentStatusFilter.addEventListener("change", applyAppointmentFilters);


// ======================================
// Modal Reset
// ======================================

appointmentModalElement.addEventListener("hidden.bs.modal", function () {

    resetAppointmentForm();

});


// ======================================
// Initial Setup
// ======================================

applyAppointmentFilters();
