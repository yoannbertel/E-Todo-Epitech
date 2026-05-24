module.exports = (res, body, keys) => {
    for (let i=0; i<keys.length; i++) {
        if (body[keys[i]] === undefined || body[keys[i]] === "") {
            res.status(400);
            res.send('{"msg": "Bad parameter"}');
            res.end();
            return false;
        }
    }

    return true;
}