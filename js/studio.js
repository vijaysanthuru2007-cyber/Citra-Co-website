
// ==========================================
// CITRA & CO. - STUDIO BOOKING SYSTEM
// ==========================================

const BOOKINGS_KEY = "citraCoBookings";

// Experience details
const EXPERIENCE_DATA = {
    visit: {
        name: "Studio Visit",
        price: 0,
        description: "Tea and a tour of the studio"
    },

    pottery: {
        name: "Pottery for Two",
        price: 90,
        description: "A two-hour pottery session for two"
    },

    styling: {
        name: "Styling Session",
        price: 35,
        description: "A one-hour styling session"
    }
};

// Day names
const DAY_NAMES = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

// Get element by ID
function getElement(id) {
    return document.getElementById(id);
}

// Get today's date
function getTodayDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// ==========================================
// LOCAL STORAGE
// ==========================================

// Get saved bookings
function getBookings() {
    try {
        const saved = localStorage.getItem(BOOKINGS_KEY);

        if (!saved) return [];

        const bookings = JSON.parse(saved);

        return Array.isArray(bookings) ? bookings : [];

    } catch (error) {
        console.error("Error reading bookings:", error);
        return [];
    }
}

// Save bookings
function saveBookings(bookings) {
    try {
        localStorage.setItem(
            BOOKINGS_KEY,
            JSON.stringify(bookings)
        );

        renderBookings();

        return true;

    } catch (error) {
        console.error("Error saving bookings:", error);

        alert("Unable to save booking. Please try again.");

        return false;
    }
}

// ==========================================
// OPENING HOURS
// ==========================================

// Thursday to Sunday
function isOpenDay(day) {
    return day === 0 || day >= 4;
}

// Find next opening day
function getNextOpeningDay(day) {
    for (let offset = 1; offset <= 7; offset++) {
        const nextDay = (day + offset) % 7;

        if (isOpenDay(nextDay)) {
            return DAY_NAMES[nextDay];
        }
    }

    return "Thursday";
}

// Update opening hours
function updateOpeningHours() {
    const now = new Date();

    const day = now.getDay();
    const hour = now.getHours();

    const openNow =
        isOpenDay(day) &&
        hour >= 10 &&
        hour < 18;

    const status = getElement("openStatus");
    const todayHours = getElement("todayHours");

    if (status) {
        status.textContent = openNow
            ? "● OPEN NOW"
            : "● CLOSED";

        status.classList.toggle("is-open", openNow);
    }

    if (todayHours) {
        let message;

        if (openNow) {
            message = "Closes today at 6pm";

        } else if (isOpenDay(day) && hour < 10) {
            message = "Opens today at 10am";

        } else {
            message = `Opens ${getNextOpeningDay(day)} at 10am`;
        }

        todayHours.textContent = message;
    }

    // Highlight today's row
    document.querySelectorAll(
        "#openingHoursList [data-day]"
    ).forEach(row => {
        const rowDay = Number(row.dataset.day);

        row.classList.toggle("today", rowDay === day);

        const name = row.children[0];

        if (name) {
            name.textContent = rowDay === day
                ? `${DAY_NAMES[rowDay]} - TODAY`
                : DAY_NAMES[rowDay];
        }
    });
}

// ==========================================
// EXPERIENCE PRICE
// ==========================================

function calculateTotal() {
    const experience = getElement("experience");
    const guestsInput = getElement("guests");

    if (!experience || !guestsInput) return 0;

    const type = experience.value;
    const guests = Number(guestsInput.value);

    if (!EXPERIENCE_DATA[type]) return 0;

    if (type === "visit") return 0;

    if (type === "pottery") return 90;

    if (type === "styling") {
        return 35 * guests;
    }

    return 0;
}

// Update total
function updateTotal() {
    const total = getElement("bookingTotal");

    if (total) {
        total.textContent = `$${calculateTotal()}`;
    }
}

// ==========================================
// FORM VALIDATION
// ==========================================

