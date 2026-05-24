const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// check if token is correct
// if given an user_id, it will check if it has the authorization of this user
module.exports = async (res, conn, auth, user_id) => {
    if (auth === undefined || !auth.startsWith("Bearer ")) {
        res.status(401);
        res.send('{"msg":"No token, authorization denied"}')
        res.end()
        return false;
    }

    const token = auth.split(" ")[1];
    const decoded_token = jwt.decode(token);
    if (decoded_token === null) {
        res.status(401);
        res.send('{"msg": "Token is not valid"}');
        res.end();
        return false;
    }
    user_id ??= decoded_token["id"];

    let [results, fields] = await conn.query("SELECT * FROM users WHERE id=?", [user_id]);

    if (!(results.length > 0 && results[0]["email"] === decoded_token["email"] && await bcrypt.compare(decoded_token["password"], results[0]["password"]))) {
        res.status(401);
        res.send('{"msg": "Token is not valid"}');
        res.end();
        return false;
    }

    return true;
}