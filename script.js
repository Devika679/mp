
// Get HTML elements

const form = document.getElementById("predictionForm");

const patientTable = document.getElementById("patientTable");

const resultSection = document.getElementById("resultSection");

let patients = JSON.parse(
    localStorage.getItem("masldPatients") || "[]"
);


// Calculate BMI

function calculateBMI(weight, height) {

    const heightInMeters = height / 100;

    return weight / (heightInMeters * heightInMeters);
}


// Calculate demonstration risk score

function calculateRisk(patient) {

    let score = 0;

    // Age
    if (patient.age >= 45) {
        score += 5;
    }

    // BMI
    if (patient.bmi >= 25) {
        score += 10;
    }

    if (patient.bmi >= 30) {
        score += 5;
    }

    // Waist circumference
    if (
        (patient.gender === "Male" && patient.waist >= 90) ||
        (patient.gender === "Female" && patient.waist >= 80)
    ) {
        score += 10;
    }

    // Liver enzyme indicators
    if (
        (patient.gender === "Male" && patient.alt > 40) ||
        (patient.gender === "Female" && patient.alt > 35) ||
        (patient.gender === "Other" && patient.alt > 40)
    ) {
        score += 10;
    }

    if (patient.ast > 40) {
        score += 5;
    }

    if (
        (patient.gender === "Female" && patient.ggt > 40) ||
        (patient.gender !== "Female" && patient.ggt > 60)
    ) {
        score += 5;
    }

    // Cholesterol and triglycerides
    if (patient.triglycerides >= 150) {
        score += 10;
    }

    if (
        (patient.gender === "Male" && patient.hdl < 40) ||
        (patient.gender === "Female" && patient.hdl < 50)
    ) {
        score += 10;
    }

    // Medical history
    if (patient.hypertension === "Yes") {
        score += 10;
    }

    if (patient.diabetes === "Yes") {
        score += 15;
    }

    return Math.min(score, 100);
}


// Display prediction result

function showResult(patient) {

    const resultCard = document.getElementById("resultCard");

    const resultTitle = document.getElementById("resultTitle");

    const resultPercentage =
        document.getElementById("resultPercentage");

    const resultMessage =
        document.getElementById("resultMessage");

    const bmiResult = document.getElementById("bmiResult");

    resultSection.hidden = false;

    resultPercentage.textContent = patient.score + "%";

    bmiResult.textContent =
        "Patient BMI: " + patient.bmi.toFixed(2);

    resultCard.classList.remove("low", "high");

    if (patient.score < 30) {

        resultCard.classList.add("low");

        resultTitle.textContent = "Lower Indicator";

        resultMessage.textContent =
            "The demonstration score is relatively low. " +
            "This does not confirm that the liver is healthy.";

    } else {

        resultCard.classList.add("high");

        resultTitle.textContent = "Higher Indicator";

        resultMessage.textContent =
            "The demonstration score is elevated. " +
            "Medical evaluation is recommended.";
    }

    resultSection.scrollIntoView({
        behavior: "smooth"
    });
}


// Save patient details

function savePatient(patient) {

    patients.push(patient);

    localStorage.setItem(
        "masldPatients",
        JSON.stringify(patients)
    );

}


// Display all patient records

function displayPatients() {

    patientTable.textContent = "";

    patients.forEach((patient, index) => {

        const row = document.createElement("tr");

        const details = [
            patient.name,
            patient.age,
            patient.gender,
            patient.bmi.toFixed(2),
            patient.score + "%"
        ];

        details.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        // Indicator

        const indicatorCell = document.createElement("td");

        if (patient.score < 30) {

            indicatorCell.textContent = "Lower";

            indicatorCell.className = "low-text";

        } else {

            indicatorCell.textContent = "Higher";

            indicatorCell.className = "high-text";

        }

        row.appendChild(indicatorCell);


        // View details button

        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");

        viewButton.textContent = "View";

        viewButton.type = "button";

        viewButton.addEventListener("click", function () {

            alert(
                "PATIENT DETAILS\n\n" +
                "Name: " + patient.name +
                "\nAge: " + patient.age +
                "\nGender: " + patient.gender +
                "\nHeight: " + patient.height + " cm" +
                "\nWeight: " + patient.weight + " kg" +
                "\nBMI: " + patient.bmi.toFixed(2) +
                "\nWaist: " + patient.waist + " cm" +
                "\nALT: " + patient.alt +
                "\nAST: " + patient.ast +
                "\nGGT: " + patient.ggt +
                "\nTriglycerides: " + patient.triglycerides +
                "\nHDL: " + patient.hdl +
                "\nHypertension: " + patient.hypertension +
                "\nDiabetes: " + patient.diabetes +
                "\nDemo Score: " + patient.score + "%"
            );

        });

        actionCell.appendChild(viewButton);


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.type = "button";

        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {

            const confirmDelete = confirm(
                "Do you want to delete this patient?"
            );

            if (confirmDelete) {

                patients.splice(index, 1);

                localStorage.setItem(
                    "masldPatients",
                    JSON.stringify(patients)
                );

                displayPatients();

            }

        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        patientTable.appendChild(row);

    });


    updateDashboard();

}


// Update dashboard numbers

function updateDashboard() {

    const total = patients.length;

    const safe = patients.filter(
        patient => patient.score < 30
    ).length;

    const risk = total - safe;

    document.getElementById("totalPatients").textContent = total;

    document.getElementById("safePatients").textContent = safe;

    document.getElementById("riskPatients").textContent = risk;

}


// Handle form submission

form.addEventListener("submit", function(event) {

    event.preventDefault();


    // Get patient information

    const name = document.getElementById("name").value.trim();

    const age = Number(document.getElementById("age").value);

    const gender = document.getElementById("gender").value;

    const height = Number(document.getElementById("height").value);

    const weight = Number(document.getElementById("weight").value);

    const waist = Number(document.getElementById("waist").value);

    const alt = Number(document.getElementById("alt").value);

    const ast = Number(document.getElementById("ast").value);

    const ggt = Number(document.getElementById("ggt").value);

    const triglycerides =
        Number(document.getElementById("triglycerides").value);

    const hdl = Number(document.getElementById("hdl").value);

    const hypertension =
        document.getElementById("hypertension").value;

    const diabetes =
        document.getElementById("diabetes").value;


    // Check values

    if (
        !name ||
        !gender ||
        age <= 0 ||
        height <= 0 ||
        weight <= 0 ||
        waist <= 0 ||
        alt < 0 ||
        ast < 0 ||
        ggt < 0 ||
        triglycerides < 0 ||
        hdl < 0 ||
        !hypertension ||
        !diabetes
    ) {

        alert("Please enter valid patient details.");

        return;
    }


    // Create patient object

    const patient = {

        name,
        age,
        gender,
        height,
        weight,
        waist,
        alt,
        ast,
        ggt,
        triglycerides,
        hdl,
        hypertension,
        diabetes

    };


    // Calculate BMI

    patient.bmi = calculateBMI(weight, height);


    // Calculate demonstration score

    patient.score = calculateRisk(patient);


    // Save patient

    savePatient(patient);


    // Show result

    showResult(patient);


    // Update patient records

    displayPatients();


    // Clear form

    form.reset();

});


// Load existing patient records when opening website

displayPatients();
