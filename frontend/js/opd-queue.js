
const queueTableBody = document.getElementById("queueTableBody");
const tokenForm = document.getElementById("tokenForm");
const tokenModalElement = document.getElementById("tokenModal");
const viewTokenModalElement = document.getElementById("viewTokenModal");

const tokenModal = new bootstrap.Modal(tokenModalElement);
const viewTokenModal = new bootstrap.Modal(viewTokenModalElement);

const queueSearch = document.getElementById("queueSearch");
const queueStatusFilter = document.getElementById("queueStatusFilter");
const callNextBtn = document.getElementById("callNextBtn");

let selectedQueueRow = null;


// Get status badge
function getQueueStatusBadge(status) {
    const badges = {
        "Waiting": "bg-warning text-dark",
        "In Progress": "bg-info text-dark",
        "Completed": "bg-success",
        "Skipped": "bg-secondary"
    };

    return `<span class="badge ${badges[status] || "bg-secondary"}">${status}</span>`;
}


// Get row details
function getQueueDetails(row) {
    if (row.dataset.queueDetails) {
        return JSON.parse(row.dataset.queueDetails);
    }

    const cells = row.querySelectorAll("td");

    return {
        token: cells[0].textContent.trim(),
        patient: cells[1].textContent.trim(),
        doctor: cells[2].textContent.trim(),
        department: cells[3].textContent.trim(),
        time: cells[4].textContent.trim(),
        status: cells[5].textContent.trim()
    };
}


// Save details in row
function saveQueueDetails(row, details) {
    row.dataset.queueDetails = JSON.stringify(details);

    row.innerHTML = `
        <td><strong>${details.token}</strong></td>
        <td>${details.patient}</td>
        <td>${details.doctor}</td>
        <td>${details.department}</td>
        <td>${details.time}</td>
        <td>${getQueueStatusBadge(details.status)}</td>
        <td>
            <button class="btn btn-sm btn-light view-token-btn">
                <i class="bi bi-eye"></i>
            </button>
        </td>
    `;
}


// Create new queue row
function createQueueRow(details) {
    const row = document.createElement("tr");
    saveQueueDetails(row, details);
    return row;
}


// Convert 24-hour time to 12-hour time
function formatQueueTime(time) {
    if (!time) return "-";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}


// Update queue statistics
function updateQueueStats() {
    let total = 0;
    let waiting = 0;
    let inProgress = 0;
    let completed = 0;

    queueTableBody.querySelectorAll("tr").forEach(row => {
        const details = getQueueDetails(row);

        total++;

        if (details.status === "Waiting") waiting++;
        if (details.status === "In Progress") inProgress++;
        if (details.status === "Completed") completed++;
    });

    document.getElementById("totalTokens").textContent = total;
    document.getElementById("waitingCount").textContent = waiting;
    document.getElementById("progressCount").textContent = inProgress;
    document.getElementById("completedCount").textContent = completed;
}


// Update currently serving patient
function updateCurrentPatient() {
    const currentRow = [...queueTableBody.querySelectorAll("tr")].find(row => {
        return getQueueDetails(row).status === "In Progress";
    });

    const currentToken = document.getElementById("currentToken");
    const currentPatient = document.getElementById("currentPatient");

    if (currentRow) {
        const details = getQueueDetails(currentRow);

        currentToken.textContent = details.token;
        currentPatient.textContent = details.patient;
    } else {
        currentToken.textContent = "No Patient";
        currentPatient.textContent = "No patient is currently being served.";
    }
}


// Search and filter queue
function applyQueueFilters() {
    const searchText = queueSearch.value.toLowerCase().trim();
    const selectedStatus = queueStatusFilter.value;

    queueTableBody.querySelectorAll("tr").forEach(row => {
        const details = getQueueDetails(row);

        const searchableText = (
            details.token + " " +
            details.patient + " " +
            details.doctor + " " +
            details.department
        ).toLowerCase();

        const matchesSearch = searchableText.includes(searchText);
        const matchesStatus = !selectedStatus || details.status === selectedStatus;

        row.style.display = matchesSearch && matchesStatus ? "" : "none";
    });
}


// Generate new token
tokenForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const patient = document.getElementById("tokenPatient").value;
    const doctor = document.getElementById("tokenDoctor").value;
    const department = document.getElementById("tokenDepartment").value;
    const time = document.getElementById("tokenTime").value;

    const tokenNumber = "T-" + String(queueTableBody.rows.length + 1).padStart(3, "0");

    const details = {
        token: tokenNumber,
        patient: patient,
        doctor: doctor,
        department: department,
        time: formatQueueTime(time),
        status: "Waiting"
    };

    const newRow = createQueueRow(details);
    queueTableBody.appendChild(newRow);

    tokenForm.reset();
    tokenModal.hide();

    updateQueueStats();
    applyQueueFilters();
});


// View token details
queueTableBody.addEventListener("click", function (event) {
    const viewButton = event.target.closest(".view-token-btn");

    if (!viewButton) return;

    selectedQueueRow = viewButton.closest("tr");

    const details = getQueueDetails(selectedQueueRow);

    document.getElementById("viewTokenNumber").textContent = details.token;
    document.getElementById("viewTokenPatient").textContent = details.patient;
    document.getElementById("viewTokenDoctor").textContent = details.doctor;
    document.getElementById("viewTokenDepartment").textContent = details.department;
    document.getElementById("viewTokenTime").textContent = details.time;
    document.getElementById("viewTokenStatus").textContent = details.status;

    viewTokenModal.show();
});


// Call next patient
callNextBtn.addEventListener("click", function () {
    const rows = [...queueTableBody.querySelectorAll("tr")];

    const currentRow = rows.find(row => {
        return getQueueDetails(row).status === "In Progress";
    });

    // Complete currently serving patient
    if (currentRow) {
        const currentDetails = getQueueDetails(currentRow);
        currentDetails.status = "Completed";
        saveQueueDetails(currentRow, currentDetails);
    }

    // Find next waiting patient
    const nextRow = rows.find(row => {
        return getQueueDetails(row).status === "Waiting";
    });

    if (nextRow) {
        const nextDetails = getQueueDetails(nextRow);
        nextDetails.status = "In Progress";
        saveQueueDetails(nextRow, nextDetails);
    } else if (!currentRow) {
        alert("No waiting patients in the queue.");
    }

    updateCurrentPatient();
    updateQueueStats();
    applyQueueFilters();
});


// Search event
queueSearch.addEventListener("input", applyQueueFilters);


// Status filter event
queueStatusFilter.addEventListener("change", applyQueueFilters);


// Initial page setup
updateQueueStats();
updateCurrentPatient();
applyQueueFilters();
