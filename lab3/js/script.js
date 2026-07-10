// event handlers for form elements
document.querySelector("#zip").addEventListener("change", displayCity);
document.addEventListener("DOMContentLoaded", loadStates);
document.querySelector("#username").addEventListener("change", checkUsername);
document.querySelector("#signupForm").addEventListener("submit", validateForm);
document.querySelector("#state").addEventListener("change", loadCounties);

// const stateListURL = "https://csumb.space/api/stateListAPI.php";
// https://csumb.space/api/countyListAPI.php?state=ca    for the counties

async function displayCity() {
  // alert(document.querySelector("#zip").value);
  try {
    let zipCode = document.querySelector("#zip").value;
    let url = `https://csumb.space/api/cityInfoAPI.php?zip=${zipCode}`;
    let response = await fetch(url);
    let data = await response.json();

    //the API returns false when the zip code is not found, so we can check for that case before trying to access the city property
    if (data === false) {
      document.querySelector("#city").value = "Zip code not found";
      document.querySelector("#latitude").value = "";
      document.querySelector("#longitude").value = "";
      return;
    }

    document.querySelector("#city").value = data.city;
    document.querySelector("#latitude").value = data.latitude;
    document.querySelector("#longitude").value = data.longitude;
    document.querySelector("#state").value = data.state;
    loadCounties(data.county);
  } catch (error) {
    document.querySelector("#city").value = "Unable to retrieve city";
    document.querySelector("#latitude").value = "";
    document.querySelector("#longitude").value = "";
    document.querySelector("#county").value = "";
    document.querySelector("#state").value = "";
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

const isCountySelect = (county) => {
  return county !== undefined && county !== null && county !== "" && county.type !== "change";
};

// Load counties into the county dropdown menu
async function loadCounties(selectedCounty) {
  let countyMenu = document.querySelector("#county");

  countyMenu.textContent = "";

  let defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select One";
  countyMenu.appendChild(defaultOption);

  if(!isCountySelect(selectedCounty)) {
    // Not a valid county selection, so we exit the function
    return;
  }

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

  let username = document.querySelector("#username").value;
  let usernameError = document.querySelector("#usernameError");

  usernameError.textContent = "";

  if (username.length === 0) {
    usernameError.textContent = "Username required";
    usernameError.style.color = "red";
    isValid = false;
  } else {
    let usernameAvailable = await checkUsername();

    if (usernameAvailable === false) {
      isValid = false;
    }
  }

  if (isValid) {
    document.querySelector("#signupForm").submit();
  }

  // simple check for password length
  let password = document.querySelector("#password").value;
  let passwordAgain = document.querySelector("#passwordAgain").value;

  if (password.length < 6) {
    let passwordError = document.querySelector("#passwordError");
    passwordError.textContent = "Password must be at least 6 characters";
    passwordError.style.color = "red";
    isValid = false;
    return false;
  }

  // check if passwords match
  if (password == passwordAgain) {
    document.querySelector("#signupForm").submit();
  } else {
    let passwordError = document.querySelector("#passwordError");
    passwordError.textContent = "Passwords do not match";
    passwordError.style.color = "red";
    isValid = false;
    return false;
  }
}

async function fetchData(url) {
  try {
    const response = await fetch(url);
    const data = await response.json();
    console.log(data);
  } catch (error) {
    if (error instanceof TypeError) {
      console.error("Network error:", error);
    } else {
      console.error("Error fetching data:", error);
    }
  }
}
