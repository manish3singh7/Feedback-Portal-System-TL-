
// JavaScript for Course Feedback Portal

// Load saved feedback and questions from this browser.
let feedback = JSON.parse(localStorage.getItem("feedbackData")) || [];
let extraQuestionNames = JSON.parse(localStorage.getItem("extraQuestionsData")) || [];

let form = document.getElementById("feedbackForm");
let totalElement = document.getElementById("total");
let averageElement = document.getElementById("average");
let commentsElement = document.getElementById("comments");
let commentCountElement = document.getElementById("commentCount");
let resultElement = document.getElementById("result");
let courseFilter = document.getElementById("courseFilter");
let instructorFilter = document.getElementById("instructorFilter");
let roleDropdown = document.getElementById("role");

// Create a saved extra question in the feedback form.
function addQuestionToForm(question) {
    let field = document.createElement("div");
    field.className = "field full-width extra-question-field";

    let label = document.createElement("label");
    label.textContent = question;

    let select = document.createElement("select");
    select.className = "extra-rating";
    select.required = true;
    select.innerHTML = '<option value="">Select rating</option><option value="5">5 - Excellent</option><option value="4">4 - Good</option><option value="3">3 - Average</option><option value="2">2 - Poor</option><option value="1">1 - Very Poor</option>';

    field.appendChild(label);
    field.appendChild(select);
    document.querySelector(".form-grid").appendChild(field);
}

// Rebuild saved extra questions when the page opens.
function loadExtraQuestions() {
    for (let i = 0; i < extraQuestionNames.length; i++) {
        addQuestionToForm(extraQuestionNames[i]);
    }
}

// Submit the feedback form
form.addEventListener("submit", function (event) {
    event.preventDefault();

    let course = document.getElementById("course").value;
    let instructor = document.getElementById("instructor").value;
    let comment = document.getElementById("comment").value.trim();

    let ratings = [];
    let ratingFields = document.querySelectorAll(".rating");
    let extraFields = document.querySelectorAll(".extra-rating");

    ratingFields.forEach(function (field) {
        ratings.push(Number(field.value));
    });

    extraFields.forEach(function (field) {
        ratings.push(Number(field.value));
    });

    let total = 0;
    for (let i = 0; i < ratings.length; i++) {
        total += ratings[i];
    }

    let avg = total / ratings.length;

    let newEntry = {
        course: course,
        instructor: instructor,
        ratings: ratings,
        comment: comment,
        average: avg
    };

    feedback.unshift(newEntry);
    localStorage.setItem("feedbackData", JSON.stringify(feedback));

    resultElement.textContent = "Thank you! Your anonymous feedback has been submitted.";
    form.reset();
    updateDashboard();
});

// Update the main numbers and other sections
function updateDashboard() {
    totalElement.textContent = feedback.length;

    let totalRating = 0;
    for (let i = 0; i < feedback.length; i++) {
        totalRating += feedback[i].average;
    }

    let overallAverage = feedback.length > 0 ? totalRating / feedback.length : 0;
    averageElement.textContent = overallAverage.toFixed(2);

    commentCountElement.textContent = feedback.length == 1 ? "1 entry" : feedback.length + " entries";

    showComments();
    showCourseAnalytics();
    showInstructorAnalytics();
}

// Display recent feedback comments
function showComments() {
    commentsElement.innerHTML = "";

    if (feedback.length == 0) {
        commentsElement.innerHTML = '<div class="empty-state"><span>✎</span><p>No feedback submitted yet.</p><small>Be the first to share your experience.</small></div>';
        return;
    }

    for (let i = 0; i < feedback.length && i < 12; i++) {
        let card = document.createElement("div");
        card.className = "comment-card";

        let title = document.createElement("h3");
        title.textContent = feedback[i].course;

        let meta = document.createElement("p");
        meta.className = "comment-meta";
        meta.textContent = feedback[i].instructor + " • Rating: " + feedback[i].average.toFixed(1) + "/5";

        let commentText = document.createElement("p");
        commentText.className = "comment-text";
        commentText.textContent = feedback[i].comment == "" ? "No written comment provided." : feedback[i].comment;

        card.appendChild(title);
        card.appendChild(meta);
        card.appendChild(commentText);
        commentsElement.appendChild(card);
    }
}

// Course comparison
function showCourseAnalytics() {
    let selectedCourse = courseFilter.value;
    let list = document.getElementById("courseAnalytics");
    list.innerHTML = "";

    let courses = ["Web Development", "Data Structures", "Database Management", "Computer Networks"];

    courses.forEach(function (course) {
        if (selectedCourse != "all" && selectedCourse != course) return;

        let courseEntries = feedback.filter(function (entry) {
            return entry.course == course;
        });

        let sum = 0;
        for (let i = 0; i < courseEntries.length; i++) {
            sum += courseEntries[i].average;
        }

        let avg = courseEntries.length > 0 ? sum / courseEntries.length : 0;

        let row = document.createElement("div");
        row.className = "analytics-row";
        row.innerHTML = "<strong>" + course + "</strong><span>" + courseEntries.length + " responses</span><span class=\"analytics-score\">" + avg.toFixed(2) + " / 5</span>";

        list.appendChild(row);
    });
}

