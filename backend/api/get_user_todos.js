const isAuth = require("./isAuth.js");
const jwt = require("jsonwebtoken");

module.exports = (conn) => {
    return async (req, res) => {
        res.setHeader("Content-Type", "application/json");

        if (!(await isAuth(res, conn, req.headers.authorization))) {
            return undefined;
        }

        const decoded_token = jwt.decode(req.headers.authorization.split(" ")[1]);
        const [results, fields] = await conn.query("SELECT * FROM todos WHERE user_id=?", [decoded_token["id"]]);

        res.send(JSON.stringify(results));
    }
}