// =====================================================
// AI INTERVIEW SIMULATOR
// =====================================================


// =====================================================
// QUESTION BANK
// =====================================================

const questionBank = {

    // ================= HR QUESTIONS =================

    hr: [

        "Tell me about yourself.",

        "Why do you want to join our company?",

        "What are your greatest strengths?",

        "What is one weakness you are currently working on?",

        "Where do you see yourself in the next five years?",

        "Why should we hire you?",

        "Tell me about a challenge you faced and how you handled it.",

        "Tell me about a time when you worked as part of a team.",

        "How do you handle pressure and deadlines?",

        "What motivates you to do your best work?",

        "How do you handle criticism or negative feedback?",

        "Tell me about a mistake you made and what you learned from it.",

        "Why did you choose engineering as your career?",

        "What are your short-term career goals?",

        "What are your long-term career goals?",

        "How do you prioritize your work when you have multiple tasks?",

        "What kind of work environment do you prefer?",

        "How would your friends or teammates describe you?",

        "What are you expecting from your first job?",

        "How do you deal with failure?",

        "Tell me about an achievement you are proud of.",

        "How do you manage your time?",

        "Are you comfortable learning new technologies?",

        "What makes you different from other candidates?",

        "Do you prefer working independently or in a team?"

    ],


    // ================= TECHNICAL QUESTIONS =================

    technical: [

        "Explain one of your major projects.",

        "What are the four main principles of object-oriented programming?",

        "What is the difference between an ArrayList and a LinkedList in Java?",

        "What is the difference between method overloading and method overriding?",

        "What is inheritance in Java?",

        "What is the difference between an interface and an abstract class?",

        "What is exception handling in Java?",

        "What is the difference between == and equals in Java?",

        "What is a primary key and what is a foreign key?",

        "What is normalization in DBMS?",

        "What is the difference between DELETE, DROP and TRUNCATE?",

        "What is a JOIN in SQL?",

        "What is the difference between INNER JOIN and LEFT JOIN?",

        "What is an API?",

        "What is the difference between frontend and backend development?",

        "What is MVC architecture?",

        "What is a REST API?",

        "What is the difference between GET and POST?",

        "What is Git and why is it used?",

        "What is the difference between Git and GitHub?",

        "What happens when you enter a URL into a browser?",

        "What is the difference between HTTP and HTTPS?",

        "What is a database index?",

        "How would you debug an application that suddenly becomes slow?",

        "Explain one difficult technical problem you faced in a project and how you solved it."

    ]

};


// =====================================================
// VARIABLES
// =====================================================

let selectedRound = null;

let questions = [];

let currentQuestion = 0;

let recognition = null;

let isRecording = false;

let silenceTimer = null;

let timerInterval = null;

let seconds = 0;

let currentTranscript = "";

let allAnswers = [];


// =====================================================
// SILENCE SETTINGS
// =====================================================

// 2 seconds of silence means answer is finished.

const SILENCE_TIME = 2000;


// =====================================================
// SELECT INTERVIEW ROUND
// =====================================================

function selectRound(round) {

    selectedRound = round;


    // Remove previous selection

    document
        .getElementById("hrCard")
        .classList.remove("selected");

    document
        .getElementById("technicalCard")
        .classList.remove("selected");


    // Select HR

    if (round === "hr") {

        document
            .getElementById("hrCard")
            .classList.add("selected");

    }


    // Select Technical

    if (round === "technical") {

        document
            .getElementById("technicalCard")
            .classList.add("selected");

    }


    // Enable Start button

    document
        .getElementById("startInterviewBtn")
        .disabled = false;
}


// =====================================================
// SELECT 5 RANDOM QUESTIONS
// =====================================================

function selectRandomQuestions() {

    const bank =
        questionBank[selectedRound];


    // Make a copy so original question bank
    // is not modified.

    const shuffled =
        [...bank].sort(
            () => Math.random() - 0.5
        );


    // Select only 5 questions

    questions =
        shuffled.slice(0, 5);
}


// =====================================================
// START INTERVIEW
// =====================================================

function startInterview() {

    if (!selectedRound) {

        return;

    }


    // Reset everything

    currentQuestion = 0;

    allAnswers = [];

    currentTranscript = "";


    // Get a NEW random set of 5 questions

    selectRandomQuestions();


    // Hide start screen

    document
        .getElementById("startScreen")
        .classList.remove("active");


    // Hide feedback

    document
        .getElementById("feedbackScreen")
        .classList.remove("active");


    // Show interview screen

    document
        .getElementById("interviewScreen")
        .classList.add("active");


    // Start first question

    showQuestion();
}