// Instructor dashboard
function showInstructorAnalytics() {
    let selectedInstructor = instructorFilter.value;
    let list = document.getElementById("instructorAnalytics");
    list.innerHTML = "";

    let instructors = ["Dr. A Sharma", "Dr. Amit Mahajan", "Dr. S Gupta"];

    instructors.forEach(function (instructor) {
        if (selectedInstructor != "all" && selectedInstructor != instructor) return;

        let instructorEntries = feedback.filter(function (entry) {
            return entry.instructor == instructor;
        });

        let sum = 0;
        for (let i = 0; i < instructorEntries.length; i++) {
            sum += instructorEntries[i].average;
        }

        let avg = instructorEntries.length > 0 ? sum / instructorEntries.length : 0;

        let row = document.createElement("div");
        row.className = "analytics-row";
        row.innerHTML = "<strong>" + instructor + "</strong><span>" + instructorEntries.length + " responses</span><span class=\"analytics-score\">" + avg.toFixed(2) + " / 5</span>";

        list.appendChild(row);
    });
}

courseFilter.addEventListener("change", showCourseAnalytics);
instructorFilter.addEventListener("change", showInstructorAnalytics);

// Export the feedback with a separate column for each question.
document.getElementById("exportButton").addEventListener("click", function () {
    if (feedback.length == 0) {
        alert("There are no feedback responses to export yet.");
        return;
    }

    let headers = ["Course", "Instructor", "Course Content", "Teaching Quality", "Learning Material"];

    for (let i = 0; i < extraQuestionNames.length; i++) {
        headers.push(extraQuestionNames[i]);
    }

    headers.push("Average", "Comment");
    let rows = [headers];

    for (let i = 0; i < feedback.length; i++) {
        let entry = feedback[i];
        let row = [entry.course, entry.instructor];

        for (let j = 0; j < 3 + extraQuestionNames.length; j++) {
            row.push(entry.ratings[j] === undefined ? "" : entry.ratings[j]);
        }

        row.push(entry.average.toFixed(2), entry.comment);
        rows.push(row);
    }

    let csv = "";

    for (let i = 0; i < rows.length; i++) {
        let line = [];

        for (let j = 0; j < rows[i].length; j++) {
            let value = String(rows[i][j]).replace(/"/g, '""');
            line.push('"' + value + '"');
        }

        csv += line.join(",") + "\n";
    }

    let file = new Blob([csv], { type: "text/csv" });
    let link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "course-feedback.csv";
    link.click();
    URL.revokeObjectURL(link.href);
});

// Role switching. The selector remains visible in its own panel.
roleDropdown.addEventListener("change", applyRole);

function applyRole() {
    let role = roleDropdown.value;

    document.querySelector(".analytics-panel").style.display = "";
    document.querySelector(".comments-panel").style.display = "";

    if (role == "student") {
        document.querySelector(".dashboard-panel").style.display = "none";
        document.querySelector(".admin-panel").style.display = "none";
        document.querySelector(".feedback-panel").style.display = "";
    }

    else if (role == "instructor") {
        document.querySelector(".dashboard-panel").style.display = "";
        document.querySelector(".admin-panel").style.display = "none";
        document.querySelector(".feedback-panel").style.display = "none";
    }

    else {
        document.querySelector(".dashboard-panel").style.display = "";
        document.querySelector(".admin-panel").style.display = "";
        document.querySelector(".feedback-panel").style.display = "";
    }
}

// Admin can add a new rating question
document.getElementById("addQuestion").addEventListener("click", function () {
    let message = document.getElementById("adminMessage");

    if (roleDropdown.value != "admin") {
        message.textContent = "Switch to Admin view to manage questions.";
        return;
    }

    let question = document.getElementById("newQuestion").value.trim();

    if (question == "") {
        message.textContent = "Please enter a question first.";
        return;
    }

    if (extraQuestionNames.indexOf(question) !== -1) {
        message.textContent = "This question already exists.";
        return;
    }

    extraQuestionNames.push(question);
    localStorage.setItem("extraQuestionsData", JSON.stringify(extraQuestionNames));

    addQuestionToForm(question);
    document.getElementById("newQuestion").value = "";
    message.textContent = "Question added to the form and saved.";
});

// Initialize the page
loadExtraQuestions();
applyRole();
updateDashboard();
