// event handlers for form elements
document.querySelector("#zip").addEventListener("change", displayCity);
document.addEventListener("DOMContentLoaded", loadStates);
document.querySelector("#username").addEventListener("change", checkUsername);
document.querySelector("#signupForm").addEventListener("submit", validateForm);
document.querySelector("#state").addEventListener("change", loadCounties);
document
  .getElementById("password")
  .addEventListener("input", clearPasswordError);

// const stateListURL = "https://csumb.space/api/stateListAPI.php";
// https://csumb.space/api/countyListAPI.php?state=ca    for the counties
const passwordError = document.querySelector("#passwordError");
const passwordField = document.getElementById("password");

function clearPasswordError() {
  if (passwordField.value.length >= 6) {
    passwordError.style.color = "";
    passwordError.textContent = "";
  } else {
    passwordError.textContent = "Password must be at least 6 characters";
    passwordError.style.color = "red";
  }
}

async function displayCity() {
  // alert(document.querySelector("#zip").value);
  try {
    let zipCode = document.querySelector("#zip").value;
    let url = `https://csumb.space/api/cityInfoAPI.php?zip=${zipCode}`;
    let response = await fetch(url);
    let data = await response.json();
    let zipFeedback = document.querySelector("#zipFeedback");

    //the API returns false when the zip code is not found, so we can check for that case before trying to access the city property
    if (data === false) {
      document.querySelector("#city").value = "";
      document.querySelector("#latitude").value = "";
      document.querySelector("#longitude").value = "";
      zipFeedback.classList.add("text-red-600");
      zipFeedback.textContent =
        "Invalid zip code. Unable to retrieve city information for the provided zip code";
      return;
    }

    zipFeedback.textContent = ""; // Clear any previous feedback
    zipFeedback.classList.remove("text-red-600");
    document.querySelector("#city").value = data.city;
    document.querySelector("#latitude").value = data.latitude;
    document.querySelector("#longitude").value = data.longitude;
    document.querySelector("#state").value = data.state;
    loadCounties(data.county);
  } catch (error) {
    document.querySelector("#city").value = "";
    document.querySelector("#latitude").value = "";
    document.querySelector("#longitude").value = "";
    document.querySelector("#county").value = "";
    document.querySelector("#state").value = "";
    zipFeedback.textContent = "Invalid zip code. Unable to retrieve city information for the provided zip code";
    zipFeedback.classList.add("text-red-600");
    console.error(error);
  }
}

// Loads the list of states into the state dropdown menu
async function loadStates() {
  let stateMenu = document.querySelector("#state");

  stateMenu.textContent = "";

  let defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select One";
  stateMenu.appendChild(defaultOption);

  try {
    let url = "https://csumb.space/api/allStatesAPI.php";
    let response = await fetch(url);
    let data = await response.json();

    for (let item of data) {
      let option = document.createElement("option");
      option.value = item.usps;
      option.textContent = item.state;
      stateMenu.appendChild(option);
    }
  } catch (error) {
    console.error(error);

    stateMenu.textContent = "";

    let errorOption = document.createElement("option");
    errorOption.value = "";
    errorOption.textContent = "Unable to load states";
    stateMenu.appendChild(errorOption);
  }
}

// helper to check if the county selection is valid or if it's the change event.
const isCountySelect = (county) => {
  return (
    county !== undefined &&
    county !== null &&
    county !== "" &&
    county.type !== "change"
  );
};

// Load counties into the county dropdown menu
async function loadCounties(selectedCounty) {
  let countyMenu = document.querySelector("#county");

  countyMenu.textContent = "";

  let defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select One";
  countyMenu.appendChild(defaultOption);

  try {
    let state = document.querySelector("#state").value;
    let url = `https://csumb.space/api/countyListAPI.php?state=${state}`;
    let response = await fetch(url);
    let data = await response.json();

    for (let item of data) {
      let option = document.createElement("option");
      option.value = item.county;
      option.textContent = item.county;
      countyMenu.appendChild(option);
    }

    if (isCountySelect(selectedCounty)) {
      countyMenu.value = selectedCounty;
    } else {
      // The selected county is not valid, so we reset the county menu to the default option.
      countyMenu.value = "";
    }
  } catch (error) {
    console.error(error);

    countyMenu.textContent = "";

    let errorOption = document.createElement("option");
    errorOption.value = "";
    errorOption.textContent = "Unable to load counties";
    countyMenu.appendChild(errorOption);
  }
}

// Check if the username is available.
async function checkUsername() {
  let username = document.querySelector("#username").value;
  let usernameError = document.querySelector("#usernameError");

  if (username.length === 0) {
    usernameError.textContent = "Username required";
    usernameError.style.color = "red";
    return false;
  }

  let url = `https://csumb.space/api/usernamesAPI.php?username=${username}`;
  let response = await fetch(url);
  let data = await response.json();

  if (data.available) {
    usernameError.textContent = "Username available!";
    usernameError.style.color = "green";
    return true;
  } else {
    usernameError.textContent = "Username taken";
    usernameError.style.color = "red";
    return false;
  }
}

// Form validation
async function validateForm(event) {
  event.preventDefault();

  let isValid = true;

  const form = document.querySelector("#signupForm");
  const username = document.querySelector("#username").value.trim();
  const usernameError = document.querySelector("#usernameError");
  const password = document.querySelector("#password").value;
  const passwordAgain = document.querySelector("#passwordAgain").value;

  // reset messages
  usernameError.textContent = "";
  passwordError.textContent = "";

  // username checks
  if (username.length === 0) {
    usernameError.textContent = "Username required";
    usernameError.style.color = "red";
    isValid = false;
  } else {
    const usernameAvailable = await checkUsername();
    if (!usernameAvailable) {
      isValid = false;
    }
  }

  // password length check
  if (password.length < 6) {
    passwordError.textContent = "Password must be at least 6 characters";
    passwordError.style.color = "red";
    isValid = false;
  }

  // password match check
  if (password !== passwordAgain) {
    passwordError.textContent = "Passwords do not match";
    passwordError.style.color = "red";
    isValid = false;
  }

  if (isValid) {
    form.submit();
  }

  return isValid;
}

// Password suggestion
// When the password input is in focus a suggested password is displayed in the password suggestion p tag.
document.getElementById("password").addEventListener("focus", showPasswordSuggestion);
const passwordSuggestion = document.getElementById("passwordSuggestion");

// This function creates a random password of a specified length using a set of characters including uppercase, lowercase, numbers, and special characters.
function generateSuggestedPassword() {
  const length = 6;
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?";
  let suggestedPassword = "";

  for (let i = 0; i < length; i++) {
    suggestedPassword += chars[Math.floor(Math.random() * chars.length)];
  }

  return suggestedPassword;
}

function showPasswordSuggestion() {
  if (!passwordSuggestion){
    return;
  } 

  passwordSuggestion.textContent = `Suggested password: ${generateSuggestedPassword()}`;
}
