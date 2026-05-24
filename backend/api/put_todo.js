const checkLengths = require("./checkLengths.js");
const isAuth = require("./isAuth.js");

const parameters = [""]; // optional, checkKeys is never called
const lengths = {"title": 50, "description": 500}

module.exports = (conn) => {
    return async (req, res) => {
        req.body ??= {};
        res.setHeader("Content-Type", "application/json");

        if (!checkLengths(res, req.body, lengths)) {
            return undefined;
        }

        let [results, fields] = await conn.query("SELECT * FROM todos WHERE id=?", [req.params.id]);
        if (results.length == 0) {
            res.status(404);
            res.send('{"msg": "Not found"}');
            res.end();
            return undefined;
        }

        if (!(await isAuth(res, conn, req.headers.authorization, results[0]["user_id"]))) {
            return undefined;
        }

        // if value is undefined, set current value instead (logical nullish operator)
        req.body["title"] ??= results[0]["title"];
        req.body["description"] ??= results[0]["description"];
        req.body["due_time"] ??= results[0]["due_time"];
        req.body["user_id"] ??= results[0]["user_id"];
        req.body["status"] ??= results[0]["status"];
        
        if ((new Date(req.body["due_time"])) == "Invalid Date") {
            res.status(400);
            res.send('{"msg": "Bad parameter"}');
            console.log(req.body["due_time"]);
            res.end();
            return undefined;
        }

        if (!(["not started", "todo", "in progress", "done"].some((x) => {return x == req.body["status"]}))) {
            res.status(400);
            res.send('{"msg": "Bad parameter"}');
            res.end();
            return undefined;
        }

        [results, fields] = await conn.query("UPDATE todos SET title=?, description=?, due_time=?, user_id=?, status=? WHERE id=?", [
            req.body["title"],
            req.body["description"],
            req.body["due_time"],
            req.body["user_id"],
            req.body["status"],
            req.params.id
        ]);

        [results, fields] = await conn.query("SELECT * FROM todos WHERE id=?", [req.params.id]);

        res.send(JSON.stringify(results[0]));
    }
}