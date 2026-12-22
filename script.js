
// ==========================================
// 1. MATHEMATICAL FUNCTIONS
// ==========================================

function add(a, b) {
    return a + b;
}

function subtract(a, b) {
    return a - b;
}

function multiply(a, b) {
    return a * b;
}

function divide(a, b) {
    return a / b;
}


// ==========================================
// 2. CREATE A FUNCTION THAT DECIDES WHICH
// MATHEMATICAL OPERATION TO PERFORM
// ==========================================

function operation(operator, a, b) {
    switch (operator) {
        case "+":
            return add(a, b);

        case "-":
            return subtract(a, b);

        case "*":
            return multiply(a, b);

        case "/":
            return divide(a, b);

        default:
            return null;
    }
}


// ==========================================
// 3. SELECT HTML ELEMENTS TO COMMUNICATE WITH
// ==========================================

const currentDisplay = document.querySelector("#current-display");
const previousDisplay = document.querySelector("#previous-display");
const buttons = document.querySelector(".buttons");


// ==========================================
// 4. CREATE CALCULATOR STATE
// ==========================================

let currentInput = "0";
let previousInput = null;
let operator = null;

let waitingForSecondOperand = false;
let justEvaluated = false;
let isError = false;


// ==========================================
// 5. UPDATE THE HTML DISPLAY
// ==========================================

function updateDisplay() {
    currentDisplay.textContent = currentInput;
}


// ==========================================
// 6. NUMBER INPUT FUNCTION
// ==========================================

function inputDigit(digit) {

    // If the calculator is showing an error, start fresh.
    if (isError) {
        clearCalculator();
    }

    // If waiting for the second number or starting after a result.
    if (waitingForSecondOperand || justEvaluated) {
        currentInput = digit;
        waitingForSecondOperand = false;
        justEvaluated = false;
    } else {

        // Limit the number of digits.
        if (currentInput.replace(".", "").length >= 15) {
            return;
        }

        // Append the digit to the existing input.
        currentInput =
            currentInput === "0" ? digit : currentInput + digit;
    }

    updateDisplay();
}


// ==========================================
// 7. CHOOSE OPERATOR FUNCTION
// ==========================================

function chooseOperator(nextOperator) {

    if (isError) return;

    // Handle consecutive operators.
    if (operator && waitingForSecondOperand) {
        operator = nextOperator;

        previousDisplay.textContent =
            `${previousInput} ${nextOperator}`;

        return;
    }

    // Handle chained calculations.
    if (previousInput !== null && operator !== null) {

        const result = calculate();

        if (result === null) return;

        currentInput = String(result);
    }

    previousInput = currentInput;
    operator = nextOperator;

    waitingForSecondOperand = true;
    justEvaluated = false;

    previousDisplay.textContent =
        `${previousInput} ${operator}`;

    updateDisplay();
}


// ==========================================
// 8. CALCULATION FUNCTION
// ==========================================

function calculate() {

    // Make sure we have two numbers and an operator.
    if (
        previousInput === null ||
        operator === null ||
        waitingForSecondOperand
    ) {
        return null;
    }

    const first = Number(previousInput);
    const second = Number(currentInput);

    // Handle division by zero.
    if (operator === "/" && second === 0) {
        showError();
        return null;
    }

    // Perform the selected mathematical operation.
    let result = operation(operator, first, second);

    if (!Number.isFinite(result)) {
        showError();
        return null;
    }

    // Reduce floating-point precision errors.
    result = Number(result.toPrecision(12));

    // Display the completed calculation.
    previousDisplay.textContent =
        `${previousInput} ${operator} ${currentInput} =`;

    currentInput = String(result);

    // Reset the first number and operator.
    previousInput = null;
    operator = null;

    waitingForSecondOperand = false;
    justEvaluated = true;

    updateDisplay();

    return result;
}


// ==========================================
// 9. HANDLE DIVISION BY ZERO
// ==========================================

function showError() {

    currentInput = "Nice try! 😏";

    previousInput = null;
    operator = null;

    waitingForSecondOperand = false;
    justEvaluated = true;
    isError = true;

    previousDisplay.textContent = "Cannot divide by zero";

    updateDisplay();
}


// ==========================================
// 10. DECIMAL INPUT FUNCTION
// ==========================================

function inputDecimal() {

    if (isError) {
        clearCalculator();
    }

    if (waitingForSecondOperand || justEvaluated) {

        currentInput = "0.";

        waitingForSecondOperand = false;
        justEvaluated = false;

    } else if (!currentInput.includes(".")) {

        // Prevent users from entering multiple decimal points.
        currentInput += ".";
    }

    updateDisplay();
}


// ==========================================
// 11. CLEAR CALCULATOR FUNCTION
// ==========================================

function clearCalculator() {

    // Reset all calculator state.
    currentInput = "0";
    previousInput = null;
    operator = null;

    waitingForSecondOperand = false;
    justEvaluated = false;
    isError = false;

    previousDisplay.textContent = "";

    updateDisplay();
}


// ==========================================
// 12. BACKSPACE FUNCTION
// ==========================================

function deleteDigit() {

    if (isError || justEvaluated) {
        clearCalculator();
        return;
    }

    if (waitingForSecondOperand) {
        return;
    }

    // Remove the last character.
    currentInput = currentInput.slice(0, -1);

    if (currentInput === "" || currentInput === "-") {
        currentInput = "0";
    }

    updateDisplay();
}


// ==========================================
// 13. CONNECT BUTTONS USING EVENT DELEGATION
// ==========================================

buttons.addEventListener("click", (event) => {

    const button = event.target;

    if (!button.matches("button")) return;

    if (button.dataset.number !== undefined) {
        inputDigit(button.dataset.number);
    }

    if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    }

    switch (button.dataset.action) {

        case "clear":
            clearCalculator();
            break;

        case "delete":
            deleteDigit();
            break;

        case "equals":
            calculate();
            break;

        case "decimal":
            inputDecimal();
            break;
    }
});


// ==========================================
// 14. ADD KEYBOARD SUPPORT
// ==========================================

document.addEventListener("keydown", (event) => {

    const key = event.key;

    if (/^[0-9]$/.test(key)) {
        inputDigit(key);
    }

    if (["+", "-", "*", "/"].includes(key)) {
        chooseOperator(key);
    }

    if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }

    if (key === ".") {
        inputDecimal();
    }

    if (key === "Backspace") {
        deleteDigit();
    }

    if (key === "Escape") {
        clearCalculator();
    }
});


// ==========================================
// 15. INITIALIZE CALCULATOR
// ==========================================

updateDisplay();
