const checkKeys = require("./checkKeys.js");
const checkLengths = require("./checkLengths.js");
const isAuth = require("./isAuth.js");

const parameters = ["title", "description", "due_time", "user_id", "status"];
const lengths = {"title":50, "description":500};

module.exports = (conn) => {
    return async (req, res) => {
        req.body ??= {};
        res.setHeader("Content-Type", "application/json");

        if (!checkKeys(res, req.body, parameters) || !checkLengths(res, req.body, lengths)) {
            return undefined;
        }

        let [results, field] = await conn.query("SELECT * FROM users WHERE id=?", [req.body["user_id"]]);
        if (results.length == 0) {
            res.status(404);
            res.send(JSON.stringify({"msg": `No user with id ${req.body["user_id"]} found`}));
            res.end();
            return undefined;
        }

        if (!(await isAuth(res, conn, req.headers.authorization, results[0]["id"]))) {
            return undefined;
        }

        // ^(\d*)-(\d{1,2})-(\d{1,2}) (\d{1,2}):(\d{1,2})$
        if ((new Date(req.body["due_time"])) == "Invalid Date") {
            res.status(400);
            res.send('{"msg": "Bad parameter"}');
            res.end();
            return undefined;
        }

        if (!(["not started", "todo", "in progress", "done"].some((x) => {return x == req.body["status"]}))) {
            res.status(400);
            res.send('{"msg": "Bad parameter"}');
            res.end();
            return undefined;
        }

        [results, fields] = await conn.query("INSERT INTO todos(title, description, due_time, user_id, status) VALUES (?, ?, ?, ?, ?)", [
            req.body["title"],
            req.body["description"],
            req.body["due_time"],
            req.body["user_id"],
            req.body["status"],
        ]);

        results = await conn.query("SELECT * FROM todos WHERE id=?", [results.insertId]);

        res.send(JSON.stringify(results[0][0]));
    }
}