// Display error
function setError(field, message) {
    const input = getElement(field);
    const error = getElement(`${field}Error`);

    if (error) {
        error.textContent = message;
    }

    if (input) {
        input.classList.toggle("invalid", Boolean(message));
    }
}

// Convert 10:00 AM into 24-hour time
function parseBookingTime(time) {
    const match = time.match(
        /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
    );

    if (!match) return null;

    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const period = match[3].toUpperCase();

    if (
        hour < 1 ||
        hour > 12 ||
        minute < 0 ||
        minute > 59
    ) {
        return null;
    }

    if (period === "PM" && hour !== 12) {
        hour += 12;
    }

    if (period === "AM" && hour === 12) {
        hour = 0;
    }

    return { hour, minute };
}

// Validate booking
function validateBooking() {
    let valid = true;

    const name = getElement("fullName").value.trim();
    const email = getElement("email").value.trim();
    const phone = getElement("phone").value.trim();

    const experience = getElement("experience").value;
    const guests = Number(getElement("guests").value);

    const dateValue = getElement("bookingDate").value;
    const time = getElement("bookingTime").value;

    const notes = getElement("notes").value;

    const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const phonePattern =
        /^[+0-9()\-\s]{7,20}$/;

    // Date validation
    const dateParts = dateValue
        ? dateValue.split("-").map(Number)
        : [];

    const chosenDate = dateParts.length === 3
        ? new Date(
            dateParts[0],
            dateParts[1] - 1,
            dateParts[2]
        )
        : null;

    const dateIsValid =
        chosenDate &&
        chosenDate.getFullYear() === dateParts[0] &&
        chosenDate.getMonth() === dateParts[1] - 1 &&
        chosenDate.getDate() === dateParts[2];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selectedDay = dateIsValid
        ? chosenDate.getDay()
        : -1;

    // Time validation
    const parsedTime = time
        ? parseBookingTime(time)
        : null;

    let selectedDateTime = null;

    if (dateIsValid && parsedTime) {
        selectedDateTime = new Date(
            dateParts[0],
            dateParts[1] - 1,
            dateParts[2],
            parsedTime.hour,
            parsedTime.minute
        );
    }

    const now = new Date();

    const isPastTime =
        selectedDateTime !== null &&
        selectedDateTime <= now;

    // All errors
    const errors = {

        fullName: !name
            ? "Please enter your full name."
            : name.length < 2
                ? "Name must contain at least 2 characters."
                : "",

        email: !email
            ? "Please enter your email address."
            : !emailPattern.test(email)
                ? "Please enter a valid email address."
                : "",

        phone: phone && !phonePattern.test(phone)
            ? "Please enter a valid phone number."
            : "",

        experience: !experience
            ? "Please choose an experience."
            : !EXPERIENCE_DATA[experience]
                ? "Please choose a valid experience."
                : "",

        guests: !Number.isInteger(guests) ||
            guests < 1 ||
            guests > 8
                ? "Guests must be between 1 and 8."
                : experience === "pottery" && guests !== 2
                    ? "Pottery for Two requires exactly 2 guests."
                    : "",

        bookingDate: !dateValue
            ? "Please choose a date."
            : !dateIsValid
                ? "Please choose a valid date."
                : chosenDate < today
                    ? "Please choose today or a future date."
                    : !isOpenDay(selectedDay)
                        ? "The studio is open Thursday to Sunday only."
                        : "",

        bookingTime: !time
            ? "Please choose a time."
            : !parsedTime
                ? "Please choose a valid time."
                : parsedTime.hour < 10 || parsedTime.hour >= 18
                    ? "Booking time must be between 10 AM and 6 PM."
                    : isPastTime
                        ? "Please choose a future time."
                        : ""
    };

    // Display errors
    Object.entries(errors).forEach(([field, message]) => {
        setError(field, message);

        if (message) {
            valid = false;
        }
    });

    // Notes validation
    if (notes.length > 300) {
        setError(
            "notes",
            "Please keep your note under 300 characters."
        );

        valid = false;

    } else {
        setError("notes", "");
    }

    return valid;
}

// ==========================================
// DISPLAY SAVED BOOKINGS
// ==========================================

