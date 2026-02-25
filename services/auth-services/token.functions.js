const jwtToken = require('jsonwebtoken');
const { config } = require('dotenv');
config();

const jwtSecret = process.env.JWT_SECRET || '';
const jwtExpircesIn = process.env.JWT_EXPIRES_IN || '1d';
const refreshJwtExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

function generateAccessToken(user) {
    const token = jwtToken.sign({ id: user.id, email: user.email }, jwtSecret, {
        expiresIn: jwtExpircesIn,
    });
    return token;
}

function generateRefreshToken(user) {
    const token = jwtToken.sign({ id: user.id, email: user.email }, jwtSecret, {
        expiresIn: refreshJwtExpiresIn,
    });
    return token;
}

function verifyToken(token) {
    const userData = jwtToken.verify(token, jwtSecret);
    return userData;
}

module.exports = { generateAccessToken, generateRefreshToken, verifyToken };
