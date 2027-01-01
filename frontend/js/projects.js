document.getElementById("go-back").addEventListener("click", () => {
    window.location.href = "../html/main.html";
});

document.getElementById("new-project").addEventListener("click", () => {
    window.location.href = "../html/add-project.html";
});

const user_id = sessionStorage.getItem("user");
const projects_container = document.getElementById("projects");

async function loadProjects() {
    try {
        const response = await fetch("/api/load_projects", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({id: user_id})
        });

        let data = await response.json();
        data = data.message;
        projects_container.innerHTML = "";
        if (data==="none") {
            const element = document.createElement("h2");
            element.textContent = "There are no projects yet.";
            projects_container.appendChild(element);
        } else {
            data.forEach(project => {
                const element = document.createElement("div");
                element.classList.add("project");
                
                const main = document.createElement("div");
                main.classList.add("info");

                const name = document.createElement("h3");
                name.textContent = project[2];
                const description = document.createElement("p");
                description.classList.add("description");
                description.textContent = project[3];
                const due_date = document.createElement("p");
                due_date.classList.add("due_date");
                due_date.textContent = project[4]==="undefined" ? "no date" : project[4];
                const tasks_done = document.createElement("p");
                tasks_done.classList.add("tasks_done");
                tasks_done.textContent = `${project[7]}/${project[6]}`;
                const is_done = document.createElement("p");
                is_done.classList.add(project[5]);
                is_done.textContent = project[5];

                const modify = document.createElement("button");
                modify.id = `Modify${project[0]}`;
                modify.innerHTML = '<i class="fa-solid fa-pencil"></i>';
                modify.addEventListener("click", () => modifyProject(project[0]));

                const Delete = document.createElement("button");
                Delete.id = `Delete${project[0]}`;
                Delete.innerHTML = '<i class="fa-solid fa-trash"></i>';
                Delete.addEventListener("click", () => deleteProject(project[0]));

                element.appendChild(name);
                element.appendChild(description);
                element.appendChild(due_date);
                element.appendChild(tasks_done);
                element.appendChild(is_done);
                main.appendChild(element)
                main.appendChild(modify);
                main.appendChild(Delete);
                projects_container.appendChild(main);
            });
        }
    } catch (error) {
        console.log(error);
        alert("Couldn't reach the server");
    }
}

window.addEventListener("pageshow", () => {
    if (!user_id) {
        window.location.href = "../index.html";
        return;
    };
    loadProjects();
})

function modifyProject(project_id) {
    sessionStorage.setItem("project_id", project_id);
    window.location.href = "../html/modify-project.html";
}

async function deleteProject(project_id) {
    if (!confirm("Delete this project? Its tasks won't be deleted.")) return;

    try {
        const response = await fetch("/api/delete_project", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({id: project_id, user_id: user_id})
        });

        let data = await response.json();
        data = data.message;
        if (data==="anymore") {
            alert("This project doesn't exist anymore.");
        } 
        window.location.reload();
    } catch {
        alert("Couldn't reach the server.");
    }
}
