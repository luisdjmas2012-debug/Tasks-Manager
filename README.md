# Tasks Manager

A web app to organize your tasks and group them into projects. It's my first project with a backend: I made it to learn how a page, a server and a database work together.

## What you can do

- Create an account and log in.
- Recover your password with a code sent to your email.
- Create, modify and delete tasks, with a description, due date, importance (0 to 10) and status.
- Group your tasks into projects and see how many are done in each one.
- See what percentage of your tasks and projects you've finished.

## Made with

- **Frontend:** HTML, CSS and JavaScript, without frameworks
- **Backend:** Node.js and Express
- **Database:** SQLite, with sql.js
- **Passwords:** saved as hashes with bcrypt
- **Emails:** Nodemailer with Gmail

## How to run it

You need [Node.js](https://nodejs.org) 20.11 or newer.

1. Download the project and install its packages:

   ```
   git clone https://github.com/luisdjmas2012-debug/Tasks-Manager.git
   cd Tasks-Manager/backend
   npm install
   ```

2. Start the server. Do it from the `backend` folder:

   ```
   npm start
   ```

3. Open http://localhost:3000 and create an account.

The database is created by itself the first time you start the server.

### Recovery emails (optional)

Everything else works without this. To send the recovery codes, create a file called `email_data.env` inside `backend`:

```
EMAIL=your_email@gmail.com
EMAIL_PASSWORD=your_gmail_app_password
PORT=3000
```

`EMAIL_PASSWORD` must be a Gmail [app password](https://support.google.com/accounts/answer/185833), not your normal password. Restart the server after creating the file.

## How it's organized

```
backend/
  server.js    The server and its endpoints
  utils.js     The database and the password hashing
frontend/
  index.html   The login page
  html/        The other pages
  css/         One stylesheet per page, plus the colors and fonts
  js/          One script per page
  fonts/
```

## Limitations

This is a learning project, so don't use it with real people's data:

- It doesn't have real sessions. The server trusts the user id that the browser sends.
- The recovery codes don't expire, and there's no limit of attempts.

## Credits

I made this project with the help of Claude, an AI assistant, which did the design (CSS), part of the code and the bug checking.

The fonts are [Roboto Condensed](https://fonts.google.com/specimen/Roboto+Condensed) and [Metal Mania](https://fonts.google.com/specimen/Metal+Mania), and the icons are from [Font Awesome](https://fontawesome.com).
