import express from "express";
import path from "path";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";
import crypto from "crypto";
import dotenv from "dotenv";
import * as db_operations from "./utils.js";

dotenv.config({ path: path.join(import.meta.dirname, "email_data.env")})

const app = express();
const frontend = path.join(import.meta.dirname, "../frontend");

app.use(express.json());
app.use(express.static(frontend));  

app.post("/api/login", async (req, res) => {
    const email = req.body.email;
    const password = req.body.password;
    if (!email || !password) {
        res.json({message: "missing"});
        return;
    } else {
        const db = await db_operations.open_db();
        const users = db.exec("SELECT * FROM Users");
        try {
            const user_info = users[0].values;
            for (let i=0; i<user_info.length; i++) {
                const user_data  = user_info[i]
                if (user_data[1]===email && await bcrypt.compare(password, user_data[2])) {
                    res.json({message: user_data[0]});
                    db.close()
                    return;
                }
            }
            db.close();
        } catch (error) {
            console.log(error)
            res.json({message: "empty"})
            db.close()
            return;
        }
    }
    res.json({ message: "not_valid" });
});

app.post("/api/register", async (req, res) => {
    const email = req.body.email;
    const password1 = req.body.password1;
    const password2 = req.body.password2;

    if (!email || !password1 || !password2) {
        res.json({message: "missing"});
        return;
    } else if (password1 !== password2) {
        res.json({message: "not_valid"});
        return;
    }
    const db = await db_operations.open_db();
    const existing = db.exec("SELECT * FROM Users where email=?", [email]);
    if (existing.length !== 0) {
        res.json({message: "exists"});
        db.close()
        return;
    }

    db.run("INSERT INTO Users (email, password) VALUES (?, ?)", [email, await db_operations.convert(password1)]);
    const result = db.exec("SELECT last_insert_rowid()");
    res.json({message: result[0].values[0][0]});
    db_operations.close_db(db)
});

app.post("/api/forgotten", async (req, res) => {
    const email = req.body.email;

    if (!email) {
        res.json({message: "empty"});
        return;
    }
    try {
        const code = crypto.randomBytes(6).toString("hex").toUpperCase();
        const db = await db_operations.open_db();
        db.run("UPDATE Users SET recovery=? WHERE email=?", [code, email]);
        const changes = db.getRowsModified();
        db_operations.close_db(db);
        if (changes===0) {
            res.json({message: 0});
            return;
        }

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL,
                pass: process.env.EMAIL_PASSWORD
            }
        });
        await transporter.sendMail({
            from: process.env.EMAIL,
            to: email,
            subject: "Recovery code",
            html: `Your recovery code is <strong>${code}</strong>. Don't share this code with anyone. Write it in the recovery page.`
        });
        res.json({message: changes});
    } catch (error) {
        console.log(error)
        res.json({message: "error"})
    }
});

app.post("/api/forgotten-code", async (req, res) => {
    const code = req.body.code;
    const email = req.body.email;

    if (!code) {
        res.json({message: "missing"});
        return;
    } 
    const db = await db_operations.open_db();
    const result = db.exec("SELECT recovery FROM Users WHERE email=?", [email || ""]);
    db.close();
    if (result.length!==0 && code===result[0].values[0][0]) {
        res.json({message: true});
    } else {
        res.json({message: false});
    }
});

app.post("/api/new-password", async (req, res) => {
    const email = req.body.email;
    const code = req.body.code;
    const password1 = req.body.password1;
    const password2 = req.body.password2;

    if (!email || !code || !password1 || !password2) {
        res.json({message: "missing"});
        return;
    } else if (password1!==password2){
        res.json({message: "not_valid"});
        return;
    }

    const db = await db_operations.open_db();
    db.run("UPDATE Users SET password=?, recovery=NULL WHERE email=? AND recovery=?", [await db_operations.convert(password1), email, code]);
    const changes = db.getRowsModified();
    db_operations.close_db(db);
    res.json({message: changes === 0 ? "wrong_code" : "done"});
});

