const user_id = sessionStorage.getItem("user");
const name = document.getElementById("name-entry");
const description = document.getElementById("description-entry");
const due_date = document.getElementById("due-date-entry");

if (!user_id) {
    window.location.href = "../index.html";
}

async function addProject(event) {
    event.preventDefault();
    const button = event.submitter;
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Creating project...";

    try {
        const response = await fetch("/api/add_project", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                user_id: user_id,
                name: name.value.trim(),
                description: description.value.trim(),
                due_date: due_date.value
            })
        });

        let data = await response.json();
        data = data.message;
        if (data==="missing") {
            alert("There's something missing.");
        } else {
            alert("Project created successfully.");
            window.location.href = "../html/projects.html";
        }
    } catch (error) {
        console.log(error);
        alert("Couldn't reach the server");
    } finally {
        button.disabled = false;
        button.textContent = text;
    }
}

document.getElementById("add-project-form").addEventListener("submit", addProject);

document.getElementById("cancel").addEventListener("click", () => {
    window.location.href = "../html/projects.html";
});
