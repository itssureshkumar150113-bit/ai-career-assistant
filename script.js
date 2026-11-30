
const getStartedBtn = document.getElementById("getStartedBtn");
const applicationForm = document.getElementById("applicationForm");

const companyInput = document.getElementById("companyName");
const roleInput = document.getElementById("jobTitle");
const statusInput = document.getElementById("applicationStatus");
const dateInput = document.getElementById("appliedDate");

const applicationList = document.getElementById("applicationList");
const emptyState = document.getElementById("emptyState");

const totalApplications = document.getElementById("totalApplications");
const interviewCount = document.getElementById("interviewCount");
const offerCount = document.getElementById("offerCount");

const STORAGE_KEY = "aiCareerApplications";

const searchInput=document.getElementById("searchApplications");
const statusFilter =document.getElementById("statusFilter");

const statusChart = document.getElementById("statusChart");
const conversionRate =document.getElementById("conversionRate");

const exportCsvBtn =document.getElementById("exportCsvBtn");

// 1. Make Get Started scroll to the tracker
getStartedBtn.addEventListener("click", function () {
    document.getElementById("job-tracker").scrollIntoView({
        behavior: "smooth"
    });
});


// 2. Set today's date in the date input
function setDefaultDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    dateInput.value = `${year}-${month}-${day}`;
}

setDefaultDate();


// 3. Load previously saved applications
function loadApplications() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            return [];
        }

        const parsedData = JSON.parse(savedData);

        return Array.isArray(parsedData) ? parsedData : [];
    } catch (error) {
        console.error("Could not load applications:", error);
        return [];
    }
}

let applications = loadApplications();


// 4. Save applications in the browser
function saveApplications() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(applications)
        );
    } catch (error) {
        console.error("Could not save applications:", error);
        alert("Your changes could not be saved in this browser.");
    }
}


// 5. Update dashboard numbers
function updateDashboardStats() {
    totalApplications.textContent = applications.length;

    interviewCount.textContent = applications.filter(
        function (application) {
            return application.status === "Interview";
        }
    ).length;

    offerCount.textContent = applications.filter(
        function (application) {
            return application.status === "Offer";
        }
    ).length;
    updateAnalytics();

    exportCsvBtn.disabled =applications.length === 0;
}


// 6. Display applications on the page
function renderApplications() {
    applicationList.replaceChildren();

    // Get the current search and filter values.
    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    // Filter applications by company, role, and status.
    const filteredApplications = applications
        .filter(function (application) {
            const matchesSearch =
                application.company.toLowerCase().includes(searchTerm) ||
                application.role.toLowerCase().includes(searchTerm);

            const matchesStatus =
                selectedStatus === "All" ||
                application.status === selectedStatus;

            return matchesSearch && matchesStatus;
        })
        .sort(function (a, b) {
            return (b.createdAt || 0) - (a.createdAt || 0);
        });

    // Show an appropriate message when there are no results.
    emptyState.hidden = filteredApplications.length > 0;

    const emptyTitle = emptyState.querySelector("h3");
    const emptyMessage = emptyState.querySelector("p");

    if (applications.length === 0) {
        emptyTitle.textContent = "No applications yet";
        emptyMessage.textContent =
            "Add your first job application using the form above.";
    } else if (filteredApplications.length === 0) {
        emptyTitle.textContent = "No matching applications";
        emptyMessage.textContent =
            "Try another search term or choose a different status.";
    }

    // Display the matching applications.
    filteredApplications.forEach(function (application) {
        const card = document.createElement("article");
        card.className = "application-card";

        const info = document.createElement("div");
        info.className = "application-info";

        const role = document.createElement("h3");
        role.textContent = application.role;

        const company = document.createElement("p");
        company.textContent = application.company;

        const appliedDate = document.createElement("p");
        const date = new Date(
            `${application.appliedDate}T00:00:00`
        );

        appliedDate.textContent = Number.isNaN(date.getTime())
            ? `Applied: ${application.appliedDate}`
            : `Applied: ${date.toLocaleDateString()}`;

        info.append(role, company, appliedDate);

        const actions = document.createElement("div");
        actions.className = "application-actions";

        const statusSelect = document.createElement("select");
        statusSelect.className = "status-select";
        statusSelect.dataset.action = "status";
        statusSelect.dataset.id = application.id;
        statusSelect.setAttribute(
            "aria-label",
            `Status for ${application.role} at ${application.company}`
        );

        ["Applied", "Interview", "Rejected", "Offer"].forEach(
            function (status) {
                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;
                option.selected = status === application.status;

                statusSelect.appendChild(option);
            }
        );

             // Create Edit button
        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.dataset.action = "edit";
        editButton.dataset.id = application.id;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = application.id;

        actions.append(statusSelect, editButton,deleteButton);
        card.append(info, actions);
        applicationList.appendChild(card);
    });

    // Keep the dashboard statistics updated.
    updateDashboardStats();
}

