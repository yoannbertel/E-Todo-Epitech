const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const checkKeys = require("./checkKeys.js");
const checkLengths = require("./checkLengths.js");

const parameters = ["email", "password", "name", "firstname"];
const lengths = {"email": 320, "password": 100, "name":50, "firstname":50};

module.exports = (conn) => {
    return async (req, res) => {
        req.body ??= {};
        res.setHeader("Content-Type", "application/json");

        if (!checkKeys(res, req.body, parameters) || !checkLengths(res, req.body, lengths)) {
            return undefined;
        }

        let [results, fields] = await conn.query("SELECT * FROM users WHERE email=?", [req.body["email"]]);
        console.log(results);
        if (results.length > 0) {
            res.status(403);
            res.send('{"msg": "Account already exists"}');
            res.end();
            return undefined;
        }

        [results, fields] = await conn.query("INSERT INTO users(email, password, name, firstname) VALUES (?, ?, ?, ?)", [
            req.body["email"],
            await bcrypt.hash(req.body["password"], 10), // save hashed password for security
            req.body["name"],
            req.body["firstname"]
        ]);
        
        res.send(JSON.stringify({"token": jwt.sign({
            id: results.insertId,
            email: req.body["email"],
            password: req.body["password"]
        }, "Q8x84WyfdcbqqmxgPlw2vY05RcNp8xGk")}))
    }
}