function renderBookings() {
    const bookings = getBookings();

    const list = getElement("bookingsList");
    const count = getElement("bookingCount");

    if (!list) return;

    if (count) {
        count.textContent = bookings.length;
    }

    list.replaceChildren();

    if (bookings.length === 0) {
        const empty = document.createElement("p");

        empty.className = "no-bookings";
        empty.textContent =
            "No bookings yet. Pick an experience to get started.";

        list.appendChild(empty);

        return;
    }

    bookings.forEach(booking => {
        const card = document.createElement("article");
        card.className = "booking-entry";

        const top = document.createElement("div");
        top.className = "booking-entry-top";

        const details = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent =
            booking.experienceName || "Studio Booking";

        const dateText = document.createElement("p");

        const date = new Date(`${booking.date}T00:00:00`);

        dateText.textContent = Number.isNaN(date.getTime())
            ? booking.date || ""
            : date.toLocaleDateString("en", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });

        const timeText = document.createElement("p");
        timeText.textContent = booking.time || "";

        const guestText = document.createElement("p");
        guestText.textContent =
            `${booking.guests} guest(s) · $${booking.total}`;

        const contact = document.createElement("p");
        contact.textContent =
            `${booking.name || ""} · ${booking.email || ""}`;

        const cancelButton = document.createElement("button");
        cancelButton.className = "cancel-booking";
        cancelButton.textContent = "CANCEL";
        cancelButton.dataset.cancelBooking = booking.id;

        details.append(
            heading,
            dateText,
            timeText,
            guestText
        );

        top.append(details, cancelButton);

        card.append(top, contact);

        list.appendChild(card);
    });
}

// ==========================================
// SELECT EXPERIENCE
// ==========================================

function selectExperience(type) {
    const experience = getElement("experience");
    const guests = getElement("guests");
    const booking = getElement("booking");

    if (!experience || !guests) return;

    if (!EXPERIENCE_DATA[type]) return;

    experience.value = type;

    guests.value = type === "pottery" ? 2 : 1;

    // Highlight selected card
    document.querySelectorAll(".experience-card")
        .forEach(card => {
            card.classList.toggle(
                "selected",
                card.dataset.experience === type
            );
        });

    updateTotal();

    if (booking) {
        booking.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }
}

// ==========================================
// FAQ
// ==========================================

function updateFaqButtonText() {
    const toggleButton = getElement("toggleAllFaq");

    if (!toggleButton) return;

    const answers = [
        ...document.querySelectorAll(".faq-answer")
    ];

    const allOpen =
        answers.length > 0 &&
        answers.every(answer => !answer.hidden);

    toggleButton.textContent =
        allOpen ? "CLOSE ALL" : "OPEN ALL";
}

function setAllFaq(open) {
    document.querySelectorAll(".faq-item")
        .forEach(item => {
            const answer = item.querySelector(".faq-answer");
            const button = item.querySelector(".faq-question");
            const icon = button?.querySelector("span");

            if (answer) answer.hidden = !open;

            if (button) {
                button.setAttribute(
                    "aria-expanded",
                    String(open)
                );
            }

            if (icon) {
                icon.textContent = open ? "−" : "+";
            }

            item.classList.toggle("open", open);
        });

    updateFaqButtonText();
}

