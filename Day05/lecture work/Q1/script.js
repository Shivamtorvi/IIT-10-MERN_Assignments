const form = document.getElementById("registrationForm");
const tableBody = document.getElementById("studentTableBody");
const students = [];

form.addEventListener("submit", function (event) {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.classList.add("was-validated");
    return;
  }

  const gender = document.querySelector('input[name="gender"]:checked');
  const hobbies = Array.from(document.querySelectorAll(".hobby:checked"))
                       .map(h => h.value);

  const student = {
    fullName: document.getElementById("fullName").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    dob: document.getElementById("dob").value,
    gender: gender ? gender.value : "Not selected",
    course: document.getElementById("course").value,
    hobbies: hobbies.length ? hobbies.join(", ") : "None",
    address: document.getElementById("address").value.trim()
  };

  students.push(student);
  renderTable();
  console.table(students);

  form.reset();
  form.classList.remove("was-validated");
});

function renderTable() {
  tableBody.innerHTML = "";

  students.forEach(function (s, index) {
    const row = document.createElement("tr");
    const values = [
      index + 1,
      s.fullName,
      s.email,
      s.phone,
      s.dob,
      s.gender,
      s.course,
      s.hobbies,
      s.address
    ];

    values.forEach(function (value) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    tableBody.appendChild(row);
  });
}

document.getElementById("resetBtn").addEventListener("click", function () {
  form.classList.remove("was-validated");
});