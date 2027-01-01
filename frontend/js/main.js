const user_id = sessionStorage.getItem("user");
const tasks_done = document.getElementById("done-tasks");
const tasks_pending = document.getElementById("pending-tasks");
const finished_projects = document.getElementById("finished-projects");
const ongoing_projects = document.getElementById("ongoing-projects");
const total_tasks = document.getElementById("total-tasks");
const total_projects = document.getElementById("total-projects");

async function getTasksData() {
    try {
        const response = await fetch("/api/tasks_data", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({id: user_id})
        });

        let data = await response.json();
        data = data.message;
        if (data==="none") {
            tasks_done.textContent = 0;
            tasks_pending.textContent = 0;
            total_tasks.textContent = 0;
        } else {
            let d_t = 0;
            let p_t = 0;
            for (let i=0; i<data.length; i++) {
                const task = data[i];
                task[6] === "done" ? d_t++ : p_t++;
            }
            total_tasks.textContent = d_t + p_t;
            tasks_done.textContent = `${d_t} (${Math.round(d_t / data.length * 100)}%)`;
            tasks_pending.textContent = `${p_t} (${Math.round(p_t / data.length * 100)}%)`;
        }
    } catch (error) {
        console.log(error);
        alert("Couldn't reach the server");
    }
}

async function getProjectsData() {
    try {
        const response = await fetch("/api/projects_data", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({id: user_id})
        });

        let data = await response.json();
        data = data.message;
        if (data==="none") {
            finished_projects.textContent = 0;
            ongoing_projects.textContent = 0;
            total_projects.textContent = 0;
        } else {
            let f_p = 0;
            let o_p = 0;
            for (let i=0; i<data.length; i++) {
                const project = data[i]
                project[5] === "done" ? f_p++ : o_p++;
            }
            total_projects.textContent = f_p + o_p;
            finished_projects.textContent = `${f_p} (${Math.round(f_p / data.length * 100)}%)`;
            ongoing_projects.textContent = `${o_p} (${Math.round(o_p / data.length * 100)}%)`;  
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
    }
    getTasksData();
    getProjectsData();
});

document.getElementById("logout").addEventListener("click", () => {
    sessionStorage.clear();
    window.location.href = "../index.html";
});

document.getElementById("projects").addEventListener("click", () => {
    window.location.href = "../html/projects.html";
});

document.getElementById("show").addEventListener("click", () => {
    window.location.href = "../html/show.html";
});

document.getElementById("add").addEventListener("click", () => {
    window.location.href = "../html/add.html";
});