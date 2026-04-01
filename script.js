function login(e) {
  e.preventDefault();

  let username = document.getElementById("username").value.trim();
  let password = document.getElementById("password").value.trim();
  let role = document.getElementById("role").value;
  let error = document.getElementById("error");

  if (!username || !password) {
    error.innerHTML = "⚠ Please fill all fields!";
    return;
  }

  // Dummy validation (you can improve later)
  if (username.length < 3) {
    error.innerHTML = "⚠ Username must be at least 3 characters";
    return;
  }

  // Save role
  localStorage.setItem("role", role);

  // Redirect
  window.location.href = "dashboard.html";
}
function payFine() {
  let fine = parseInt(document.getElementById("fine").innerText);
  let paid = document.getElementById("paid").checked;
  let msg = document.getElementById("msg");

  // If fine exists but not paid
  if (fine > 0 && !paid) {
    msg.innerHTML = `<div class="alert alert-danger">Please pay the fine before confirming!</div>`;
    return;
  }

  // Success
  msg.innerHTML = `<div class="alert alert-success">Transaction completed successfully ✅</div>`;

  // Optional: redirect after 2 sec
  setTimeout(() => {
    window.location.href = "dashboard.html";
  }, 2000);
}
// SEARCH BOOK
function searchBook() {
  let name = document.getElementById("bookName").value.trim().toLowerCase();
  let msg = document.getElementById("msg");
  let table = document.getElementById("resultTable");

  table.innerHTML = "";
  msg.innerHTML = "";

  // Validation (as per requirement)
  if (!name) {
    msg.innerHTML = `<div class="alert alert-danger">Please enter at least one search field!</div>`;
    return;
  }

  let books = JSON.parse(localStorage.getItem("books")) || [];

  // Filter books
  let filtered = books.filter((b) => b.title.toLowerCase().includes(name));

  if (filtered.length === 0) {
    msg.innerHTML = `<div class="alert alert-warning">No books found!</div>`;
    return;
  }

  // Display results
  filtered.forEach((book, index) => {
    table.innerHTML += `
      <tr>
        <td>
          <input type="radio" name="selectedBook" value="${index}">
        </td>
        <td>${book.title}</td>
        <td>${book.author}</td>
        <td>${book.type}</td>
      </tr>
    `;
  });

  // Save selected book
  document
    .querySelectorAll('input[name="selectedBook"]')
    .forEach((radio, i) => {
      radio.addEventListener("change", () => {
        localStorage.setItem("selectedBook", JSON.stringify(filtered[i]));
      });
    });
}

// ISSUE BOOK
// AUTO SET TODAY & RETURN DATE
window.onload = function () {
  let today = new Date().toISOString().split("T")[0];
  document.getElementById("issueDate").setAttribute("min", today);
  document.getElementById("issueDate").value = today;

  // Auto return date = +15 days
  let returnDate = new Date();
  returnDate.setDate(returnDate.getDate() + 15);

  document.getElementById("returnDate").value = returnDate
    .toISOString()
    .split("T")[0];
};

// ISSUE BOOK FUNCTION
function issueBook(e) {
  e.preventDefault();

  let book = document.getElementById("book").value.trim();
  let author = document.getElementById("author").value;
  let issueDate = new Date(document.getElementById("issueDate").value);
  let returnDate = new Date(document.getElementById("returnDate").value);

  let today = new Date();
  today.setHours(0, 0, 0, 0);

  let maxReturn = new Date(issueDate);
  maxReturn.setDate(maxReturn.getDate() + 15);

  let error = document.getElementById("error");

  // Validation
  if (!book || !issueDate || !returnDate) {
    error.innerHTML = `<div class="alert alert-danger">All required fields must be filled!</div>`;
    return;
  }

  if (issueDate < today) {
    error.innerHTML = `<div class="alert alert-danger">Issue date cannot be before today!</div>`;
    return;
  }

  if (returnDate > maxReturn) {
    error.innerHTML = `<div class="alert alert-danger">Return date cannot be more than 15 days!</div>`;
    return;
  }

  // Success
  error.innerHTML = `<div class="alert alert-success">Book issued successfully ✅</div>`;

  // Optional: Save data
  let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

  transactions.push({
    book,
    author,
    issueDate,
    returnDate,
  });

  localStorage.setItem("transactions", JSON.stringify(transactions));

  // Reset
  document.querySelector("form").reset();
}

// ADD BOOK
function addBook(e) {
  e.preventDefault();

  let title = document.getElementById("title").value.trim();
  let author = document.getElementById("author").value.trim();
  let type = document.querySelector('input[name="type"]:checked').value;

  let msg = document.getElementById("msg");

  if (!title || !author) {
    msg.innerHTML = `<div class="alert alert-danger">All fields are required!</div>`;
    return;
  }

  // Save to localStorage (simple database)
  let books = JSON.parse(localStorage.getItem("books")) || [];

  books.push({
    title,
    author,
    type,
  });

  localStorage.setItem("books", JSON.stringify(books));

  msg.innerHTML = `<div class="alert alert-success">Book added successfully ✅</div>`;

  // Reset form
  document.querySelector("form").reset();
}

function returnBook(e) {
  e.preventDefault();

  let book = document.getElementById("book").value.trim();
  let serial = document.getElementById("serial").value.trim();
  let returnDate = document.getElementById("returnDate").value;

  let msg = document.getElementById("msg");

  // Validation
  if (!book || !serial) {
    msg.innerHTML = `<div class="alert alert-danger">All required fields must be filled!</div>`;
    return;
  }

  // Simulate issue date (for demo)
  let issueDate = new Date();
  issueDate.setDate(issueDate.getDate() - 10);

  document.getElementById("issueDate").value = issueDate
    .toISOString()
    .split("T")[0];

  // Calculate fine
  let selectedReturn = new Date(returnDate || new Date());
  let allowedReturn = new Date(issueDate);
  allowedReturn.setDate(allowedReturn.getDate() + 15);

  let fine = 0;

  if (selectedReturn > allowedReturn) {
    let lateDays = Math.ceil(
      (selectedReturn - allowedReturn) / (1000 * 60 * 60 * 24),
    );
    fine = lateDays * 5; // ₹5 per day
  }

  // Save fine for next page
  localStorage.setItem("fine", fine);

  msg.innerHTML = `<div class="alert alert-success">Proceeding to fine payment...</div>`;

  // Redirect to fine page
  setTimeout(() => {
    window.location.href = "fine.html";
  }, 1500);
}