// =====================================================
// SHOW QUESTION
// =====================================================

function showQuestion() {

    clearTimers();


    currentTranscript = "";


    const question =
        questions[currentQuestion];


    // Display question

    document
        .getElementById("questionText")
        .textContent =
        question;


    // Question number

    document
        .getElementById("questionNumber")
        .textContent =
        currentQuestion + 1;


    // Status

    document
        .getElementById("answerStatus")
        .textContent =
        "Waiting for the interviewer...";


    document
        .getElementById("micTitle")
        .textContent =
        "Get ready...";


    document
        .getElementById("micDescription")
        .textContent =
        "The microphone will start automatically.";


    document
        .getElementById("micCircle")
        .classList.remove("recording");


    document
        .getElementById("micCircle")
        .textContent =
        "🎙️";


    resetTimer();


    // Wait a little before speaking

    setTimeout(() => {

        speakQuestion();

    }, 600);
}


// =====================================================
// INTERVIEWER SPEAKS
// =====================================================

function speakQuestion() {

    if (
        !("speechSynthesis" in window)
    ) {

        alert(
            "Speech synthesis is not supported in this browser."
        );

        return;

    }


    // Stop previous speech

    speechSynthesis.cancel();


    const question =
        questions[currentQuestion];


    const speech =
        new SpeechSynthesisUtterance(question);


    speech.rate = 0.9;

    speech.pitch = 1;

    speech.volume = 1;


    // ================= SPEECH START =================

    speech.onstart = function() {

        document
            .getElementById("interviewerStatus")
            .textContent =
            "Interviewer is speaking...";


        document
            .getElementById("voiceAnimation")
            .classList.add("active");


        document
            .getElementById("micTitle")
            .textContent =
            "Interviewer is speaking";


        document
            .getElementById("micDescription")
            .textContent =
            "Listen to the question...";

    };


    // ================= SPEECH END =================

    speech.onend = function() {

        document
            .getElementById("interviewerStatus")
            .textContent =
            "Listening to your answer";


        document
            .getElementById("voiceAnimation")
            .classList.remove("active");


        // Automatically start microphone

        setTimeout(() => {

            startAnswer();

        }, 300);

    };


    // Speak

    speechSynthesis.speak(speech);
}


// =====================================================
// SETUP SPEECH RECOGNITION
// =====================================================

function setupRecognition() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;


    // Browser doesn't support speech recognition

    if (!SpeechRecognition) {

        alert(
            "Speech recognition is not supported in this browser. Please use Google Chrome."
        );

        return null;

    }


    const recognitionInstance =
        new SpeechRecognition();


    // Keep listening

    recognitionInstance.continuous = true;


    // Get results while speaking

    recognitionInstance.interimResults = true;


    // Indian English

    recognitionInstance.lang = "en-IN";


    // =================================================
    // SPEECH RESULT
    // =================================================

    recognitionInstance.onresult =
        function(event) {

            if (!isRecording) {

                return;

            }


            // User is speaking.
            // Therefore cancel previous silence timer.

            clearTimeout(silenceTimer);


            let transcript = "";


            // Read speech results

            for (
                let i = event.resultIndex;
                i < event.results.length;
                i++
            ) {

                transcript +=
                    event.results[i][0].transcript;

            }


            // Save internally

            currentTranscript += transcript;


            // =========================================
            // IMPORTANT
            // =========================================
            // We DO NOT display transcript.
            //
            // It is only stored internally.
            // =========================================


            document
                .getElementById("answerStatus")
                .textContent =
                "Listening...";


            document
                .getElementById("micTitle")
                .textContent =
                "You're speaking";


            document
                .getElementById("micDescription")
                .textContent =
                "Keep speaking. I'll automatically detect when you're finished.";


            // =========================================
            // START SILENCE TIMER
            // =========================================

            silenceTimer =
                setTimeout(() => {

                    finishAnswer();

                }, SILENCE_TIME);

        };


    // =================================================
    // RECOGNITION ERROR
    // =================================================

    recognitionInstance.onerror =
        function(event) {

            console.log(
                "Speech recognition error:",
                event.error
            );


            // Don't stop for these normal events

            if (
                event.error === "no-speech" ||
                event.error === "aborted"
            ) {

                return;

            }

        };


    // =================================================
    // RECOGNITION END
    // =================================================

    recognitionInstance.onend =
        function() {

            // Chrome sometimes stops recognition
            // automatically.

            // If user is still answering,
            // start it again.

            if (isRecording) {

                try {

                    recognitionInstance.start();

                } catch (error) {

                    console.log(
                        "Recognition restart:",
                        error
                    );

                }

            }

        };


    return recognitionInstance;
}


