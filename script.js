// --- Global Variables ---
const TOTAL_TIME_SECONDS = 45 * 60; // 45 minutes in seconds
let timeLeft = TOTAL_TIME_SECONDS;
let timerInterval;

const questions = [
    {
        title: "Question 1: Palindromic Substrings",
        functionName: "countPalindromicSubstrings", // ADDED for testing
        problem: "Given a string `s`, return the number of **palindromic substrings** in it. A string is a palindrome when it reads the same backward as forward. A substring is a contiguous sequence of characters within the string.",
        initialCode: `function countPalindromicSubstrings(s) {
    // Your implementation goes here...
    
    // Example: For s = "aba", result is 4 ("a", "b", "a", "aba")
    return 0; 
}`,
        // ADDED Test Cases
        testCases: [
            ["abc", 3], 
            ["aaa", 6],
            ["aba", 4]
        ]
    },
    {
        title: "Question 2: Finding the Missing Number",
        functionName: "findMissingNumber", // ADDED for testing
        problem: "Given an array `nums` containing `n` distinct numbers in the range `[0, n]`, return the only number in the range that is **missing** from the array. (Assume the array is unsorted).",
        initialCode: `function findMissingNumber(nums) {
    // Your implementation goes here...

    // Hint: Consider using the sum of an arithmetic series.
    return -1;
}`,
        // ADDED Test Cases
        testCases: [
            [[3, 0, 1], 2],
            [[0, 1], 2],
            [[9, 6, 4, 2, 3, 5, 7, 0, 1], 8]
        ]
    }
];

let currentQuestionIndex = 0;

// --- Utility Functions ---

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function stopAssessment() {
    clearInterval(timerInterval);
    // In a real application, you would send all stored code (questions[i].userCode) to the server here.
    displayThankYouScreen();
}

// --- Timer Functions ---

function startTimer() {
    const timerElement = document.getElementById('timerDisplay');
    
    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        timeLeft--;
        timerElement.textContent = formatTime(timeLeft);

        if (timeLeft <= 60) {
            timerElement.style.color = '#dc3545';
        }
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerElement.textContent = "Time's Up!";
            
            // AUTOMATIC SUBMISSION LOGIC (Time out)
            stopAssessment();
        }
    }, 1000);
}

// --- NEW: Test Execution Function ---
function runTests() {
    const code = document.getElementById('code-editor').textContent;
    const currentQuestion = questions[currentQuestionIndex];
    const resultsElement = document.getElementById('testResults');
    let allPassed = true;
    
    resultsElement.innerHTML = ''; // Clear previous results

    let userFunction;
    try {
        // Use Function constructor to safely evaluate user's code string
        userFunction = new Function('return ' + code)();
        
        if (typeof userFunction !== 'function') {
            throw new Error(`The code must define a function named '${currentQuestion.functionName}'.`);
        }
    } catch (e) {
        resultsElement.innerHTML = `<div class="test-failed">❌ Code compilation failed: ${e.message}</div>`;
        return;
    }

    currentQuestion.testCases.forEach((test, index) => {
        const input = test[0];
        const expected = test[1];
        let actual;

        try {
            // Call the user's function
            actual = userFunction(input);
            if (JSON.stringify(actual) !== JSON.stringify(expected)) {
                 allPassed = false;
                 resultsElement.innerHTML += `<div class="test-failed-detail">Test Case ${index + 1} Failed. Input: ${JSON.stringify(input)}. Expected: ${expected}. Got: ${actual}.</div>`;
            }
        } catch (e) {
            allPassed = false;
            resultsElement.innerHTML += `<div class="test-failed-detail">Test Case ${index + 1} Failed with Runtime Error: ${e.message}</div>`;
        }
    });

    if (allPassed) {
        resultsElement.innerHTML = `<div class="test-passed">✅ All ${currentQuestion.testCases.length} Test Cases Passed!</div>`;
    } else {
        resultsElement.innerHTML = `<div class="test-failed">❌ Some tests failed. Please fix your code and try again.</div>` + resultsElement.innerHTML;
    }
}


// --- Assessment UI Functions (FIXED renderCodeWindow) ---

