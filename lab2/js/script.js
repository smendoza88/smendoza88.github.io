//Global variables
let randomNumber;
let attempts = 0;
let feedback = document.getElementById('feedback');
let wins = 0;
let losses = 0;
const numberOfMaxAttempts = 7;
let remainingGuessesTxt = document.getElementById('remainingGuessesTxt');
let totalWinsTxt = document.getElementById('totalWinsTxt');
let totalLossesTxt = document.getElementById('totalLossesTxt');

// // practicing using arrow functions.

// const checkGuess = () => {
//     let guess = document.querySelector('#playerGuess').value;
//     console.log(`Player guess: ${guess}`);
//     if(guess < 1 || guess > 99){
//         alert('Guess is out of range!');
//     }
// }
// const incrementAttempts = () => {

//     attempts++;
// }
let reminingGuesses = () => {
    return numberOfMaxAttempts - attempts;
}
let recordWin = () => {
    wins++;
    totalWinsTxt.textContent = wins.toString();
}
let recordLosses = () => {
    losses++;
    totalLossesTxt.textContent = losses.toString();
}

initializeGame();

function initializeGame() {
    randomNumber = Math.floor(Math.random() * 99) + 1;
    console.log("randomNumber: " + randomNumber);
    attempts = 0;

    //hiding the Reset button
    document.querySelector("#resetBtn").style.display = "none";
    // showing the guess button.
    document.getElementById("guessBtn").style.display = "inline";

    //adding focus to textbox and clearing contents
    let playerGuess = document.querySelector("#playerGuess");
    playerGuess.focus();
    playerGuess.value = '';

    // clear feedback.
    feedback.textContent = '';

    // clear previous guesses.
    document.getElementById('guesses').textContent = '';
    remainingGuessesTxt.textContent = reminingGuesses();
}

//Event Listeners
document.querySelector("#guessBtn").addEventListener("click", checkGuess);
document.querySelector("#resetBtn").addEventListener("click", initializeGame);

function checkGuess() {
    let guess = document.querySelector('#playerGuess').value;
    feedback.textContent = '';

    console.log(`Player guess: ${guess}`);
    if (guess < 1 || guess > 99) {
        feedback.textContent = 'Enter a number between 1 and 99';
        feedback.style.color = 'red';
        return;
    }

    attempts++;
    remainingGuessesTxt.textContent = reminingGuesses();
    console.log(`Attempts: ${attempts}.`);

    feedback.style.color = 'orange';

    if (guess == randomNumber) {
        feedback.textContent = 'You guessed it! You won!';
        feedback.style.color = 'darkgreen';
        recordWin();
        gameOver();
    } else {
        document.getElementById('guesses').textContent += guess + ' ';
        if (attempts === numberOfMaxAttempts) {
            feedback.textContent = 'Sorry you lost!';
            feedback.style.color = 'red';
            recordLosses();
            gameOver();
        } else if (guess > randomNumber) {
            feedback.textContent = 'Guess was high.';
        } else {
            feedback.textContent = 'Guess was low.';
        }
    }

    function gameOver() {
        let guessBtn = document.getElementById('guessBtn');
        let resetBtn = document.getElementById('resetBtn');
        guessBtn.style.display = 'none';
        resetBtn.style.display = 'inline';
    }
}

