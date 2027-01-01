// Go back
document.getElementById("go-back").addEventListener("click", () => {
    window.location.href = "../html/main.html";
});

// Get tasks
const user_id = sessionStorage.getItem("user");
const tasks_container = document.getElementById("tasks");

async function loadTasks() {
    try {
        const response = await fetch("/api/load_tasks", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({id: user_id})
        });

        let data = await response.json();
        data = data.message;
        tasks_container.innerHTML = "";
        if (data==="none") {
            const element = document.createElement("h2");
            element.textContent = "There are no tasks yet.";
            tasks_container.appendChild(element);
        } else {
            data.forEach(task => {
                const element = document.createElement("div");
                element.classList.add("task");
                
                const main = document.createElement("div");
                main.classList.add("info");

                const name = document.createElement("h3");
                name.textContent = task[2];
                const description = document.createElement("p");
                description.classList.add("description");
                description.textContent = task[3];
                const due_date = document.createElement("p");
                due_date.classList.add("due_date");
                due_date.textContent = task[4]==="undefined" ? "no date" : task[4];
                const importance = document.createElement("p");
                importance.classList.add("importance");
                importance.textContent = task[5];
                const is_done = document.createElement("p");
                is_done.classList.add(task[6]);
                is_done.textContent = task[6];

                const modify = document.createElement("button");
                modify.id = `Modify${task[0]}`;
                modify.innerHTML = '<i class="fa-solid fa-pencil"></i>';
                modify.addEventListener("click", () => modifyTask(task[0]));

                const Delete = document.createElement("button");
                Delete.id = `Delete${task[0]}`;
                Delete.innerHTML = '<i class="fa-solid fa-trash"></i>';
                Delete.addEventListener("click", () => deleteTask(task[0]));

                element.appendChild(name);
                element.appendChild(description);
                element.appendChild(due_date);
                element.appendChild(importance);
                element.appendChild(is_done);
                if (task[7]) {
                    const project = document.createElement("p");
                    project.classList.add("project");
                    project.textContent = task[7];
                    element.appendChild(project);
                }
                main.appendChild(element)
                main.appendChild(modify);
                main.appendChild(Delete);
                tasks_container.appendChild(main);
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
    loadTasks();
})

// Modify task
function modifyTask(task_id) {
    sessionStorage.setItem("task_id", task_id);
    window.location.href = "../html/modify.html";
}

// Delete task
async function deleteTask(task_id) {
    if (!confirm("Delete this task?")) return;

    try {
        const response = await fetch("/api/delete_task", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({id: task_id, user_id: user_id})
        });

        let data = await response.json();
        data = data.message;
        if (data==="anymore") {
            alert("This task doesn't exist anymore.");
        } 
        window.location.reload();
    } catch {
        alert("Couldn't reach the server.");
    }
}
