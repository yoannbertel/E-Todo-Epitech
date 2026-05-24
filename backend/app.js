(async () => {

require("dotenv").config();
const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const mysql = require("mysql2/promise");
const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE
});
const bcrypt = require("bcryptjs");
const cors = require("cors");

app.use(cors())

app.use(bodyParser.json());
app.use(function (error, req, res, next) {
    res.setHeader("Content-Type", "application/json");
    if (error instanceof SyntaxError) {
        res.status(400);
        res.end('{"msg": "Syntax error (most likely from invalid JSON)"}');
    } else {
        res.status(500)
        res.end('{"msg": "Internal server error');
    }
});


// user
app.post("/register", require("./api/register.js")(conn));
app.post("/login", require("./api/login.js")(conn));
app.get("/user", require("./api/get_user.js")(conn));

//app.get("/users", require("./api/get_users.js")(conn)); // do not reactivate this, not secure
app.get("/users/:id", require("./api/get_user_from_id.js")(conn)); // can take either id or email
app.put("/users/:id", require("./api/put_user.js")(conn));
app.delete("/users/:id", require("./api/delete_user.js")(conn));

// inbetween?
app.get("/user/todos", require("./api/get_user_todos.js")(conn));

// todos
app.get("/todos", require("./api/get_todos.js")(conn));
app.get("/todos/:id", require("./api/get_todo.js")(conn));
app.post("/todos", require("./api/post_todo.js")(conn));
app.put("/todos/:id", require("./api/put_todo.js")(conn));
app.delete("/todos/:id", require("./api/delete_todo.js")(conn));

app.listen(parseInt(process.env.PORT), () => {
    console.log("Listenig on port "+process.env.PORT);
});

})();