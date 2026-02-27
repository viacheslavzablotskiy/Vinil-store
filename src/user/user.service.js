const HttpError = require('../services/error-service/error.instance');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../repository/file.function');
const emitter = require('../services/email-services/event.email');

const emailChannelName = process.env.EMAIL_CHANNEL_NAME || 'profileUpdated';

exports.getUserProfile = async function (userId) {
    const database = await readDataFromFile();
    const currentUser = database.users.find((user) => user.id === userId);
    if (!currentUser) {
        throw new HttpError(`User with id '${userId}' does not exist`);
    }

    return currentUser;
};

exports.getProfileOne = async function (userId) {
    const database = await readDataFromFile();

    const currentUser = database.users.find((user) => {
        return user.id === userId;
    });

    if (!currentUser) {
        throw new HttpError(`User with this ${userId} does not exist`, 400);
    }

    return currentUser;
};

exports.updateMyProfiles = async function (firstname, lastname, userId) {
    const database = await readDataFromFile();
    const currentUser = database.users.find((user) => user.id === userId);

    if (!currentUser) {
        throw new HttpError(`User with id '${userId}' does not exist`, 400);
    }

    if (firstname) currentUser.firstname = firstname;
    if (lastname) currentUser.lastname = lastname;

    await writeDataInFile(database);

    emitter.emit(emailChannelName, currentUser);

    return currentUser;
};