app.post("/api/tasks_data", async (req, res) => {
    const id = req.body.id;

    const db = await db_operations.open_db();
    let tasks = db.exec("SELECT * FROM Tasks WHERE user_id=?", [id]);
    try {
        tasks = tasks[0].values;
        res.json({message: tasks});
    } catch (error) {
        res.json({message: "none"});
    }
    db.close();
});

app.post("/api/projects_data", async (req, res) => {
    const id = req.body.id;

    const db = await db_operations.open_db();
    let projects = db.exec("SELECT * FROM Projects WHERE user_id=?", [id]);
    try {
        projects = projects[0].values;
        res.json({message: projects});
    } catch (error) {
        res.json({message: "none"});
    }
    db.close();
});

app.post("/api/load_tasks", async (req, res) => {
    const id = req.body.id;

    const db = await db_operations.open_db();
    let tasks = db.exec(`
        SELECT Tasks.*, Projects.name FROM Tasks
        LEFT JOIN AssignedTasks ON AssignedTasks.task_id = Tasks.id
        LEFT JOIN Projects ON Projects.id = AssignedTasks.project_id
        WHERE Tasks.user_id=?
    `, [id]);
    try {
        tasks = tasks[0].values;
        res.json({message: tasks});
    } catch {
        res.json({message: "none"});
    }
    db.close();
});

app.post("/api/delete_task", async (req, res) => {
    const id = req.body.id;
    const user_id = req.body.user_id;

    const db = await db_operations.open_db();
    db.run("DELETE FROM AssignedTasks WHERE task_id IN (SELECT id FROM Tasks WHERE id=? AND user_id=?)", [id, user_id]);
    db.run("DELETE FROM Tasks WHERE id=? AND user_id=?", [id, user_id]);
    const changes = db.getRowsModified();
    if (changes===0) {
        res.json({message: "anymore"});
    } else {
        res.json({message: "done"});
    }
    db_operations.close_db(db);
})

function valid_importance(importance) {
    return Number.isInteger(importance) && importance >= 0 && importance <= 10;
}

function valid_status(status) {
    return status==="done" || status==="pending";
}

function assign_project(db, task_id, project_id, user_id) {
    db.run("DELETE FROM AssignedTasks WHERE task_id=?", [task_id]);
    if (project_id) {
        db.run("INSERT INTO AssignedTasks (project_id, task_id) SELECT id, ? FROM Projects WHERE id=? AND user_id=?", [task_id, project_id, user_id]);
    }
}

app.post("/api/add_task", async (req, res) => {
    const user_id = req.body.user_id;
    const name = req.body.name;
    const description = req.body.description || "none";
    const due_date = req.body.due_date || "undefined";
    const importance = req.body.importance;
    const project_id = req.body.project_id;

    if (!user_id || !name || importance==="") {
        res.json({message: "missing"});
        return;
    } else if (!valid_importance(Number(importance))) {
        res.json({message: "not_valid"});
        return;
    }

    const db = await db_operations.open_db();
    db.run("INSERT INTO Tasks (user_id, task_name, description, due_date, importance) VALUES (?, ?, ?, ?, ?)", [user_id, name, description, due_date, Number(importance)]);
    const result = db.exec("SELECT last_insert_rowid()");
    assign_project(db, result[0].values[0][0], project_id, user_id);
    db_operations.close_db(db);
    res.json({message: "done"});
});

app.post("/api/load_task", async (req, res) => {
    const id = req.body.id;
    const user_id = req.body.user_id;

    const db = await db_operations.open_db();
    const task = db.exec(`
        SELECT Tasks.*, AssignedTasks.project_id FROM Tasks
        LEFT JOIN AssignedTasks ON AssignedTasks.task_id = Tasks.id
        WHERE Tasks.id=? AND Tasks.user_id=?
    `, [id, user_id]);
    db.close();
    res.json({message: task.length===0 ? "none" : task[0].values[0]});
});

