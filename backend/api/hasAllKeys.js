module.exports = (body, keys) => {
    let missing_keys = []
    for (let i=0; i<keys.length; i++) {
        if (body[keys[i]] === undefined) {
            missing_keys.push(keys[i]);
        }
    }
    return missing_keys;
}