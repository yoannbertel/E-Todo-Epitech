module.exports = (conn) => {
    return async (req, res) => {
        res.setHeader("Content-Type", "application/json");
        const [results, fields] = await conn.query("SELECT * FROM todos");
        res.send(JSON.stringify(results));
    }
}