// 7. Add a new application when the form is submitted
applicationForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const company = companyInput.value.trim();
    const role = roleInput.value.trim();

    // Don't add entries containing only spaces.
    if (!company || !role) {
        alert("Please enter both the company name and job role.");
        return;
    }

    const newApplication = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        company: company,
        role: role,
        status: statusInput.value,
        appliedDate: dateInput.value,
        createdAt: Date.now()
    };

    applications.unshift(newApplication);

    saveApplications();
    renderApplications();

    applicationForm.reset();
    setDefaultDate();
});


// 8. Change application status
applicationList.addEventListener("change", function (event) {
    const target = event.target;

    if (!target.matches('select[data-action="status"]')) {
        return;
    }

    const application = applications.find(function (item) {
        return item.id === target.dataset.id;
    });

    if (!application) {
        return;
    }

    application.status = target.value;

    saveApplications();
   renderApplications();
});


// 9. Delete an application
applicationList.addEventListener("click", function (event) {
    const deleteButton = event.target.closest(
        'button[data-action="delete"]'
    );

    if (!deleteButton) {
        return;
    }

    const applicationId = deleteButton.dataset.id;

    applications = applications.filter(function (application) {
        return application.id !== applicationId;
    });

    saveApplications();
    renderApplications();
});

searchInput.addEventListener("input",renderApplications);
statusFilter.addEventListener("change",renderApplications);

function updateAnalytics() {

    const total = applications.length;

    const statuses = [
        "Applied",
        "Interview",
        "Rejected",
        "Offer"
    ];

    statusChart.replaceChildren();

    statuses.forEach(function (status) {

        const count = applications.filter(function (application) {
            return application.status === status;
        }).length;

        const percentage = total === 0
            ? 0
            : (count / total) * 100;

        const chartItem = document.createElement("div");

        const label = document.createElement("div");
        label.className = "chart-label";

        const statusName = document.createElement("span");
        statusName.textContent = status;

        const statusCount = document.createElement("span");
        statusCount.textContent = count;

        label.append(statusName, statusCount);

        const track = document.createElement("div");
        track.className = "chart-track";

        const fill = document.createElement("div");
        fill.className = "chart-fill";
        fill.style.width = percentage + "%";

        track.appendChild(fill);

        chartItem.append(label, track);
        statusChart.appendChild(chartItem);
    });

    const interviewCount = applications.filter(function (application) {
        return application.status === "Interview" ||
               application.status === "Offer";
    }).length;

    const rate = total === 0
        ? 0
        : (interviewCount / total) * 100;

    conversionRate.textContent = rate.toFixed(1) + "%";
}

