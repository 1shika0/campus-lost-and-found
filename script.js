// ========================================
// CAMPUS LOST & FOUND
// Complete JavaScript
// ========================================


// FIREBASE CONNECTION

    const firebaseConfig = {
    apiKey: "AIzaSyCoFYTIZnVhyK76b5ipzsXiZzhTf1evWAI",
    authDomain: "campus-lost-and-found-649d4.firebaseapp.com",
    projectId: "campus-lost-and-found-649d4",
    storageBucket: "campus-lost-and-found-649d4.firebasestorage.app",
    messagingSenderId: "927874841032",
    appId: "1:927874841032:web:9a8090beb5b1b03a03a8fd"
  };


firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// 1. CONNECT HTML ELEMENTS

const reportButton = document.getElementById("reportButton");
const reportSection = document.getElementById("reportSection");
const reportForm = document.getElementById("reportForm");
const itemsList = document.getElementById("itemsList");
const formMessage = document.getElementById("formMessage");

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");


// 2. LOAD REPORTS FROM FIRESTORE

let reports = [];

// Keep a local backup in the browser
function saveReports() {
    localStorage.setItem(
        "campusReports",
        JSON.stringify(reports)
    );
}

// LOAD REPORTS ONLY AFTER VERIFIED LOGIN

let reportsListenerStarted = false;

function startReportsListener() {

    if (reportsListenerStarted) {
        return;
    }

    reportsListenerStarted = true;

    // RESTORE OLD REPORTS TO FIREBASE ONCE
    const oldReportsToRestore = JSON.parse(
        localStorage.getItem("campusReports") || "[]"
    );

    db.collection("reports").get().then(function (snapshot) {

        if (snapshot.empty && oldReportsToRestore.length > 0) {

            const batch = db.batch();

            oldReportsToRestore.forEach(function (item) {

                const reportRef = db.collection("reports").doc(
                    String(item.id)
                );

                const reportData = {
                    ...item,
                    status: "Active"
                };

                batch.set(reportRef, reportData);
            });

            return batch.commit();
        }

    }).catch(function (error) {
        console.error("Report recovery error:", error);
    });

    // Listen for live updates from Firebase
    db.collection("reports").onSnapshot(
        function (snapshot) {

            reports = snapshot.docs.map(function (doc) {
                return {
                    ...doc.data(),
                    id: doc.id
                };
            });

            saveReports();
            displayReports();

        },
        function (error) {
            console.error("Firebase loading error:", error);
        }
    );
}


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
        const detailsButton = document.createElement("button");

detailsButton.textContent = "View Details";

