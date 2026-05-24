const isAuth = require("./isAuth.js");

module.exports = (conn) => {
    return async (req, res) => {
        req.body ??= {};
        res.setHeader("Content-Type", "application/json");

        const [results, fields] = await conn.query("SELECT user_id FROM todos WHERE id=?", [req.params.id]);
        if (results.length == 0) {
            res.status(404);
            res.send(JSON.stringify({"msg": `No todo with id ${req.params.id} found`}));
            res.end();
            return undefined;
        }

        if (!(await isAuth(res, conn, req.headers.authorization, results[0]["user_id"]))) {
            return undefined;
        }

        await conn.query("DELETE FROM todos WHERE id=?", req.params.id);
        
        res.send(JSON.stringify({"msg": `Successfully deleted record number: ${req.params.id}`}));
    }
}