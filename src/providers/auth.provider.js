const HttpError = require('../services/error-service/error.instance');
const {
    comparePasswords,
    getHashedPassword,
} = require('../services/auth-services/hashed.functions');
const {
    generateAccessToken,
    generateRefreshToken,
} = require('../services/auth-services/token.functions');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../repository/file.function');
const { v4: uuidv4 } = require('uuid');

exports.login = async function (email, password) {
    const database = await readDataFromFile();

    const currentUser = database.users.find((user) => user.email === email);

    if (!currentUser) {
        throw new HttpError(`User with email '${email}' does not exist`, 400);
    }
    const isMatch = await comparePasswords(password, currentUser.password);
    if (!isMatch) {
        throw new HttpError(`Failed login attempt for email: ${email}`, 400);
    }

    const [accessToken, refreshToken] = await Promise.all([
        generateAccessToken({
            id: currentUser.id,
            email: currentUser.email,
        }),
        generateRefreshToken({
            id: currentUser.id,
            email: currentUser.email,
        }),
    ]);

    return {
        user: {
            firstname: currentUser.firstname,
            lastname: currentUser.lastname,
            email: currentUser.email,
        },
        accessToken: accessToken,
        refreshToken: refreshToken,
    };
};

exports.registration = async function (firstname, lastname, email, password) {
    const database = await readDataFromFile();

    if (database.users.some((user) => user.email === email)) {
        return nextFunction(
            new HttpError(`User with this email '${email}' already exists`, 400)
        );
    }

    const hashedPassword = await getHashedPassword(password);
    const newUser = {
        id: uuidv4(),
        firstname: firstname,
        lastname: lastname,
        email: email,
        password: hashedPassword,
    };

    database.users.push(newUser);

    await writeDataInFile(database);
    return newUser;
};