detailsButton.addEventListener("click", function () {

    const overlay = document.createElement("div");

    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.6);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        padding: 15px;
        box-sizing: border-box;
    `;

    const modal = document.createElement("div");

    modal.style.cssText = `
        background: #F5F1E8;
        color: #333;
        width: 100%;
        max-width: 450px;
        max-height: 85vh;
        overflow-y: auto;
        padding: 25px;
        border-radius: 15px;
        box-sizing: border-box;
        font-family: Arial, sans-serif;
    `;

    const heading = document.createElement("h2");
    heading.textContent = "Item Details";
    heading.style.color = "#2E7D32";

    const details = document.createElement("div");

    const fields = [
        ["Item Name", item.name],
        ["Type", item.type],
        ["Category", item.category],
        ["Location", item.location],
        ["Date", item.date],
        ["Description", item.description],
        ["Contact", item.contact],
        ["Status", item.status]
    ];

    fields.forEach(function (field) {

        const row = document.createElement("p");

        const label = document.createElement("strong");
        label.textContent = field[0] + ": ";

        const value = document.createElement("span");
        value.textContent = field[1] || "Not provided";

        row.appendChild(label);
        row.appendChild(value);

        details.appendChild(row);
    });

    const closeButton = document.createElement("button");
    closeButton.textContent = "Close";

    closeButton.style.cssText = `
        background: #2E7D32;
        color: white;
        border: none;
        padding: 10px 25px;
        border-radius: 6px;
        cursor: pointer;
        font-size: 15px;
    `;

    closeButton.addEventListener("click", function () {
        overlay.remove();
    });

    overlay.addEventListener("click", function (event) {
        if (event.target === overlay) {
            overlay.remove();
        }
    });

    modal.appendChild(heading);
    modal.appendChild(details);
    modal.appendChild(closeButton);

    overlay.appendChild(modal);

    document.body.appendChild(overlay);

});

card.appendChild(detailsButton);
        if (item.status !== "Returned") {
            const returnButton = document.createElement("button");

            returnButton.textContent = "Mark as Returned";

            returnButton.addEventListener("click", function () {
                // Update the selected report
             db.collection("reports").doc(item.id).update({
    status: "Returned"
}).catch(function (error) {
    alert("Could not update the report. Please try again.")
    console.error("Error updating report:", error);
    ;
});
            });

            card.appendChild(returnButton);
        }

        // Add the completed card to the page
        itemsList.appendChild(card);
    });
}


// 5. SUBMIT A NEW REPORT

reportForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const newReport = {
        id: Date.now().toString(),
        type: document.getElementById("itemType").value,
        name: document.getElementById("itemName").value.trim(),
        category: document.getElementById("itemCategory").value,
        location: document.getElementById("itemLocation").value.trim(),
        date: document.getElementById("itemDate").value,
        contact: document.getElementById("itemContact").value.trim(),
        description: document.getElementById("itemDescription").value.trim(),
        status: "Active"
    };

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

    db.collection("reports").add(newReport)
        .then(function () {
            searchInput.value = "";
            typeFilter.value = "All";
            categoryFilter.value = "All";

            reportForm.reset();
            formMessage.textContent = "Report submitted successfully!";

            reportSection.hidden = true;
            reportButton.textContent = "Report an Item";
        })
        .catch(function (error) {
            console.error("Error submitting report:", error);
            formMessage.textContent = "Could not submit report. Please try again.";
        });
});


// 6. ACTIVATE SEARCH AND FILTERS

searchInput.addEventListener("input", displayReports);

typeFilter.addEventListener("change", displayReports);

categoryFilter.addEventListener("change", displayReports);


// ========================================
// FIREBASE AUTHENTICATION
// ========================================

const authContainer = document.getElementById("auth-container");
const loginSection = document.getElementById("login-section");
const registerSection = document.getElementById("register-section");

let registrationInProgress = false;
let appStarted = false;

// Show or hide the main website
function setWebsiteVisibility(isVisible) {
    document.body.classList.toggle("user-logged-in", isVisible);

    document.querySelectorAll("header, main, footer").forEach(function (element) {
        element.style.display = isVisible ? "" : "none";
    });

    authContainer.style.display = isVisible ? "none" : "block";
}

// Switch between login and registration
document.getElementById("show-register").addEventListener("click", function () {
    loginSection.style.display = "none";
    registerSection.style.display = "block";
});

document.getElementById("show-login").addEventListener("click", function () {
    registerSection.style.display = "none";
    loginSection.style.display = "block";
});

// Registration
document.getElementById("register-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;
    const course = document.getElementById("register-course").value.trim();
    const branch = document.getElementById("register-branch").value.trim();
    const message = document.getElementById("register-message");

    try {
        registrationInProgress = true;

        const result = await auth.createUserWithEmailAndPassword(email, password);

        await result.user.updateProfile({
            displayName: name
        });

        await db.collection("users").doc(result.user.uid).set({
            fullName: name,
            email: email,
            course: course,
            branch: branch
        });

        await result.user.sendEmailVerification();

        message.textContent = "Registration successful! Please verify your email, then log in.";

        await auth.signOut();

        registrationInProgress = false;

        document.getElementById("register-form").reset();
        registerSection.style.display = "none";
        loginSection.style.display = "block";

    } catch (error) {
        registrationInProgress = false;
        message.textContent = error.message;
    }
});

// Login
document.getElementById("login-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    const message = document.getElementById("login-message");

    try {
        const result = await auth.signInWithEmailAndPassword(email, password);

        if (!result.user.emailVerified) {
            message.textContent = "Please verify your email before logging in.";
            await auth.signOut();
            return;
        }

        message.textContent = "Login successful!";

    } catch (error) {
        message.textContent = error.message;
    }
});

// Forgot password
document.getElementById("forgot-password").addEventListener("click", async function () {
    const email = document.getElementById("login-email").value.trim();
    const message = document.getElementById("login-message");

    if (!email) {
        message.textContent = "Please enter your email address first.";
        return;
    }

    try {
        await auth.sendPasswordResetEmail(email);
        message.textContent = "Password reset email sent. Please check your inbox.";
    } catch (error) {
        message.textContent = error.message;
    }
});

// Logout button
const logoutButton = document.createElement("button");
logoutButton.textContent = "Logout";
logoutButton.id = "logout-button";
logoutButton.style.display = "none";

document.querySelector("header").appendChild(logoutButton);

logoutButton.addEventListener("click", async function () {
    await auth.signOut();
});
// Check login status
auth.onAuthStateChanged(function (user) {

    if (registrationInProgress) {
        setWebsiteVisibility(false);
        document.body.classList.add("auth-ready");
        return;
    }

    if (user && user.emailVerified) {

        setWebsiteVisibility(true);
        logoutButton.style.display = "inline-block";
        document.body.classList.add("auth-ready");

        if (!appStarted) {
            appStarted = true;
            startReportsListener();
        }

    } else {

        setWebsiteVisibility(false);
        logoutButton.style.display = "none";
        document.body.classList.add("auth-ready");

        if (user && !user.emailVerified) {
            auth.signOut();
        }
    }
});