// Edit an existing job application
applicationList.addEventListener("click", function (event) {

    const editButton = event.target.closest(
        'button[data-action="edit"]'
    );

    if (!editButton) {
        return;
    }

    const application = applications.find(function (item) {
        return item.id === editButton.dataset.id;
    });

    if (!application) {
        return;
    }

    const newCompany = prompt(
        "Edit company name:",
        application.company
    );

    if (newCompany === null) {
        return;
    }

    const newRole = prompt(
        "Edit job role:",
        application.role
    );

    if (newRole === null) {
        return;
    }

    const newDate = prompt(
        "Edit application date (YYYY-MM-DD):",
        application.appliedDate
    );

    if (newDate === null) {
        return;
    }

    const company = newCompany.trim();
    const role = newRole.trim();
    const date = newDate.trim();

    // Validate the edited information
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    const parsedDate = new Date(`${date}T00:00:00`);

    const validDate =
        datePattern.test(date) &&
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.getFullYear() === Number(date.slice(0, 4)) &&
        parsedDate.getMonth() + 1 === Number(date.slice(5, 7)) &&
        parsedDate.getDate() === Number(date.slice(8, 10));

    if (!company || !role || !validDate) {
        alert("Please enter valid company, role, and date values.");
        return;
    }

    application.company = company;
    application.role = role;
    application.appliedDate = date;

    saveApplications();
    renderApplications();

    alert("Application updated successfully!");
});


// Export all job applications to a CSV file
function exportApplicationsToCSV() {

    if (applications.length === 0) {
        alert("No applications available to export.");
        return;
    }

    const headers = [
        "Company",
        "Job Role",
        "Status",
        "Date Applied"
    ];

    // Escape values so commas, quotes and newlines work in CSV.
    // Prefix spreadsheet-formula-like values to prevent execution.
    function escapeCSV(value) {
        let text = String(value ?? "");

        if (/^[\s]*[=+\-@\t\r]/.test(text)) {
            text = "'" + text;
        }

        return '"' + text.replace(/"/g, '""') + '"';
    }

    const rows = applications.map(function (application) {
        return [
            application.company,
            application.role,
            application.status,
            application.appliedDate
        ].map(escapeCSV).join(",");
    });

    const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows
    ].join("\r\n");

    // UTF-8 BOM helps Excel recognize Unicode characters.
    const blob = new Blob(
        ["\uFEFF", csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const downloadUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "AI-Career-Assistant-Applications.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(function () {
        URL.revokeObjectURL(downloadUrl);
    }, 1000);
}


// Run export when the button is clicked
exportCsvBtn.addEventListener("click", exportApplicationsToCSV);


// 10. Display saved applications when the page opens



// ===================================
// FEATURE 8 — RESUME UPLOAD
// ===================================

const resumeFileInput = document.getElementById("resumeFile");
const resumeFileName = document.getElementById("resumeFileName");
const analyzeResumeBtn = document.getElementById("analyzeResumeBtn");
const resumeMessage = document.getElementById("resumeMessage");

let selectedResume = null;

resumeFileInput.addEventListener("change", function () {

    const file = resumeFileInput.files[0];

    selectedResume = null;
    analyzeResumeBtn.disabled = true;
    resumeMessage.textContent = "";


   resumeTextPreview.hidden = true;
   extractedResumeText.textContent = "";


    if (!file) {
        resumeFileName.textContent = "No file selected";
        return;
    }

    const extension = file.name.split(".").pop().toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
        resumeFileName.textContent = "Invalid file format";
        resumeMessage.textContent =
            "Please upload a PDF or DOCX resume.";
        resumeFileInput.value = "";
        return;
    }

    // Maximum file size: 5 MB
    if (file.size > 5 * 1024 * 1024) {
        resumeFileName.textContent = "File too large";
        resumeMessage.textContent =
            "Please upload a file smaller than 5 MB.";
        resumeFileInput.value = "";
        return;
    }

    selectedResume = file;

    resumeFileName.textContent = file.name;
    analyzeResumeBtn.disabled = false;

    resumeMessage.textContent =
        "Resume selected successfully!";
});


/* Feature 8 - Stage 2: Resume Text Extraction */

const resumeTextPreview = document.getElementById("resumeTextPreview");
const extractedResumeText = document.getElementById("extractedResumeText");

const aiAnalysisResults = document.getElementById("aiAnalysisResults");
const aiAnalysisContent = document.getElementById("aiAnalysisContent");


// Tell PDF.js where its worker file is located
pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";