// ==========================================
// INITIALIZE PAGE
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    updateOpeningHours();

    renderBookings();

    updateTotal();

    // Prevent selecting a past date
    const dateInput = getElement("bookingDate");

    if (dateInput) {
        dateInput.min = getTodayDate();
    }

    // Experience cards
    document.querySelectorAll(".experience-card")
        .forEach(card => {
            card.addEventListener("click", () => {
                selectExperience(card.dataset.experience);
            });
        });

    // Experience and guest changes
    ["experience", "guests"].forEach(id => {
        const input = getElement(id);

        if (!input) return;

        input.addEventListener("change", () => {
            updateTotal();

            document.querySelectorAll(".experience-card")
                .forEach(card => {
                    card.classList.toggle(
                        "selected",
                        card.dataset.experience ===
                        getElement("experience").value
                    );
                });
        });
    });

    // Notes counter
    const notesInput = getElement("notes");

    if (notesInput) {
        notesInput.addEventListener("input", () => {
            const counter = getElement("notesCount");

            if (counter) {
                counter.textContent =
                    `${notesInput.value.length} / 300`;
            }
        });
    }

    // Booking form
    const bookingForm = getElement("bookingForm");

    if (bookingForm) {
        bookingForm.addEventListener("submit", event => {
            event.preventDefault();

            const message = getElement("formMessage");

            if (message) {
                message.textContent = "";
                message.classList.remove("error");
            }

            if (!validateBooking()) {
                if (message) {
                    message.textContent =
                        "Please correct the highlighted fields.";

                    message.classList.add("error");
                }

                return;
            }

            const type = getElement("experience").value;
            const experience = EXPERIENCE_DATA[type];

            const booking = {
                id: `booking-${Date.now()}`,

                name: getElement("fullName").value.trim(),

                email: getElement("email").value.trim(),

                phone: getElement("phone").value.trim(),

                experience: type,

                experienceName: experience.name,

                guests: Number(getElement("guests").value),

                date: getElement("bookingDate").value,

                time: getElement("bookingTime").value,

                notes: getElement("notes").value.trim(),

                total: calculateTotal()
            };

            const saved = saveBookings([
                ...getBookings(),
                booking
            ]);

            if (!saved) return;

            if (message) {
                message.textContent =
                    "Your booking has been saved successfully.";

                message.classList.remove("error");
            }

            // Reset form
            bookingForm.reset();

            // Reset date minimum
            if (dateInput) {
                dateInput.min = getTodayDate();
            }

            // Reset counters
            const notesCount = getElement("notesCount");

            if (notesCount) {
                notesCount.textContent = "0 / 300";
            }

            updateTotal();

            // Remove selected experience
            document.querySelectorAll(".experience-card")
                .forEach(card => {
                    card.classList.remove("selected");
                });

            // Clear errors
            document.querySelectorAll(".field-error")
                .forEach(element => {
                    element.textContent = "";
                });

            document.querySelectorAll(".invalid")
                .forEach(element => {
                    element.classList.remove("invalid");
                });
        });
    }

    // Cancel booking
    const bookingsList = getElement("bookingsList");

    if (bookingsList) {
        bookingsList.addEventListener("click", event => {
            const button = event.target.closest(
                "[data-cancel-booking]"
            );

            if (!button) return;

            if (!confirm("Cancel this saved booking?")) {
                return;
            }

            const updatedBookings = getBookings().filter(
                booking =>
                    booking.id !== button.dataset.cancelBooking
            );

            saveBookings(updatedBookings);
        });
    }

    // Individual FAQ
    document.querySelectorAll(".faq-question")
        .forEach(button => {
            button.addEventListener("click", () => {
                const item = button.closest(".faq-item");

                if (!item) return;

                const answer = item.querySelector(".faq-answer");

                if (!answer) return;

                const willOpen = answer.hidden;

                setAllFaqItem(item, willOpen);

                updateFaqButtonText();
            });
        });

    // Open all / close all FAQ
    const toggleAllButton = getElement("toggleAllFaq");

    if (toggleAllButton) {
        toggleAllButton.addEventListener("click", () => {
            const answers = [
                ...document.querySelectorAll(".faq-answer")
            ];

            const shouldOpen = answers.some(
                answer => answer.hidden
            );

            setAllFaq(shouldOpen);
        });
    }

});

// Update one FAQ item
function setAllFaqItem(item, open) {
    const answer = item.querySelector(".faq-answer");
    const button = item.querySelector(".faq-question");
    const icon = button?.querySelector("span");

    if (answer) {
        answer.hidden = !open;
    }

    if (button) {
        button.setAttribute(
            "aria-expanded",
            String(open)
        );
    }

    if (icon) {
        icon.textContent = open ? "−" : "+";
    }

    item.classList.toggle("open", open);
}
