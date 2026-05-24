const isAuth = require("./isAuth.js");

module.exports = (conn) => {
    return async (req, res) => {
        req.body ??= {};
        res.setHeader("Content-Type", "application/json");

        const [results, fields] = await conn.query("SELECT * FROM users WHERE id=? OR email=?", [req.params.id, req.params.id]);
        if (results.length == 0) {
            res.status(404);
            res.send('{"msg": "Not found"}');
            res.end();
            return undefined;
        }

        if (!(await isAuth(res, conn, req.headers.authorization, results[0]["id"]))) {
            return undefined;
        }

        res.send(JSON.stringify(results[0]));
    }
}