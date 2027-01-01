const user_id = sessionStorage.getItem("user");
const project_id = sessionStorage.getItem("project_id");
const name = document.getElementById("name-entry");
const description = document.getElementById("description-entry");
const due_date = document.getElementById("due-date-entry");
const status_entry = document.getElementById("status-entry");

if (!user_id) {
    window.location.href = "../index.html";
}

async function loadProject() {
    try {
        const response = await fetch("/api/load_project", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({id: project_id, user_id: user_id})
        });

        let data = await response.json();
        data = data.message;
        if (data==="none") {
            alert("This project doesn't exist anymore.");
            window.location.href = "../html/projects.html";
            return;
        }
        name.value = data[2];
        description.value = data[3]==="none" ? "" : data[3];
        due_date.value = data[4]==="undefined" ? "" : data[4];
        status_entry.value = data[5];
    } catch (error) {
        console.log(error);
        alert("Couldn't reach the server");
    }
}

async function saveProject(event) {
    event.preventDefault();
    const button = event.submitter;
    const text = button.textContent;
    button.disabled = true;
    button.textContent = "Saving...";

    try {
        const response = await fetch("/api/modify_project", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                id: project_id,
                user_id: user_id,
                name: name.value.trim(),
                description: description.value.trim(),
                due_date: due_date.value,
                status: status_entry.value
            })
        });

        let data = await response.json();
        data = data.message;
        if (data==="missing") {
            alert("There's something missing.");
        } else if (data==="not_valid") {
            alert("The status isn't valid.");
        } else if (data==="anymore") {
            alert("This project doesn't exist anymore.");
            window.location.href = "../html/projects.html";
        } else {
            alert("Project saved successfully.");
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

loadProject();
document.getElementById("modify-project-form").addEventListener("submit", saveProject);

document.getElementById("cancel").addEventListener("click", () => {
    window.location.href = "../html/projects.html";
});
