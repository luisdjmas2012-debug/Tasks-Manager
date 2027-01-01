const code = document.getElementById("recovery-code");
const form = document.getElementById("code-form");
const email = sessionStorage.getItem("email");

async function checkCode(event) {
    event.preventDefault();
    const button = event.submitter;
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Checking...";

    try {
        const response = await fetch("/api/forgotten-code", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({code: code.value.trim(), email: email})
        });

        let data = await response.json();
        data = data.message;
        if (data==="missing") {
            alert("Type the code.");
        } else if (data===false) {
            alert("The code is incorrect. Try again");
        } else {
            sessionStorage.setItem("code", code.value.trim());
            window.location.href = "../html/new-password.html";
        }
    } catch (error) {
        console.log(error);
        alert("Couldn't reach the server");
    } finally {
        button.disabled = false;
        button.textContent = text;
    }
}

form.addEventListener("submit", checkCode);