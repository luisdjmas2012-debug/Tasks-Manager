// Showing passwords
const f_checkbox = document.getElementById("show"), f_icon = document.getElementById("eye");
const s_checkbox = document.getElementById("second-show"), s_icon = document.getElementById("second-eye");
const f_password = document.getElementById("password-entry"), s_password = document.getElementById("password-second-entry");

function updateFirstPassword() {
    f_icon.className = f_checkbox.checked ? "fa-solid fa-eye" : "fa-solid fa-eye-slash";
    f_password.type = f_checkbox.checked ? "text" : "password";
}

function updateSecondPassword() {
    s_icon.className = s_checkbox.checked ? "fa-solid fa-eye" : "fa-solid fa-eye-slash";
    s_password.type = s_checkbox.checked ? "text" : "password";
}

f_checkbox.addEventListener("change", updateFirstPassword);
s_checkbox.addEventListener("change", updateSecondPassword);

window.addEventListener("pageshow", () => {
    updateFirstPassword();
    updateSecondPassword();
});

// Getting data
const email = document.getElementById("email-entry");

async function createAccount(event) {
    event.preventDefault();
    const button = event.submitter;
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Creating account...";

    try {
        const response = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email.value.trim(), password1: f_password.value.trim(), password2: s_password.value.trim()})
        });
        
        let data = await response.json();
        data = data.message;

        if (data==="missing") {
            alert("There's something missing.");
        } else if (data==="not_valid") {
            alert("The passwords don't match");
        } else if (data==="exists") {
            alert("This user already exists");
        } else {
            alert("User created successfully.");
            window.location.href = "../index.html";
        }
    } catch (error) {
        console.log(error);
        alert("Couldn't reach the server.");
    } finally {
        button.disabled = false;
        button.textContent = text;
    }
}

const form = document.getElementById("register-form");
form.addEventListener("submit", createAccount);

// Block the actual page
const page = document.getElementById("actual-page");
page.addEventListener("click", (event) => {
    event.preventDefault();
});