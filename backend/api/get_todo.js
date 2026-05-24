const isAuth = require("./isAuth.js");

module.exports = (conn) => {
    return async (req, res) => {
        res.setHeader("Content-Type", "application/json");

        const [results, field] = await conn.query("SELECT * FROM todos WHERE id=?", [req.params.id]);
        if (results.length == 0) {
            res.status(404);
            res.send('{"msg": "Not found"}');
            res.end();
            return undefined;
        }

        if (!(await isAuth(res, conn, req.headers.authorization, results[0]["user_id"]))) {
            return undefined;
        }

        res.send(JSON.stringify(results[0]));
    }
}