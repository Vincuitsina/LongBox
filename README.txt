========================================================================
                            Final Project
                Magic: The Gathering Collection Manager
========================================================================

=========================================================================
What Does this Website Do?
=========================================================================
Allows Users to create an account, Log In, and manage their MTG card Collection.
New Users can create an account, then log in, and begin adding cards.
Once a User is logged in they can log out using the same button.
Users cannot access MyCollection page without logging in.
Users can add/remove cards from their collection and view all cards in MyCollection page.
Users and User Collections are stored locally in JSON files.

=========================================================================
How Does it Work?
=========================================================================
All Frontend to Backend Logic is handled by JavaScript and Node.js.
Navigation buttons are simple html links.
Login/Logout are handled by javascript to make it variable and store the current user.
All validation and fetches are run from validate.js.
All Backend logic is handled by Node.js and Express in server.js.
- Storing Information in users.json and collections.json
- Stores logged in user to local memory for session management.

========================================================================
How to Run
========================================================================
Uses Node.js and Express
Node.js handles backend logic to connect html pages and javascript files to json files.
Npm install installs required dependencies such as Express, and

While in the main project folder, run `npm install` to install dependencies, 
then `npm start` to start the server. The app will be available at http://localhost:3000/HomePage.html.

1. If NPM start doesn't work check that you're in the right directory.
2. Check that you have Node.js and NPM installed and that it's up to date.
- check node version with `node -v` and npm version with `npm -v`
- if not installed, download from https://nodejs.org/en/download/






