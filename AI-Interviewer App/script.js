// =====================================================
// INTERVIEW QUESTIONS
// =====================================================

const questions = {

    hr: [
        "Tell me about yourself.",
        "Why do you want to join our company?",
        "What are your strengths and weaknesses?",
        "Tell me about a challenge you faced and how you handled it.",
        "Where do you see yourself in the next five years?"
    ],

    technical: [
        "Explain one of your major projects.",
        "What is the difference between an ArrayList and a LinkedList in Java?",
        "What is object-oriented programming? Explain its main principles.",
        "What is the difference between a primary key and a foreign key in a database?",
        "If your application suddenly becomes very slow, how would you find and fix the problem?"
    ]

};


// =====================================================
// VARIABLES
// =====================================================

let selectedRound = null;

let currentQuestion = 0;

let recognition = null;

let isRecording = false;

let silenceTimer = null;

let timerInterval = null;

let seconds = 0;

let currentTranscript = "";

let allAnswers = [];


// How long the candidate must stay silent
// before we consider the answer finished.
const SILENCE_TIME = 2000;


// =====================================================
// SELECT ROUND
// =====================================================

function selectRound(round) {

    selectedRound = round;

    document
        .getElementById("hrCard")
        .classList.remove("selected");

    document
        .getElementById("technicalCard")
        .classList.remove("selected");


    if (round === "hr") {

        document
            .getElementById("hrCard")
            .classList.add("selected");

    }


    if (round === "technical") {

        document
            .getElementById("technicalCard")
            .classList.add("selected");

    }


    document
        .getElementById("startInterviewBtn")
        .disabled = false;
}


// =====================================================
// START INTERVIEW
// =====================================================

function startInterview() {

    if (!selectedRound) return;

    currentQuestion = 0;

    allAnswers = [];

    currentTranscript = "";


    document
        .getElementById("startScreen")
        .classList.remove("active");

    document
        .getElementById("feedbackScreen")
        .classList.remove("active");

    document
        .getElementById("interviewScreen")
        .classList.add("active");


    showQuestion();
}


// =====================================================
// SHOW QUESTION
// =====================================================

function showQuestion() {

    clearTimers();

    currentTranscript = "";

    const questionList =
        questions[selectedRound];

    const question =
        questionList[currentQuestion];


    document
        .getElementById("questionText")
        .textContent = question;


    document
        .getElementById("questionNumber")
        .textContent =
        currentQuestion + 1;


    document
        .getElementById("transcript")
        .textContent =
        "Your answer will appear here...";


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


    resetTimer();


    // Wait a little before interviewer starts
    setTimeout(() => {

        speakQuestion();

    }, 600);
}


// =====================================================
// INTERVIEWER SPEAKS
// =====================================================

function speakQuestion() {

    if (!("speechSynthesis" in window)) {

        alert(
            "Speech synthesis is not supported in this browser."
        );

        return;
    }


    speechSynthesis.cancel();


    const question =
        questions[selectedRound][currentQuestion];


    const speech =
        new SpeechSynthesisUtterance(question);


    speech.rate = 0.9;

    speech.pitch = 1;

    speech.volume = 1;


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

    };


    speech.onend = function() {

        document
            .getElementById("interviewerStatus")
            .textContent =
            "Listening to your answer";


        document
            .getElementById("voiceAnimation")
            .classList.remove("active");


        // =============================================
        // IMPORTANT:
        // Automatically start microphone
        // =============================================

        setTimeout(() => {

            startAnswer();

        }, 300);

    };


    speechSynthesis.speak(speech);
}


// =====================================================
// SETUP SPEECH RECOGNITION
// =====================================================

function setupRecognition() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;


    if (!SpeechRecognition) {

        alert(
            "Speech recognition is not supported. Please use Google Chrome."
        );

        return null;
    }


    const recognition =
        new SpeechRecognition();


    recognition.continuous = true;

    recognition.interimResults = true;

    recognition.lang = "en-IN";


    // ================================================
    // WHEN SPEECH IS DETECTED
    // ================================================

    recognition.onresult = function(event) {

        if (!isRecording) return;


        // User is speaking.
        // Therefore reset silence timer.

        clearTimeout(silenceTimer);


        let transcript = "";


        for (
            let i = event.resultIndex;
            i < event.results.length;
            i++
        ) {

            transcript +=
                event.results[i][0].transcript;
        }


        currentTranscript += transcript;


        document
            .getElementById("transcript")
            .textContent =
            currentTranscript;


        document
            .getElementById("answerStatus")
            .textContent =
            "Listening...";


        // ============================================
        // START SILENCE TIMER
        // ============================================

        silenceTimer = setTimeout(() => {

            finishAnswer();

        }, SILENCE_TIME);

    };


    recognition.onerror = function(event) {

        console.log(
            "Speech recognition error:",
            event.error
        );


        // Ignore normal browser errors
        // and allow recognition to continue.

        if (
            event.error === "no-speech" ||
            event.error === "aborted"
        ) {
            return;
        }

    };


    recognition.onend = function() {

        // Chrome sometimes automatically
        // stops SpeechRecognition.

        // If we are still recording,
        // restart it.

        if (isRecording) {

            try {

                recognition.start();

            } catch (error) {

                console.log(error);

            }

        }

    };


    return recognition;
}