analyzeResumeBtn.addEventListener("click", async function () {
    if (analyzeResumeBtn.disabled) return;

    if (!selectedResume) {
        resumeMessage.textContent = "Please select a resume first.";
        return;
    }

    const originalButtonText = analyzeResumeBtn.textContent;

    analyzeResumeBtn.disabled = true;
    analyzeResumeBtn.textContent = "Reading Resume...";
    resumeMessage.textContent = "Reading your resume...";

    // Clear previous results
    resumeTextPreview.hidden = true;
    extractedResumeText.textContent = "";

    aiAnalysisResults.hidden = true;
    aiAnalysisContent.textContent = "";

    let currentStage = "reading";

    try {
        const file = selectedResume;
        const extension = file.name.split(".").pop().toLowerCase();

        let resumeText = "";

        // Extract PDF text
        if (extension === "pdf") {
            const arrayBuffer = await file.arrayBuffer();

            const pdf = await pdfjsLib.getDocument({
                data: new Uint8Array(arrayBuffer)
            }).promise;

            const pages = [];

            for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
                const page = await pdf.getPage(pageNumber);
                const content = await page.getTextContent();

                const pageText = content.items
                    .map(item => item.str)
                    .join(" ");

                pages.push(pageText);
            }

            resumeText = pages.join("\n\n");

        // Extract DOCX text
        } else if (extension === "docx") {
            const arrayBuffer = await file.arrayBuffer();

            const result = await mammoth.extractRawText({
                arrayBuffer: arrayBuffer
            });

            resumeText = result.value;

        } else {
            throw new Error("Unsupported file format.");
        }

        resumeText = resumeText.trim();

        // Validate extracted text
        if (!resumeText) {
            throw new Error(
                "No readable text found. Scanned resumes may require OCR."
            );
        }

        if (resumeText.length < 50) {
            throw new Error(
                "Your resume contains too little readable text."
            );
        }

        if (resumeText.length > 15000) {
            throw new Error(
                "Your resume is too long. Please upload a shorter resume."
            );
        }

        const requestBody = JSON.stringify({
            resumeText: resumeText
        });

        if (new TextEncoder().encode(requestBody).length > 20000) {
            throw new Error(
                "Resume text exceeds the allowed request size."
            );
        }

        // Display extracted text
        extractedResumeText.textContent = resumeText;
        resumeTextPreview.hidden = false;

        // Update loading state
        currentStage = "analysis";
        analyzeResumeBtn.textContent = "Analyzing...";
        resumeMessage.textContent =
            "Analyzing your resume with AI. Please wait...";

        // Call Cloudflare backend
        const response = await fetch(
            "https://ai-career-assistant-api.itssureshkumar150113.workers.dev/analyze-resume",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: requestBody,
                signal: AbortSignal.timeout(60000)
            }
        );

        // Handle rate limiting
        if (response.status === 429) {
            throw new Error(
                "Too many requests. Please wait a minute and try again."
            );
        }

        // Handle server errors
        if (response.status >= 500) {
            throw new Error(
                "AI service is temporarily unavailable. Please try again later."
            );
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.message || "AI analysis failed."
            );
        }

        if (typeof data.analysis !== "string" || !data.analysis.trim()) {
            throw new Error("AI returned an empty or invalid response.");
        }

        // Format and sanitize AI response
        const formattedAnalysis = marked.parse(data.analysis);

        aiAnalysisContent.innerHTML =
            DOMPurify.sanitize(formattedAnalysis);

        aiAnalysisResults.hidden = false;

        resumeMessage.textContent =
            "AI resume analysis completed successfully!";

    } catch (error) {
        console.error("Resume processing error:", error);

        if (error.name === "TimeoutError") {
            resumeMessage.textContent =
                "The request timed out. Please try again.";

        } else if (currentStage === "analysis") {
            resumeMessage.textContent =
                "AI analysis failed: " + error.message;

        } else {
            resumeMessage.textContent =
                "Could not read resume: " + error.message;
        }

    } finally {
        analyzeResumeBtn.disabled = false;
        analyzeResumeBtn.textContent = originalButtonText;
    }
});


renderApplications();