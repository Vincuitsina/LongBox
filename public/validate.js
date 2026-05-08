// Validation Script
// Sends information to server to handle data storage and retrieval
// Confirms submitted information is valid



// Logout/Login Navigation
// Event Listener to listen for page load and update navigation based on login status
document.addEventListener("DOMContentLoaded", function () {
  const authButton = document.getElementById("authButton");

  if (!authButton) return;

  const currentUser = localStorage.getItem("currentUser");

  if (currentUser) {
    // User is logged in, show Logout
    // This will change Login text to logout
    authButton.textContent = "Logout";
    authButton.href = "#";

    // Event listener to handle button click for logout
    authButton.addEventListener("click", function (event) {
      event.preventDefault();

      // Clear current user from local storage and redirect to login page
      localStorage.removeItem("currentUser");
      alert("Logged out successfully.");
      window.location.href = "Login.html";
    });

  } else {
    // User isn't logged in, show Login
    authButton.textContent = "Login";
    authButton.href = "Login.html";
  }
});

// Logout
function logout() {
  localStorage.removeItem("currentUser");
  alert("Logged out successfully.");
  window.location.href = "Login.html";
}

// Registration Page
const registrationForm = document.getElementById("registrationForm");

// If the user is on a form AND is on the registration page
if (registrationForm && window.location.pathname.includes("registration.html")) {
  // Add event so validate.js handles information instead of html forms
  registrationForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();  //.trim() to remove whitespaces
    const dob = document.getElementById("dob").value;
    const email = document.getElementById("email").value.trim();
    const phoneNumber = document.getElementById("phoneNumber").value.trim();
    const gender = document.getElementById("gender").value;
    const formError = document.getElementById("formError");

    // Error
    if (!name || !dob || !email || !phoneNumber || !gender) {
      formError.textContent = "Please fill in all fields.";
      return;
    }

    // Send data to server for registration
    fetch("/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      // Send data converted to string to server
      body: JSON.stringify({
        name,
        dob,
        email,
        phoneNumber,
        gender
      })
    })
      // Convert response to JSON
      .then(response => response.json())
      .then(data => {
        if (!data.success) {
          formError.textContent = data.message;
          return;
        }
	// Alert
        alert("Account created successfully.");
        window.location.href = "Login.html";
      })
      .catch(error => {
        formError.textContent = "Could not connect to server.";
        console.error(error);
      });
  });
}

// Login Page
if (registrationForm && window.location.pathname.includes("Login.html")) {
  // Event listener to handle form submissions
  registrationForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // Get email and phone number from form
    const email = document.getElementById("email").value.trim(); //.trim to remove whitespaces
    const phoneNumber = document.getElementById("phoneNumber").value.trim();

    // send data to server for login
    fetch("/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        phoneNumber
      })
    })
      .then(response => response.json())
      .then(data => {
        if (!data.success) {
          alert(data.message);
          return;
        }

        // This only remembers who is currently logged in.
        // The actual user data is saved by server.js.
        // So if the page is refreshed, the user will still be logged in.
        localStorage.setItem("currentUser", data.email);

        window.location.href = "MyCollection.html";
      })
      .catch(error => {
        alert("Could not connect to server.");
        console.error(error);
      });
  });
}

// My Collection Page
const cardForm = document.getElementById("cardForm");

if (cardForm) {
  // Fetch user and their collection data from localstorage and server
  const currentUser = localStorage.getItem("currentUser");
  const cardInput = document.getElementById("cardInput");
  const cardError = document.getElementById("cardError");
  const tableBody = document.querySelector("#collectionTable tbody");

  // Prevent access to collection page if not logged in
  if (!currentUser) {
    alert("Please login first.");
    window.location.href = "Login.html";
  }

  // Function to fill html table with user's collection data from server
  function displayCollection() {
    fetch(`/collection/${currentUser}`)
      .then(response => response.json())
      .then(cards => {
        tableBody.innerHTML = "";

        cards.forEach(card => {
          const row = document.createElement("tr");

          row.innerHTML = `
            <td>${card.cardName}</td>
            <td>${card.set}</td>
            <td>${card.amount}</td>
            <td>
              <!-- two classes for styling and scripting -->
              <button class="login-button delete-button">Delete</button>
            </td>
          `;

          // Delete card event listener function
          const deleteButton = row.querySelector(".delete-button");
          deleteButton.addEventListener("click", function () {
            deleteCard(card.cardName, card.set);
          });

          tableBody.appendChild(row);
        });
      })
      .catch(error => {
        cardError.textContent = "Could not load collection.";
        console.error(error);
      });
  }

  // Event listener to handle form submission for adding new card to collection
  cardForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const input = cardInput.value.trim();

    // Required format:
    // "CardName" "SET" "Amount"
    const cardPattern = /^"(.+)"\s+(.{3})\s+([0-9]+)$/;
    const match = input.match(cardPattern);

    // Validation for correct format
    if (!match) {
      cardError.textContent = 'Use format: "CardName" "SET" "Amount"';
      return;
    }

    // Validate amount (> 0)
    if (Number(match[3]) <= 0) {
      cardError.textContent = "Amount must be a positive number.";
      return;
    }

    // Add Card information to new card object to send to server
    const newCard = {
      email: currentUser,
      cardName: match[1],
      set: match[2].toUpperCase(),
      amount: Number(match[3])
    };

    // Send new card data to server to add to collection
    fetch("/collection", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newCard)
    })
      .then(response => response.json())
      .then(data => {
        if (!data.success) {
          cardError.textContent = data.message;
          return;
        }

        cardInput.value = "";
        cardError.textContent = "";
        displayCollection();
      })
      .catch(error => {
        cardError.textContent = "Could not save card.";
        console.error(error);
      });
  });

  displayCollection();
}

// Function to send delete card request to server and update collection display
function deleteCard(cardName, set) {
  const currentUser = localStorage.getItem("currentUser");
  const cardError = document.getElementById("cardError");

  fetch("/delete-card", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: currentUser,
      cardName,
      set
    })
  })
    .then(response => response.json())
    .then(data => {
      if (!data.success) {
        cardError.textContent = data.message;
        return;
      }

      cardError.textContent = "";

      // reload page data
      location.reload();
    })
    .catch(error => {
      cardError.textContent = "Could not delete card.";
      console.error(error);
    });
}
