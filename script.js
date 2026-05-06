const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
let originText = document.querySelector("#origin-text p").innerHTML;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

let timer     = null;
let startTime = null;
let errorCount = 0;
let wpm = 0;


// Array of sentences to be used as the origin text for the typing test
let sentences = [
    "The lake looked brown and foamy, like the water was filled with sand.",
    "The delayed train has been an unexpected event today.",
    "The caffein was making her jittery.",
    "The dog was barking loudly at the mailman.",
    "The sun was shining brightly in the sky.",
];
//ms to display in minutes:seconds:hundredths helper funtion
function msToString(ms) {
    let minutes = Math.floor(ms / 60000);
    let seconds = Math.floor((ms % 60000) / 1000);
    let hundredths = Math.floor((ms % 1000) / 10);
    return leadingZero(minutes) + ":" + leadingZero(seconds) + ":" + leadingZero(hundredths);
}

// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(time) {
    if (time <= 9) {
        time = "0" + time;
    }
    return time;
}  
// Run a standard minute/second/hundredths timer:
function runTimer() { 
    let elapsed    = Date.now() - startTime;
    let minutes    = Math.floor(elapsed / 60000);
    let seconds    = Math.floor((elapsed % 60000) / 1000);
    let hundredths = Math.floor((elapsed % 1000) / 10);
    theTimer.innerHTML = leadingZero(minutes) + ":" + leadingZero(seconds) + ":" + leadingZero(hundredths);
}


// Match the text entered with the provided text on the page:

function spellCheck(event) {
    let textEntered = testArea.value;
    let originTextMatch = originText.substring(0, textEntered.length);

    if (textEntered == originText) {
        let elapsed = Date.now() - startTime-1; // subtract 1ms to account for the delay in the timer update
        let seconds = elapsed / 1000;
        wpm = Math.round((originText.length / 5) / (seconds / 60)); // standard WPM calculation: (total characters / 5) / (time in minutes)
        document.querySelector("#wpm").innerHTML = "WPM: " + wpm;
        clearInterval(timer);
        testWrapper.style.borderColor = "green";
        saveScore(elapsed);
    } else {
        if (textEntered == originTextMatch) {
            testWrapper.style.borderColor = "blue";
        } else {
            testWrapper.style.borderColor = "red";
            if (event.key !== "Backspace") { // only counting errors for keys other than backspace
                errorCount++;
                document.querySelector("#error-count").innerHTML = "Errors: " + errorCount;
            }
        }
    }
}

// Start the timer:

function start() {
    let textEnteredLength = testArea.value.length;
    if (textEnteredLength === 0) {
        startTime = Date.now();
        timer = setInterval(runTimer, 10);
    }
    console.log(textEnteredLength);
}


// Reset everything:
function reset() {
    clearInterval(timer);
    timer = null;
    startTime = null;
    errorCount = 0;
    wpm = 0;
    document.querySelector("#wpm").innerHTML = "WPM: 0";
    document.querySelector("#error-count").innerHTML = "Errors: 0";
    theTimer.innerHTML = "00:00:00";
    testArea.value = "";
    testWrapper.style.borderColor = "grey";
    randomSentence();
}   

// Event listeners for keyboard input and the reset button:

testArea.addEventListener("keypress", start, false);
testArea.addEventListener("keyup", spellCheck, false);
resetButton.addEventListener("click", reset, false);    


// save and display top 3 scores in local storage
function saveScore(elapsedTime) {
    let scores = JSON.parse(localStorage.getItem("scores")) || [];
    scores.push(elapsedTime);
    scores.sort((a, b) => a - b);
    scores = scores.slice(0, 3);
    localStorage.setItem("scores", JSON.stringify(scores));
    displayScores(scores);
}

function displayScores(scores){
    let scoresList = document.querySelector("#scores-list");
    scoresList.innerHTML = "";
    scores.forEach(score => {
        let li = document.createElement("li");
        li.textContent = msToString(score);
        scoresList.appendChild(li);
    }); 
}

//function to display new origin text on start over
function randomSentence() {
    let index = Math.floor(Math.random() * sentences.length);
    originText = sentences[index];
    document.querySelector("#origin-text p").innerHTML = originText;
}


displayScores(JSON.parse(localStorage.getItem("scores")) || []);