app.post("/api/modify_task", async (req, res) => {
    const id = req.body.id;
    const user_id = req.body.user_id;
    const name = req.body.name;
    const description = req.body.description || "none";
    const due_date = req.body.due_date || "undefined";
    const importance = req.body.importance;
    const status = req.body.status;
    const project_id = req.body.project_id;

    if (!id || !user_id || !name || importance==="") {
        res.json({message: "missing"});
        return;
    } else if (!valid_importance(Number(importance)) || !valid_status(status)) {
        res.json({message: "not_valid"});
        return;
    }

    const db = await db_operations.open_db();
    db.run("UPDATE Tasks SET task_name=?, description=?, due_date=?, importance=?, status=? WHERE id=? AND user_id=?", [name, description, due_date, Number(importance), status, id, user_id]);
    const changes = db.getRowsModified();
    if (changes===0) {
        db.close();
        res.json({message: "anymore"});
        return;
    }
    assign_project(db, id, project_id, user_id);
    db_operations.close_db(db);
    res.json({message: "done"});
});

app.post("/api/load_projects", async (req, res) => {
    const id = req.body.id;

    const db = await db_operations.open_db();
    const projects = db.exec(`
        SELECT Projects.*, COUNT(Tasks.id), COUNT(CASE WHEN Tasks.status='done' THEN 1 END) FROM Projects
        LEFT JOIN AssignedTasks ON AssignedTasks.project_id = Projects.id
        LEFT JOIN Tasks ON Tasks.id = AssignedTasks.task_id
        WHERE Projects.user_id=?
        GROUP BY Projects.id
    `, [id]);
    db.close();
    res.json({message: projects.length===0 ? "none" : projects[0].values});
});

app.post("/api/add_project", async (req, res) => {
    const user_id = req.body.user_id;
    const name = req.body.name;
    const description = req.body.description || "none";
    const due_date = req.body.due_date || "undefined";

    if (!user_id || !name) {
        res.json({message: "missing"});
        return;
    }

    const db = await db_operations.open_db();
    db.run("INSERT INTO Projects (user_id, name, description, due_date) VALUES (?, ?, ?, ?)", [user_id, name, description, due_date]);
    db_operations.close_db(db);
    res.json({message: "done"});
});

app.post("/api/load_project", async (req, res) => {
    const id = req.body.id;
    const user_id = req.body.user_id;

    const db = await db_operations.open_db();
    const project = db.exec("SELECT * FROM Projects WHERE id=? AND user_id=?", [id, user_id]);
    db.close();
    res.json({message: project.length===0 ? "none" : project[0].values[0]});
});

app.post("/api/modify_project", async (req, res) => {
    const id = req.body.id;
    const user_id = req.body.user_id;
    const name = req.body.name;
    const description = req.body.description || "none";
    const due_date = req.body.due_date || "undefined";
    const status = req.body.status;

    if (!id || !user_id || !name) {
        res.json({message: "missing"});
        return;
    } else if (!valid_status(status)) {
        res.json({message: "not_valid"});
        return;
    }

    const db = await db_operations.open_db();
    db.run("UPDATE Projects SET name=?, description=?, due_date=?, status=? WHERE id=? AND user_id=?", [name, description, due_date, status, id, user_id]);
    const changes = db.getRowsModified();
    db_operations.close_db(db);
    res.json({message: changes===0 ? "anymore" : "done"});
});

app.post("/api/delete_project", async (req, res) => {
    const id = req.body.id;
    const user_id = req.body.user_id;

    const db = await db_operations.open_db();
    db.run("DELETE FROM AssignedTasks WHERE project_id IN (SELECT id FROM Projects WHERE id=? AND user_id=?)", [id, user_id]);
    db.run("DELETE FROM Projects WHERE id=? AND user_id=?", [id, user_id]);
    const changes = db.getRowsModified();
    db_operations.close_db(db);
    res.json({message: changes===0 ? "anymore" : "done"});
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Open http://localhost:"+port));
