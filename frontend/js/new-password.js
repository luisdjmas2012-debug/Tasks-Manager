// Showing passwords
const email = sessionStorage.getItem("email");
const code = sessionStorage.getItem("code");

const first_password = document.getElementById("password-entry"), second_password = document.getElementById("password-second-entry");
const first_checkbox = document.getElementById("show"), second_checkbox = document.getElementById("second-show");
const first_icon = document.getElementById("eye"), second_icon = document.getElementById("second-eye");
const label = document.getElementById("email")

function updateFirstPassword() {
    first_icon.className = first_checkbox.checked ? "fa-solid fa-eye" : "fa-solid fa-eye-slash";
    first_password.type = first_checkbox.checked ? "text" : "password";
}

function updateSecondPassword() {
    second_icon.className = second_checkbox.checked ? "fa-solid fa-eye" : "fa-solid fa-eye-slash";
    second_password.type = second_checkbox.checked ? "text" : "password";
}

first_checkbox.addEventListener("change", updateFirstPassword);
second_checkbox.addEventListener("change", updateSecondPassword);

window.addEventListener("pageshow", () => {
    label.textContent = email;
    updateFirstPassword();
    updateSecondPassword();
});

// Getting data
async function setPassword(event) {
    event.preventDefault();
    const button = event.submitter;
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Saving...";

    try {
        const response = await fetch("/api/new-password", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({email: email, code: code, password1: first_password.value.trim(), password2: second_password.value.trim()})
        });

        let data = await response.json();
        data = data.message;
        if (data==="missing") {
            alert("There's something missing");
        } else if (data==="not_valid") {
            alert("The passwords don't match.");
        } else if (data==="wrong_code") {
            alert("The code is no longer valid. Ask for a new one.");
            window.location.href = "../html/forgotten.html";
        } else {
            sessionStorage.clear();
            alert("The new password has been set successfully.");
            window.location.href = "../index.html";
        }
    } catch (error) {
        console.log(error)
        alert("Couldn't reach the server");
    } finally {
        button.disabled = false;
        button.textContent = text;
    }
}

const form = document.getElementById("new-password-form");
form.addEventListener("submit", setPassword);