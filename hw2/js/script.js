document.querySelector("button").addEventListener("click", gradeQuiz);
displayQ4Choices(); // Display the choices for question 4 on page load
RandomizeQ5Choices(); // Display the choices for question 5 on page load


let score = 0;
let attempts = localStorage.getItem("total_attempts");

if (attempts === null) {
  attempts = 0;
} else {
  attempts = Number(attempts);
}

function isFormValid() {
  let isValid = true;
  let q1Response = document.querySelector("#q1").value;
  let validationFdbk = document.querySelector("#validationFdbk");
  let score = 0;

  if (q1Response === "") {
    isValid = false;
    validationFdbk.textContent = "Question 1 was not answered";
    validationFdbk.className = "bg-danger text-white fs-2 mb-2 p-2 d-flex";
  }

  return isValid;
}

function gradeQuiz() {
  console.log("Grading quiz...");
  document.querySelector("#validationFdbk").textContent = "";
  document.querySelector("#validationFdbk").className = "bg-danger text-white fs-2 d-none";

  if (!isFormValid()) {
    return;
  }

  score = 0;
  let q1Response = document.querySelector("#q1").value.toLowerCase();
  let q2Response = document.querySelector("#q2").value;

  if (q1Response === "sacramento") {
    rightAnswer(1);
  } else {
    wrongAnswer(1);
  }

  if (q2Response === "mo") {
    rightAnswer(2);
  } else {
    wrongAnswer(2);
  }

  if (
    document.querySelector("#Jefferson").checked &&
    document.querySelector("#Roosevelt").checked &&
    !document.querySelector("#Jackson").checked &&
    !document.querySelector("#Franklin").checked
  ) {
    rightAnswer(3);
  } else {
    wrongAnswer(3);
  }

  let selectedQ4 = document.querySelector("input[name=q4]:checked");

  if (selectedQ4 !== null && selectedQ4.value === "Rhode Island") {
    rightAnswer(4);
  } else {
    wrongAnswer(4);
  }

  GradeQuestion5(); // grade question 5
  GradeQuestion6(); // grade question 6
  GradeQuestion7(); // grade question 7
  GradeQuestion8(); // grade question 8
  GradeQuestion9(); // grade question 9
  GradeQuestion10(); // grade question 10

  document.querySelector("#totalScore").textContent = `Total Score: ${score}`;
  attempts++;
  document.querySelector("#totalAttempts").textContent =
    `Total Attempts: ${attempts}`;
  localStorage.setItem("total_attempts", attempts);

  // set totals score h2 color based on score red < 80 > green.
  totalScoreColor();
}

let totalScoreColor = () => {
  let totalScoreElement = document.querySelector("#totalScore");
  let score = parseInt(
    totalScoreElement.textContent.replace("Total Score: ", ""),
  );

  totalScoreElement.className = ""; // remove preivous classes set.

  if (score < 80) {
    totalScoreElement.className = "text-danger fs-2";
  } else {
    totalScoreElement.className = "text-success fs-2";
    document.querySelector("#validationFdbk").textContent = "Congratulations! You've scored 80 or above!";
    document.querySelector("#validationFdbk").className = "bg-success text-white fs-2 mb-2 p-2 d-flex";
  }
};

let GradeQuestion5 = () => {
  if (
    document.querySelector("#PlacerCounty").checked &&
    !document.querySelector("#SacramentoCounty").checked &&
    !document.querySelector("#ElDoradoCounty").checked &&
    !document.querySelector("#NevadaCounty").checked
  ) {
    rightAnswer(5);
  } else {
    wrongAnswer(5);
  }
};

let GradeQuestion6 = () => {
  let q6Response = document.querySelector("#q6").value;
  if (q6Response === "sr") {
    rightAnswer(6);
  } else {
    wrongAnswer(6);
  }
};

let GradeQuestion7 = () => {
  let q7Response = document.querySelector("#q7").value;
  if (q7Response === "1848") {
    rightAnswer(7);
  } else {
    wrongAnswer(7);
  }
};

let GradeQuestion8 = () => {
  let q8Response = document.querySelector("#q8").value;
  if (q8Response.toLowerCase() === "columbia") {
    rightAnswer(8);
  } else {
    wrongAnswer(8);
  }
};

let GradeQuestion9 = () => {
  let q9Response = document.querySelector("#q9").value;
  if (q9Response === "8") {
    rightAnswer(9);
  } else {
    wrongAnswer(9);
  }
};

let GradeQuestion10 = () => {
  let q10Response = document.querySelector("#q10").value;
  if (q10Response === "tn") {
    rightAnswer(10);
  } else {
    wrongAnswer(10);
  }
};

function RandomizeQ5Choices() {
  let q5ChoicesArray = [
    "Sacramento County",
    "Placer County",
    "El Dorado County",
    "Nevada County",
  ];
  shuffleArray(q5ChoicesArray);

  let choicesContainer = document.querySelector("#q5Choices");
  choicesContainer.textContent = "";

  for (let choice of q5ChoicesArray) {
    let div = document.createElement("div");
    div.classList.add("form-check");
    let input = document.createElement("input");
    let cleanedChoice = choice.replace(/\s/g, "");
    input.type = "radio";
    input.name = "q5";
    input.id = cleanedChoice; //Remove the spaces from the choice to create a valid id
    input.value = choice;
    input.classList.add("form-check-input");

    let label = document.createElement("label");
    label.htmlFor = cleanedChoice;
    label.textContent = choice;
    label.classList.add("form-check-label");
    label.classList.add("px-1");

    div.appendChild(input);
    div.appendChild(label);
    choicesContainer.appendChild(div);
  }
};

function setMarkImage(index, imageName, altText) {
  let markContainer = document.querySelector(`#markImg${index}`);
  markContainer.textContent = "";

  let img = document.createElement("img");
  img.src = `img/${imageName}`;
  img.className = "pb-1";
  img.alt = altText;
  markContainer.appendChild(img);
}

function rightAnswer(index) {
  let feedback = document.querySelector(`#q${index}Feedback`);
  feedback.textContent = "Correct!";
  feedback.className = "bg-success text-white mt-3 px-2 text-center";
  setMarkImage(index, "checkmark.png", "Checkmark");
  score += 10;
}

function wrongAnswer(index) {
  let feedback = document.querySelector(`#q${index}Feedback`);
  feedback.textContent = "Incorrect!";
  feedback.className = "bg-warning text-white mt-3 px-2 text-center";
  setMarkImage(index, "xmark.png", "X mark");
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    let temp = array[i];
    array[i] = array[j];
    array[j] = temp;
  }
}

function displayQ4Choices() {
  let q4ChoicesArray = ["Maine", "Rhode Island", "Maryland", "Delaware"];
  shuffleArray(q4ChoicesArray);

  let choicesContainer = document.querySelector("#q4Choices");
  choicesContainer.textContent = "";

  for (let choice of q4ChoicesArray) {
    let input = document.createElement("input");
    input.type = "radio";
    input.name = "q4";
    input.id = choice;
    input.value = choice;
    input.classList.add("form-check-input");

    let label = document.createElement("label");
    label.htmlFor = choice;
    label.textContent = choice;
    label.classList.add("form-check-label");
    label.classList.add("px-2");

    choicesContainer.appendChild(input);
    choicesContainer.appendChild(label);
    choicesContainer.appendChild(document.createTextNode(" "));
  }
}
