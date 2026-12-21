
const registrationForm = document.getElementById("registrationForm");
const studentTableBody = document.getElementById("studentTableBody");
const resetBtn = document.getElementById("resetBtn");

let bookRecords = [];
let bookId = 1;

// Form Submit Event
registrationForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Get Input Values
    const name = document.getElementById("fullName").value.trim();
    const author = document.getElementById("author").value.trim();
    const type = document.getElementById("course").value;
    const price = document.getElementById("price").value.trim();
    const address = document.getElementById("address").value.trim();

    let isValid = true;

    // Name Validation
    if (name === "") {
        showError("fullName");
        isValid = false;
    } else {
        removeError("fullName");
    }

    // Author Validation
    if (author === "") {
        showError("author");
        isValid = false;
    } else {
        removeError("author");
    }

    // Type Validation
    if (type === "") {
        showError("course");
        isValid = false;
    } else {
        removeError("course");
    }

    // Address Validation
    if (address === "") {
        showError("address");
        isValid = false;
    } else {
        removeError("address");
    }

    // Price Validation
    if (price === "" || Number(price) <= 0 || !Number.isFinite(Number(price))) {
        showError("price");
        isValid = false;
    } else {
        removeError("price");
    }

    // Stop if Form is Invalid
    if (!isValid) {
        return;
    }

    // Create Book Object
    const book = {
        id: bookId,
        name: name,
        author: author,
        type: type,
        price: Number(price),
        address: address
    };

    // Add Book to Array
    bookRecords.push(book);

    // Display Records
    displayRecords();

    // Increment ID
    bookId++;

    // Reset Form
    registrationForm.reset();

    // Remove Validation Errors
    clearErrors();
});

// Show Validation Error
function showError(inputId) {
    const input = document.getElementById(inputId);
    input.parentElement.classList.add("invalid");
}

// Remove Validation Error
function removeError(inputId) {
    const input = document.getElementById(inputId);
    input.parentElement.classList.remove("invalid");
}

// Clear All Validation Errors
function clearErrors() {
    document.querySelectorAll(".form-group").forEach(function (group) {
        group.classList.remove("invalid");
    });
}

// Display Book Records
function displayRecords() {
    studentTableBody.innerHTML = "";

    if (bookRecords.length === 0) {
        studentTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    No registrations yet
                </td>
            </tr>
        `;
        return;
    }

    bookRecords.forEach(function (book) {
        const row = document.createElement("tr");

        const values = [
            book.id,
            book.name,
            book.author,
            book.type,
            book.price.toFixed(2),
            book.address
        ];

        values.forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        studentTableBody.appendChild(row);
    });
}

// Reset Button Event
resetBtn.addEventListener("click", function () {
    clearErrors();
});

// Remove Error While Typing
document.querySelectorAll("input, textarea, select").forEach(function (input) {

    input.addEventListener("input", function () {
        if (input.value.trim() !== "") {
            removeError(input.id);
        }
    });

    input.addEventListener("change", function () {
        if (input.value !== "") {
            removeError(input.id);
        }
    });

});
