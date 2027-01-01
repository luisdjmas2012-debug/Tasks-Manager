const form = document.getElementById("forgotten-form");
const email = document.getElementById("email");

async function sendEmail(event) {
    event.preventDefault();
    const button = event.submitter;
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Sending...";

    try {
        const response = await fetch("/api/forgotten", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ email: email.value.trim()})
        });

        let data = await response.json();
        data = data.message;
        if (data==="empty") {
            alert("You must write an email");
        } else if (data==="error") {
            alert("Couldn't send the email. Verify your email or wait some minutes before sending another one.");
        } else if (data===0) {
            alert("This email is not assigned to an account.");
        } else {
            sessionStorage.setItem("email", email.value.trim());
            window.location.href = "../html/forgotten-code.html";
        }
    } catch (error) {
        console.log(error);
        alert("Couldn't reach the server.");
    } finally {
        button.disabled = false;
        button.textContent = text;
    }
    
}

form.addEventListener("submit", sendEmail);