function renderCodeWindow(container, question) {
    container.innerHTML = `
        <div class="code-window-content">
            <div class="header-bar">
                <h2>Code Test Environment</h2>
                <div id="timerDisplay" class="timer">Time Remaining: ${formatTime(timeLeft)}</div>
            </div>
            
            <p class="test-title">${question.title}</p>
            
            <div class="problem-statement">
                <h4>Problem Statement:</h4>
                <p>${question.problem}</p>
            </div>
            
            <div class="code-editor-area">
                <pre id="code-editor" contenteditable="true">${question.initialCode}</pre>
            </div>

            <div id="testResults" class="test-results-container">
                <p class="initial-message">Click 'Run Test' to check your solution.</p>
            </div>
            
            <div class="editor-controls">
                <button class="run-button" id="runTestButton">Run Test</button> 
                <button class="next-button" id="nextQuestionButton">Next Question (${currentQuestionIndex + 1}/${questions.length})</button>
                <button class="submit-all-button" id="submitAllButton" style="display:none;">Submit Assessment</button>
            </div>
        </div>
    `;
    
    container.style.alignItems = 'flex-start';
    
    // FIX 2: Re-attach event listeners after rendering new HTML
    document.getElementById('nextQuestionButton').addEventListener('click', moveToNextQuestion);
    document.getElementById('runTestButton').addEventListener('click', runTests); // Re-attach Run Test listener
    
    if (question.userCode) {
        document.getElementById('code-editor').textContent = question.userCode;
    }
    
    updateControlButtons();
}


function moveToNextQuestion() {
    const currentCode = document.getElementById('code-editor').textContent;
    questions[currentQuestionIndex].userCode = currentCode;

    currentQuestionIndex++;
    
    if (currentQuestionIndex < questions.length) {
        const container = document.querySelector('.container');
        // The renderCodeWindow call here now correctly re-renders the timer display
        // and re-attaches ALL necessary listeners, including the Run Test button.
        renderCodeWindow(container, questions[currentQuestionIndex]); 
    } else {
        alert("You have reached the end of the questions. Please review your answers and click 'Submit Assessment'.");
        
        currentQuestionIndex = questions.length - 1;
        const container = document.querySelector('.container');
        renderCodeWindow(container, questions[currentQuestionIndex]);
        updateControlButtons();
    }
}


function updateControlButtons() {
    const nextBtn = document.getElementById('nextQuestionButton');
    const submitAllBtn = document.getElementById('submitAllButton');
    
    if (nextBtn && submitAllBtn) {
        if (currentQuestionIndex === questions.length - 1) {
            nextBtn.style.display = 'none';
            submitAllBtn.style.display = 'inline-block';
            
            submitAllBtn.addEventListener('click', stopAssessment);
            
        } else {
            nextBtn.style.display = 'inline-block';
            submitAllBtn.style.display = 'none';
        }
    }
}

function displayThankYouScreen() {
    const container = document.querySelector('.container');

    container.innerHTML = `
        <div class="thank-you-screen">
            <h1>🎉 Submission Successful! 🎉</h1>
            <h3>Thank you for taking the Galent Tech Coding Assessment.</h3>
            <p>Your solutions have been recorded and submitted.</p>
            <p class="final-message">We will carefully review your work and **get back to you** regarding the next steps in the interview process.</p>
        </div>
    `;
    container.style.alignItems = 'center'; 
}


// --- Main Entry Point (Button Click Handler) ---
document.getElementById('startButton').addEventListener('click', function() {
    const startButton = this;
    const container = document.querySelector('.container');
    
    const constraints = { video: true, audio: true };

    startButton.disabled = true;
    startButton.textContent = 'Awaiting Permissions...';

    navigator.mediaDevices.getUserMedia(constraints)
        .then(function(stream) {
            console.log("Camera and Microphone access granted.");
            stream.getTracks().forEach(track => track.stop());

            // 1. Render the first question
            renderCodeWindow(container, questions[currentQuestionIndex]);
            
            // 2. Start the 45-minute timer
            startTimer(); 
        })
        .catch(function(err) {
            console.error("Access denied or failed to get media stream:", err);
            
            startButton.disabled = false;
            startButton.textContent = 'Start Application';

            alert("Camera and Microphone access is REQUIRED to proceed with the test. Please allow access and try again.");
        });
});