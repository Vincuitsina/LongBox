const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const usersFile = path.join(__dirname, "data", "users.json");
const collectionsFile = path.join(__dirname, "data", "collections.json");

app.use(express.json());
app.use(express.static("public"));

function readJSON(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Register new user
app.post("/register", function (req, res) {
  const { name, dob, email, phoneNumber, gender } = req.body;

  const users = readJSON(usersFile);

  const userExists = users.some(user => user.email === email);

  if (userExists) {
    return res.json({ success: false, message: "User already exists." });
  }

  users.push({ 
    name,
    dob,
    email,
    phoneNumber,
    gender
 });
  writeJSON(usersFile, users);

  res.json({ success: true, message: "Account created successfully." });
});

// Login user
app.post("/login", function (req, res) {
  const { email, phoneNumber } = req.body;

  const users = readJSON(usersFile);

  const validUser = users.find(
    user => user.email === email && user.phoneNumber === phoneNumber
  );

  if (!validUser) {
    return res.json({ success: false, message: "Invalid login." });
  }

  res.json({ success: true, email });
});

// Get collection
app.get("/collection/:email", function (req, res) {
  const email = req.params.email;
  const collections = readJSON(collectionsFile);

  res.json(collections[email] || []);
});

// Add card to collection
app.post("/collection", function (req, res) {
  const { email, cardName, set, amount } = req.body;

  const collections = readJSON(collectionsFile);

  if (!collections[email]) {
    collections[email] = [];
  }

  // Search collection for existing card
  const existingCard = collections[email].find(
    card =>
      card.cardName.toLowerCase() === cardName.toLowerCase() &&
      card.set.toUpperCase() === set.toUpperCase()
  );

  // Increment amount if card already exists, otherwise add new card to collection
  if (existingCard) {
    existingCard.amount += Number(amount);
  } else {
    collections[email].push({
      cardName,
      set: set.toUpperCase(),
      amount: Number(amount)
    });
  }

  writeJSON(collectionsFile, collections);

  res.json({ success: true, message: "Card saved." });
});

app.post("/delete-card", function (req, res) {
  const { email, cardName, set } = req.body;

  const collections = readJSON(collectionsFile);

  if (!collections[email]) {
    return res.json({ success: false, message: "Collection not found." });
  }

  collections[email] = collections[email].filter(
    card =>
      !(
        card.cardName.toLowerCase() === cardName.toLowerCase() &&
        card.set.toUpperCase() === set.toUpperCase()
      )
  );

  writeJSON(collectionsFile, collections);

  res.json({ success: true, message: "Card deleted." });
});

app.listen(PORT, function () {
  console.log(`Server is running on http://localhost:${PORT}/HomePage.html`);
});