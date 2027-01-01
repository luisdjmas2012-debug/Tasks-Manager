import initSqlJs from "sql.js";
import fs from "fs";
import { hash } from "bcrypt";

const db_path = "./data/database.db"
fs.mkdirSync("./data", { recursive: true });

export async function open_db() {
    const SQL = await initSqlJs();
    const db = new SQL.Database(fs.existsSync(db_path) ? fs.readFileSync(db_path) : undefined);
    db.run("PRAGMA foreign_keys = ON");
    
    return db;
}
export async function close_db(db) {
    const data = db.export();
    fs.writeFileSync(db_path, Buffer.from(data));
    db.close();
}

async function create_tables() {
    const db = await open_db();
    db.run(`
        CREATE TABLE IF NOT EXISTS Users(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL,
        password TEXT NOT NULL,
        recovery TEXT
        );

        CREATE TABLE IF NOT EXISTS Tasks(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        task_name TEXT NOT NULL,
        description TEXT DEFAULT 'none',
        due_date TEXT DEFAULT 'undefined',
        importance INTEGER DEFAULT 0 CHECK (importance BETWEEN 0 AND 10),
        status TEXT DEFAULT 'pending',

        FOREIGN KEY (user_id) REFERENCES Users(id)
        );

        CREATE TABLE IF NOT EXISTS Projects(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        due_date TEXT DEFAULT 'undefined',
        status TEXT DEFAULT 'pending',

        FOREIGN KEY (user_id) REFERENCES Users(id)
        );

        CREATE TABLE IF NOT EXISTS AssignedTasks(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_id INTEGER NOT NULL,
        task_id INTEGER NOT NULL,
        
        FOREIGN KEY (project_id) REFERENCES Projects(id),
        FOREIGN KEY (task_id) REFERENCES Tasks(id)
        );
    `);
    close_db(db)
}
create_tables();


export async function convert(password) {
    const hashed = await hash(password, 10);
    return hashed;
}