// =====================================================
// START ANSWER
// =====================================================

function startAnswer() {

    // Already recording?

    if (isRecording) {

        return;

    }


    // Setup speech recognition

    recognition =
        setupRecognition();


    if (!recognition) {

        return;

    }


    // Start recording

    isRecording = true;


    currentTranscript = "";


    // Update UI

    document
        .getElementById("answerStatus")
        .textContent =
        "Listening...";


    document
        .getElementById("micTitle")
        .textContent =
        "Speak now";


    document
        .getElementById("micDescription")
        .textContent =
        "I'm listening to your answer";


    document
        .getElementById("micCircle")
        .classList.add("recording");


    document
        .getElementById("micCircle")
        .textContent =
        "🔴";


    document
        .getElementById("interviewerStatus")
        .textContent =
        "Listening to you...";


    // Start timer

    startTimer();


    // Start microphone

    try {

        recognition.start();

    } catch (error) {

        console.log(
            "Could not start microphone:",
            error
        );

    }

}


// =====================================================
// FINISH ANSWER AUTOMATICALLY
// =====================================================

function finishAnswer() {

    if (!isRecording) {

        return;

    }


    // Stop recording state

    isRecording = false;


    // Stop silence timer

    clearTimeout(silenceTimer);


    // Stop timer

    clearInterval(timerInterval);


    // Stop speech recognition

    if (recognition) {

        try {

            recognition.stop();

        } catch (error) {

            console.log(error);

        }

    }


    // Update microphone UI

    document
        .getElementById("micCircle")
        .classList.remove("recording");


    document
        .getElementById("micCircle")
        .textContent =
        "🎙️";


    document
        .getElementById("micTitle")
        .textContent =
        "Answer complete";


    document
        .getElementById("micDescription")
        .textContent =
        "Preparing the next question...";


    document
        .getElementById("answerStatus")
        .textContent =
        "Answer completed";


    // Save answer internally

    allAnswers.push(
        currentTranscript.trim()
    );


    // ================================================
    // CHECK IF MORE QUESTIONS EXIST
    // ================================================

    setTimeout(() => {

        if (
            currentQuestion <
            questions.length - 1
        ) {

            // Next question

            currentQuestion++;

            showQuestion();

        } else {

            // Interview finished

            showFeedback();

        }

    }, 900);

}


// =====================================================
// TIMER
// =====================================================

function startTimer() {

    clearInterval(timerInterval);


    seconds = 0;


    updateTimer();


    timerInterval =
        setInterval(() => {

            seconds++;

            updateTimer();

        }, 1000);

}


