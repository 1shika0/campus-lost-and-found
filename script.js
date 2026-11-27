// ========================================
// CAMPUS LOST & FOUND
// Complete JavaScript
// ========================================


// 1. CONNECT HTML ELEMENTS

const reportButton = document.getElementById("reportButton");
const reportSection = document.getElementById("reportSection");
const reportForm = document.getElementById("reportForm");
const itemsList = document.getElementById("itemsList");
const formMessage = document.getElementById("formMessage");

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");


// 2. LOAD SAVED REPORTS

let reports = [];

try {
    const savedReports = JSON.parse(
        localStorage.getItem("campusReports") || "[]"
    );

    if (Array.isArray(savedReports)) {
        reports = savedReports;
    }
} catch (error) {
    console.error("Could not load saved reports:", error);
    reports = [];
}


// Give older reports an ID and a default status.
// This preserves existing saved reports.

reports.forEach(function (item) {
    if (!item.id) {
        item.id = Date.now() + Math.random();
    }

    if (!item.status) {
        item.status = "Active";
    }

    if (!item.contact) {
        item.contact = "";
    }
});


// Save reports to browser storage

function saveReports() {
    localStorage.setItem(
        "campusReports",
        JSON.stringify(reports)
    );
}


// Save any added IDs or default values
saveReports();


// 3. OPEN AND CLOSE THE REPORT FORM

reportButton.addEventListener("click", function () {
    reportSection.hidden = !reportSection.hidden;

    if (reportSection.hidden) {
        reportButton.textContent = "Report an Item";
    } else {
        reportButton.textContent = "Close Report Form";
    }

    formMessage.textContent = "";
});


// 4. DISPLAY AND FILTER REPORTS

function displayReports() {
    // Clear previously displayed cards
    itemsList.replaceChildren();

    // Get search and filter values
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedType = typeFilter.value;
    const selectedCategory = categoryFilter.value;

    // Select reports that match all filters
    const filteredReports = reports.filter(function (item) {
        const name = (item.name || "").toLowerCase();
        const description = (item.description || "").toLowerCase();
        const location = (item.location || "").toLowerCase();

        const matchesSearch =
            name.includes(searchText) ||
            description.includes(searchText) ||
            location.includes(searchText);

        const matchesType =
            selectedType === "All" ||
            item.type === selectedType;

        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;
    });

    // Display a message when no reports match
    if (filteredReports.length === 0) {
        const message = document.createElement("p");

        if (reports.length === 0) {
            message.textContent =
                "No reports yet. Be the first to report an item!";
        } else {
            message.textContent = "No matching items found.";
        }

        itemsList.appendChild(message);
        return;
    }

    // Create a card for each matching report
    filteredReports.forEach(function (item) {
        const card = document.createElement("article");
        card.className = "item-card";

        // Item name and report type
        const heading = document.createElement("h3");
        heading.textContent =
            (item.name || "Unnamed Item") +
            " (" + (item.type || "Unknown") + ")";

        // Category
        const category = document.createElement("p");
        category.textContent =
            "Category: " + (item.category || "Other");
            //date
           const date = document.createElement("p");
date.textContent =
    "Date: " + (item.date || "Not provided");
    const location = document.createElement("p");
location.textContent =
    "Location: " + (item.location || "Not provided");

const description = document.createElement("p");
description.textContent =
    "Description: " + (item.description || "Not provided");

const contact = document.createElement("p");
contact.textContent =
    "Contact: " + (item.contact || "Not provided");

const status = document.createElement("p");
status.textContent =
    "Status: " + (item.status || "Active");
        // Add report information to the card
        card.append(
            heading,
            category,
            location,
            date,
            status
        );

        // Add a return button to active reports
        if (item.status !== "Returned") {
            const returnButton = document.createElement("button");

            returnButton.textContent = "Mark as Returned";

            returnButton.addEventListener("click", function () {
                // Update the selected report
                item.status = "Returned";

                // Save the updated status
                saveReports();

                // Refresh the displayed cards
                displayReports();
            });
const detailsButton = document.createElement("button");

detailsButton.textContent = "View Details";

detailsButton.addEventListener("click", function () {
    alert(
        "Item Name: " + item.name +
        "\nType: " + item.type +
        "\nCategory: " + item.category +
        "\nLocation: " + item.location +
        "\nDate: " + item.date +
        "\nDescription: " + item.description +
        "\nContact: " + item.contact +
        "\nStatus: " + item.status
    );
});

card.appendChild(detailsButton);
            card.appendChild(returnButton);
        }

        // Add the completed card to the page
        itemsList.appendChild(card);
    });
}


// 5. SUBMIT A NEW REPORT

reportForm.addEventListener("submit", function (event) {
    // Prevent the browser from reloading the page
    event.preventDefault();

    // Collect form information
    const newReport = {
        id: Date.now() + Math.random(),

        type: document.getElementById("itemType").value,

        name: document.getElementById("itemName").value.trim(),

        category: document.getElementById("itemCategory").value,

        location: document.getElementById("itemLocation").value.trim(),

        date: document.getElementById("itemDate").value,

        contact: document.getElementById("itemContact").value.trim(),

        description: document.getElementById("itemDescription").value.trim(),

        status: "Active"
    };

    // Check that required information is present
    if (
        !newReport.type ||
        !newReport.name ||
        !newReport.category ||
        !newReport.location ||
        !newReport.date ||
        !newReport.contact ||
        !newReport.description
    ) {
        formMessage.textContent = "Please fill in all required fields.";
        return;
    }

    // Add the new report to the beginning of the list
    reports.unshift(newReport);

    // Save reports
    saveReports();

    // Clear search and filters so the new report is visible
    searchInput.value = "";
    typeFilter.value = "All";
    categoryFilter.value = "All";

    // Display the updated report list
    displayReports();

    // Reset the form
    reportForm.reset();

    // Show success message
    formMessage.textContent = "Report submitted successfully!";

    // Close the form
    reportSection.hidden = true;
    reportButton.textContent = "Report an Item";
});


// 6. ACTIVATE SEARCH AND FILTERS

searchInput.addEventListener("input", displayReports);

typeFilter.addEventListener("change", displayReports);

categoryFilter.addEventListener("change", displayReports);


// 7. DISPLAY SAVED REPORTS WHEN THE PAGE OPENS

displayReports();