// =====================================================
// START ANSWER AUTOMATICALLY
// =====================================================

function startAnswer() {

    if (isRecording) return;


    recognition =
        setupRecognition();


    if (!recognition) return;


    isRecording = true;

    currentTranscript = "";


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


    startTimer();


    try {

        recognition.start();

    } catch (error) {

        console.log(error);

    }
}


// =====================================================
// FINISH ANSWER AUTOMATICALLY
// =====================================================

function finishAnswer() {

    if (!isRecording) return;


    isRecording = false;


    clearTimeout(silenceTimer);

    clearInterval(timerInterval);


    if (recognition) {

        try {

            recognition.stop();

        } catch (error) {

            console.log(error);

        }

    }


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
        "Moving to the next question...";


    document
        .getElementById("answerStatus")
        .textContent =
        "Answer completed";


    document
        .getElementById("interviewerStatus")
        .textContent =
        "Preparing next question...";


    // Save answer

    allAnswers.push(
        currentTranscript.trim()
    );


    // ================================================
    // NEXT QUESTION
    // ================================================

    setTimeout(() => {

        if (
            currentQuestion <
            questions[selectedRound].length - 1
        ) {

            currentQuestion++;

            showQuestion();

        } else {

            showFeedback();

        }

    }, 800);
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

    speechSynthesis.cancel();


    document
        .getElementById("interviewScreen")
        .classList.remove("active");


    document
        .getElementById("feedbackScreen")
        .classList.add("active");


    calculateFeedback();
}


// =====================================================
// CALCULATE FEEDBACK
// =====================================================

function calculateFeedback() {

    let totalWords = 0;

    let answeredQuestions = 0;


    allAnswers.forEach(answer => {

        if (
            answer &&
            answer.trim().length > 0
        ) {

            answeredQuestions++;


            const words =
                answer.trim().split(/\s+/);


            totalWords += words.length;

        }

    });


    let communication = 65;

    let fluency = 65;

    let quality = 65;

    let confidence = 65;


    // More detailed answers

    if (totalWords >= 100) {

        communication += 10;

        quality += 10;

    }


    if (totalWords >= 200) {

        communication += 8;

        quality += 8;

    }


    // Completed answers

    communication +=
        answeredQuestions * 2;


    quality +=
        answeredQuestions * 2;


    // Keep scores below 100

    communication =
        Math.min(communication, 100);

    fluency =
        Math.min(fluency, 100);

    quality =
        Math.min(quality, 100);

    confidence =
        Math.min(confidence, 100);


    const overall =
        Math.round(
            (
                communication +
                fluency +
                quality +
                confidence
            ) / 4
        );


    // Display scores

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


    // Feedback title

    let title;


    if (overall >= 85) {

        title = "Excellent Interview! 🌟";

    } else if (overall >= 70) {

        title = "Good Performance! 👍";

    } else if (overall >= 55) {

        title = "Keep Practicing! 💪";

    } else {

        title = "More Practice Needed 📚";

    }


    document
        .getElementById("feedbackTitle")
        .textContent =
        title;


    document
        .getElementById("feedbackSummary")
        .textContent =
        `You answered ${answeredQuestions} out of ${questions[selectedRound].length} questions.`;



    // Suggestions

    const list =
        document.getElementById("suggestionsList");


    list.innerHTML = "";


    const suggestions = [];


    if (totalWords < 100) {

        suggestions.push(
            "Try to give slightly more detailed answers and support your points with examples."
        );

    } else {

        suggestions.push(
            "Your answers contained useful detail. Continue explaining your points with specific examples."
        );

    }


    suggestions.push(
        "Use the STAR method for behavioral questions: Situation, Task, Action and Result."
    );


    suggestions.push(
        "Avoid filler words such as 'umm', 'actually', 'basically' and 'like'."
    );


    suggestions.push(
        "Maintain a natural pace and pause briefly when you need to think."
    );


    if (overall < 75) {

        suggestions.push(
            "Practice speaking for 1–2 minutes every day to improve interview confidence and fluency."
        );

    } else {

        suggestions.push(
            "Try more challenging interview questions to continue improving your confidence."
        );

    }


    suggestions.forEach(text => {

        const li =
            document.createElement("li");

        li.textContent = text;

        list.appendChild(li);

    });

}


// =====================================================
// HOME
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
// RESTART
// =====================================================

function restartInterview() {

    clearTimers();

    speechSynthesis.cancel();


    currentQuestion = 0;

    allAnswers = [];

    currentTranscript = "";


    document
        .getElementById("feedbackScreen")
        .classList.remove("active");


    document
        .getElementById("interviewScreen")
        .classList.add("active");


    showQuestion();
}