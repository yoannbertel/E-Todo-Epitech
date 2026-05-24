// do not use
// it's not protected at all

module.exports = (conn) => {
    return async (req, res) => {
        const [results, fields] = await conn.query("SELECT id,email,name,firstname,created_at FROM users");
        res.setHeader("Content-Type", "application/json");
        res.send(JSON.stringify(results));
    }
}