//Showing password
const checkbox = document.getElementById("show");
const icon = document.getElementById("eye");
const password = document.getElementById("password-entry");

function updatePassword() {
    icon.className = checkbox.checked ? "fa-solid fa-eye" : "fa-solid fa-eye-slash";
    password.type = checkbox.checked ? "text" : "password";
}

checkbox.addEventListener("change", updatePassword);

window.addEventListener("pageshow", updatePassword);

// Getting data
const email = document.getElementById("email-entry");


async function signIn(event) {
    event.preventDefault();
    const button = event.submitter;
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Signing in...";

    try {
        const response = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email.value.trim(), password: password.value.trim() })
        });

        let data = await response.json();
        data = data.message;
        if (data==="missing") {
            alert("There's something missing.");
        } else if (data==="not_valid") {
            alert("The email or the password is wrong.");
        } else if (data==="empty") {
            alert("There're no accounts right now. Create one yourself.");
        } else {
            sessionStorage.setItem("user", data);
            window.location.href = "html/main.html";
        }
    } catch(error) {
        console.log(error);
        alert("Couldn't reach the server.");
    } finally {
        button.disabled = false;
        button.textContent = text;
    }
}

const form = document.getElementById("login-form");
form.addEventListener("submit", signIn);

// I forgot my password
const forgotten = document.getElementById("password-forgotten")
forgotten.addEventListener("click", () => { window.location.href = "html/forgotten.html"});

// Block the actual page
const page = document.getElementById("actual-page");
page.addEventListener("click", (event) => {
    event.preventDefault();
});