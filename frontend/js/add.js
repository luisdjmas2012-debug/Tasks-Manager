const user_id = sessionStorage.getItem("user");
const name = document.getElementById("name-entry");
const description = document.getElementById("description-entry");
const due_date = document.getElementById("due-date-entry");
const importance = document.getElementById("importance-entry");
const project = document.getElementById("project-entry");

if (!user_id) {
    window.location.href = "../index.html";
}

async function loadProjects() {
    try {
        const response = await fetch("/api/projects_data", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({id: user_id})
        });

        let data = await response.json();
        data = data.message;
        if (data!=="none") {
            data.forEach(element => {
                const option = document.createElement("option");
                option.value = element[0];
                option.textContent = element[2];
                project.appendChild(option);
            });
        }
    } catch (error) {
        console.log(error);
        alert("Couldn't reach the server");
    }
}

async function addTask(event) {
    event.preventDefault();
    const button = event.submitter;
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Creating task...";

    try {
        const response = await fetch("/api/add_task", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                user_id: user_id,
                name: name.value.trim(),
                description: description.value.trim(),
                due_date: due_date.value,
                importance: importance.value,
                project_id: project.value
            })
        });

        let data = await response.json();
        data = data.message;
        if (data==="missing") {
            alert("There's something missing.");
        } else if (data==="not_valid") {
            alert("The importance must be an integer from 0 to 10.");
        } else {
            alert("Task created successfully.");
            window.location.href = "../html/show.html";
        }
    } catch (error) {
        console.log(error);
        alert("Couldn't reach the server");
    } finally {
        button.disabled = false;
        button.textContent = text;
    }
}

loadProjects();
document.getElementById("add-form").addEventListener("submit", addTask);

document.getElementById("cancel").addEventListener("click", () => {
    window.location.href = "../html/main.html";
});
