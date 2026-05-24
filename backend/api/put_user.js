const bcrypt = require("bcryptjs");
const isAuth = require("./isAuth.js");
const checkLengths = require("./checkLengths.js")

const parameters = ["email", "password", "name", "firstname"]; // optional, checkKeys is never called
const lengths = {"email": 320, "password": 100, "name":50, "firstname":50};

module.exports = (conn) => {
    return async (req, res) => {
        req.body ??= {};
        res.setHeader("Content-Type", "application/json");

        if (!checkLengths(res, req.body, lengths)) {
            return undefined
        }

        let [results, fields] = await conn.query("SELECT * FROM users WHERE id=?", [req.params.id]);
        if (results.length === 0) {
            res.status(404);
            res.send('{"msg": "Not found"}');
            res.end();
            return undefined;
        }

        if (!(await isAuth(res, conn, req.headers.authorization, results[0]["id"]))) {
            return undefined;
        }
        
        const new_email = (req.body["email"] === undefined) ? results[0]["email"] : req.body["email"];
        const new_password = (req.body["password"] === undefined) ? results[0]["password"] : (await bcrypt.hash(req.body["password"], 10));
        const new_name = (req.body["name"] === undefined) ? results[0]["name"] : req.body["name"];
        const new_firstname = (req.body["firstname"] === undefined) ? results[0]["firstname"] : req.body["firstname"];

        await conn.query("UPDATE users SET email=?, password=?, name=?, firstname=? WHERE id=?", [new_email, new_password, new_name, new_firstname, req.params.id]);

        [results, fields] = await conn.query("SELECT * FROM users WHERE id=?", [req.params.id]);
        res.send(JSON.stringify(results[0]));
    }
}