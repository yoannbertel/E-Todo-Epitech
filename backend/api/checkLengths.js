module.exports = (res, body, correct_lengths) => {
    for (const [key, value] of Object.entries(correct_lengths)) {
        if ((body[key] !== undefined && body[key] !== "") && body[key].length > value) {
            res.status(400);
            res.send('{"msg": "Bad parameter"}');
            res.end();
            return false;
        }
    }

    return true;
}