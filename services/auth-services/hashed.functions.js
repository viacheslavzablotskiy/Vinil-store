const { hash, genSalt, compare } = require('bcrypt');

async function getHashedPassword(password) {
    const salt = await genSalt(10);
    const hashed = await hash(password, salt);
    return hashed;
}

async function comparePasswords(password, hashedPassword) {
    return compare(password, hashedPassword);
}

module.exports = { getHashedPassword, comparePasswords };
