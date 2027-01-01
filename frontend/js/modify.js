const user_id = sessionStorage.getItem("user");
const task_id = sessionStorage.getItem("task_id");
const name = document.getElementById("name-entry");
const description = document.getElementById("description-entry");
const due_date = document.getElementById("due-date-entry");
const importance = document.getElementById("importance-entry");
const status_entry = document.getElementById("status-entry");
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

async function loadTask() {
    try {
        const response = await fetch("/api/load_task", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({id: task_id, user_id: user_id})
        });

        let data = await response.json();
        data = data.message;
        if (data==="none") {
            alert("This task doesn't exist anymore.");
            window.location.href = "../html/show.html";
            return;
        }
        name.value = data[2];
        description.value = data[3]==="none" ? "" : data[3];
        due_date.value = data[4]==="undefined" ? "" : data[4];
        importance.value = data[5];
        status_entry.value = data[6];
        project.value = data[7] || "";
    } catch (error) {
        console.log(error);
        alert("Couldn't reach the server");
    }
}

async function saveTask(event) {
    event.preventDefault();
    const button = event.submitter;
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Saving...";

    try {
        const response = await fetch("/api/modify_task", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                id: task_id,
                user_id: user_id,
                name: name.value.trim(),
                description: description.value.trim(),
                due_date: due_date.value,
                importance: importance.value,
                status: status_entry.value,
                project_id: project.value
            })
        });

        let data = await response.json();
        data = data.message;
        if (data==="missing") {
            alert("There's something missing.");
        } else if (data==="not_valid") {
            alert("The importance must be an integer from 0 to 10.");
        } else if (data==="anymore") {
            alert("This task doesn't exist anymore.");
            window.location.href = "../html/show.html";
        } else {
            alert("Task saved successfully.");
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

async function loadPage() {
    await loadProjects();
    await loadTask();
}

loadPage();
document.getElementById("modify-form").addEventListener("submit", saveTask);

document.getElementById("cancel").addEventListener("click", () => {
    window.location.href = "../html/show.html";
});
