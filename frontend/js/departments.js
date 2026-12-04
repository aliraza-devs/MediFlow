
const departmentForm = document.getElementById("departmentForm");
const departmentsTableBody = document.getElementById("departmentsTableBody");

const departmentModal = document.getElementById("departmentModal");
const viewDepartmentModal = document.getElementById("viewDepartmentModal");

const departmentSubmitBtn = document.getElementById("departmentSubmitBtn");
const editDepartmentBtn = document.getElementById("editDepartmentBtn");

const departmentSearch = document.getElementById("departmentSearch");
const departmentStatusFilter = document.getElementById("departmentStatusFilter");

let isEditingDepartment = false;
let selectedDepartmentRow = null;


// Add or Update Department
departmentForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const department = {
        name: document.getElementById("departmentName").value.trim(),
        head: document.getElementById("departmentHead").value.trim(),
        location: document.getElementById("departmentLocation").value.trim(),
        phone: document.getElementById("departmentPhone").value.trim(),
        description: document.getElementById("departmentDescription").value.trim(),
        status: document.getElementById("departmentStatus").value
    };

    // Update existing department
    if (isEditingDepartment && selectedDepartmentRow) {

        const cells = selectedDepartmentRow.cells;

        cells[1].textContent = department.name;
        cells[2].textContent = department.head;

        const badge = document.createElement("span");

        badge.className = department.status === "Active"
            ? "badge bg-success"
            : "badge bg-secondary";

        badge.textContent = department.status;

        cells[4].textContent = "";
        cells[4].appendChild(badge);

        selectedDepartmentRow.dataset.departmentDetails =
            JSON.stringify(department);

        isEditingDepartment = false;
        selectedDepartmentRow = null;

        alert("Department updated successfully!");

    } else {

        // Add new department
        const departmentID =
            "DEP-" + (101 + departmentsTableBody.rows.length);

        const newRow = document.createElement("tr");

        department.doctors = 0;

        newRow.dataset.departmentDetails = JSON.stringify(department);

        const values = [
            departmentID,
            department.name,
            department.head,
            department.doctors,
            department.status
        ];

        values.forEach(function (value, index) {

            const cell = document.createElement("td");

            if (index === 4) {

                const badge = document.createElement("span");

                badge.className = department.status === "Active"
                    ? "badge bg-success"
                    : "badge bg-secondary";

                badge.textContent = department.status;

                cell.appendChild(badge);

            } else {

                cell.textContent = value;

            }

            newRow.appendChild(cell);

        });

        // Action button
        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.className =
            "btn btn-sm btn-light view-department-btn";

        viewButton.type = "button";

        viewButton.innerHTML = '<i class="bi bi-eye"></i>';

        actionCell.appendChild(viewButton);
        newRow.appendChild(actionCell);

        departmentsTableBody.appendChild(newRow);

        alert("Department added successfully!");
    }

    departmentForm.reset();

    departmentSubmitBtn.innerHTML =
        '<i class="bi bi-plus-lg me-1"></i> Add Department';

    bootstrap.Modal.getOrCreateInstance(departmentModal).hide();

    filterDepartments();

});


// View Department Details
departmentsTableBody.addEventListener("click", function (event) {

    const viewButton = event.target.closest(".view-department-btn");

    if (!viewButton) return;

    selectedDepartmentRow = viewButton.closest("tr");

    const cells = selectedDepartmentRow.cells;

    const savedData = selectedDepartmentRow.dataset.departmentDetails;

    const department = savedData ? JSON.parse(savedData) : {};

    document.getElementById("viewDepartmentID").textContent =
        cells[0].textContent;

    document.getElementById("viewDepartmentName").textContent =
        cells[1].textContent;

    document.getElementById("viewDepartmentHead").textContent =
        cells[2].textContent;

    document.getElementById("viewDepartmentDoctors").textContent =
        cells[3].textContent;

    document.getElementById("viewDepartmentStatus").textContent =
        cells[4].textContent.trim();

    document.getElementById("viewDepartmentLocation").textContent =
        department.location || "-";

    document.getElementById("viewDepartmentPhone").textContent =
        department.phone || "-";

    document.getElementById("viewDepartmentDescription").textContent =
        department.description || "-";

    bootstrap.Modal.getOrCreateInstance(viewDepartmentModal).show();

});


// Edit Department
editDepartmentBtn.addEventListener("click", function () {

    if (!selectedDepartmentRow) return;

    const cells = selectedDepartmentRow.cells;

    const savedData = selectedDepartmentRow.dataset.departmentDetails;

    const department = savedData ? JSON.parse(savedData) : {};

    document.getElementById("departmentName").value =
        cells[1].textContent;

    document.getElementById("departmentHead").value =
        cells[2].textContent;

    document.getElementById("departmentLocation").value =
        department.location || "";

    document.getElementById("departmentPhone").value =
        department.phone || "";

    document.getElementById("departmentDescription").value =
        department.description || "";

    document.getElementById("departmentStatus").value =
        cells[4].textContent.trim();

    isEditingDepartment = true;

    departmentSubmitBtn.innerHTML =
        '<i class="bi bi-pencil-square me-1"></i> Update Department';

    // Open edit modal after view modal closes
    viewDepartmentModal.addEventListener(
        "hidden.bs.modal",
        function openEditModal() {

            bootstrap.Modal.getOrCreateInstance(departmentModal).show();

            viewDepartmentModal.removeEventListener(
                "hidden.bs.modal",
                openEditModal
            );

        }
    );

    bootstrap.Modal.getOrCreateInstance(viewDepartmentModal).hide();

});


// Reset form when department modal closes
departmentModal.addEventListener("hidden.bs.modal", function () {

    isEditingDepartment = false;
    selectedDepartmentRow = null;

    departmentForm.reset();

    departmentSubmitBtn.innerHTML =
        '<i class="bi bi-plus-lg me-1"></i> Add Department';

});


// Search and Filter Departments
function filterDepartments() {

    const searchText = departmentSearch.value.toLowerCase().trim();

    const selectedStatus = departmentStatusFilter.value;

    const rows = departmentsTableBody.querySelectorAll("tr");

    rows.forEach(function (row) {

        const departmentID = row.cells[0].textContent.toLowerCase();

        const departmentName = row.cells[1].textContent.toLowerCase();

        const departmentHead = row.cells[2].textContent.toLowerCase();

        const departmentStatus = row.cells[4].textContent.trim();

        const matchesSearch =
            departmentID.includes(searchText) ||
            departmentName.includes(searchText) ||
            departmentHead.includes(searchText);

        const matchesStatus =
            selectedStatus === "All" ||
            departmentStatus === selectedStatus;

        row.style.display =
            matchesSearch && matchesStatus ? "" : "none";

    });

}

departmentSearch.addEventListener("input", filterDepartments);

departmentStatusFilter.addEventListener("change", filterDepartments);
