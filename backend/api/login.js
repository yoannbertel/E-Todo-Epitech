const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const checkKeys = require("./checkKeys.js");

const parameters = ["email", "password"];

module.exports = (conn) => {
    return async (req, res) => {
        req.body ??= {};
        res.setHeader("Content-Type", "application/json");

        if (!checkKeys(res, req.body, parameters)) {
            return undefined;
        }

        const [results, field] = await conn.query("SELECT * FROM users WHERE email=?", [req.body["email"]]);
        if (results.length == 0 || !(await bcrypt.compare(req.body["password"], results[0]["password"]))) {
            res.status(401);
            res.send('{"msg": "Invalid Credentials"}');
            res.end();
            return undefined;
        }

        res.send(JSON.stringify({"token": jwt.sign({
            id: results[0]["id"],
            email: req.body["email"],
            password: req.body["password"]
        }, "Q8x84WyfdcbqqmxgPlw2vY05RcNp8xGk")}))
    }
}