function updateTimer() {

    const minutes =
        Math.floor(seconds / 60);


    const remainingSeconds =
        seconds % 60;


    document
        .getElementById("timer")
        .textContent =
        `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;

}


function resetTimer() {

    clearInterval(timerInterval);


    seconds = 0;


    updateTimer();

}


// =====================================================
// CLEAR TIMERS
// =====================================================

function clearTimers() {

    clearTimeout(silenceTimer);

    clearInterval(timerInterval);


    if (recognition) {

        try {

            recognition.stop();

        } catch (error) {

            console.log(error);

        }

    }


    isRecording = false;

}


// =====================================================
// FEEDBACK
// =====================================================

function showFeedback() {

    clearTimers();


    // Stop interviewer voice

    speechSynthesis.cancel();


    // Hide interview

    document
        .getElementById("interviewScreen")
        .classList.remove("active");


    // Show feedback

    document
        .getElementById("feedbackScreen")
        .classList.add("active");


    // Calculate feedback

    calculateFeedback();

}


// =====================================================
// CALCULATE FEEDBACK
// =====================================================

function calculateFeedback() {

    let totalWords = 0;

    let answeredQuestions = 0;


    // Count answers

    allAnswers.forEach(answer => {

        if (
            answer &&
            answer.trim().length > 0
        ) {

            answeredQuestions++;


            const words =
                answer
                    .trim()
                    .split(/\s+/);


            totalWords +=
                words.length;

        }

    });


    // ================================================
    // BASIC SCORE CALCULATION
    // ================================================

    let communication = 60;

    let fluency = 60;

    let quality = 60;

    let confidence = 60;


    // More detailed answers

    if (totalWords >= 100) {

        communication += 10;

        quality += 10;

    }


    if (totalWords >= 200) {

        communication += 8;

        quality += 8;

    }


    // Answer completion

    communication +=
        answeredQuestions * 3;


    quality +=
        answeredQuestions * 3;


    fluency +=
        answeredQuestions * 2;


    confidence +=
        answeredQuestions * 2;


    // Maximum 100

    communication =
        Math.min(communication, 100);


    fluency =
        Math.min(fluency, 100);


    quality =
        Math.min(quality, 100);


    confidence =
        Math.min(confidence, 100);


    // Overall score

    const overall =
        Math.round(
            (
                communication +
                fluency +
                quality +
                confidence
            ) / 4
        );


    // ================================================
    // DISPLAY SCORES
    // ================================================

    document
        .getElementById("overallScore")
        .textContent =
        overall;


    document
        .getElementById("communicationScore")
        .textContent =
        `${communication}/100`;


    document
        .getElementById("fluencyScore")
        .textContent =
        `${fluency}/100`;


    document
        .getElementById("qualityScore")
        .textContent =
        `${quality}/100`;


    document
        .getElementById("confidenceScore")
        .textContent =
        `${confidence}/100`;


    // Progress bars

    document
        .getElementById("communicationBar")
        .style.width =
        `${communication}%`;


    document
        .getElementById("fluencyBar")
        .style.width =
        `${fluency}%`;


    document
        .getElementById("qualityBar")
        .style.width =
        `${quality}%`;


    document
        .getElementById("confidenceBar")
        .style.width =
        `${confidence}%`;


    // ================================================
    // FEEDBACK TITLE
    // ================================================

    let title;


    if (overall >= 85) {

        title =
            "Excellent Interview! 🌟";

    } else if (overall >= 70) {

        title =
            "Good Performance! 👍";

    } else if (overall >= 55) {

        title =
            "Keep Practicing! 💪";

    } else {

        title =
            "More Practice Needed 📚";

    }


    document
        .getElementById("feedbackTitle")
        .textContent =
        title;


    document
        .getElementById("feedbackSummary")
        .textContent =
        `You answered ${answeredQuestions} out of ${questions.length} questions.`;


    // ================================================
    // SUGGESTIONS
    // ================================================

    const suggestionsList =
        document.getElementById(
            "suggestionsList"
        );


    suggestionsList.innerHTML = "";


    const suggestions = [];


    if (totalWords < 100) {

        suggestions.push(
            "Try to give more detailed answers and support your points with specific examples."
        );

    } else {

        suggestions.push(
            "Your answers contained useful detail. Continue supporting your points with real examples."
        );

    }


    suggestions.push(
        "For HR questions, use the STAR method: Situation, Task, Action and Result."
    );


    suggestions.push(
        "Avoid filler words such as 'umm', 'actually', 'basically' and 'like'."
    );


    suggestions.push(
        "Maintain a natural speaking pace and pause briefly when you need to think."
    );


    if (overall < 75) {

        suggestions.push(
            "Practice speaking for 1–2 minutes every day to improve your confidence and fluency."
        );

    } else {

        suggestions.push(
            "Try more challenging interview questions to continue improving your interview skills."
        );

    }


    suggestions.forEach(
        suggestion => {

            const li =
                document.createElement("li");


            li.textContent =
                suggestion;


            suggestionsList.appendChild(li);

        }
    );

}


// =====================================================
// GO HOME
// =====================================================

function goHome() {

    clearTimers();


    speechSynthesis.cancel();


    document
        .getElementById("feedbackScreen")
        .classList.remove("active");


    document
        .getElementById("interviewScreen")
        .classList.remove("active");


    document
        .getElementById("startScreen")
        .classList.add("active");


    selectedRound = null;


    document
        .getElementById("hrCard")
        .classList.remove("selected");


    document
        .getElementById("technicalCard")
        .classList.remove("selected");


    document
        .getElementById("startInterviewBtn")
        .disabled = true;

}


// =====================================================
// PRACTICE AGAIN
// =====================================================

function restartInterview() {

    clearTimers();


    speechSynthesis.cancel();


    currentQuestion = 0;

    allAnswers = [];

    currentTranscript = "";


    // IMPORTANT:
    // Select a completely new random set
    // of 5 questions.

    selectRandomQuestions();


    document
        .getElementById("feedbackScreen")
        .classList.remove("active");


    document
        .getElementById("interviewScreen")
        .classList.add("active");


    showQuestion();

}