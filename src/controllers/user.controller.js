const HttpError = require('../services/error-service/error.instance');
const {
    getUserProfile,
    getProfileOne,
    updateMyProfiles,
} = require('../providers/user.provider');
const logger = require('../services/logger');

exports.getProfile = async function (req, res, nextFunction) {
    const { id } = req.user;
    try {
        const currentUser = await getUserProfile(id);
        logger.info(`You successfuly got ${currentUser.email} profile`);
        res.status(200).json({
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
        });
    } catch (error) {
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};

exports.getProfileById = async function (req, res, nextFunction) {
    const { userId } = req.params;

    try {
        const currentUser = await getProfileOne(userId);
        logger.info(`User with id '${userId}' was successfully  recieved`);
        res.status(200).json({
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
        });
    } catch (error) {
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};

exports.updateProfile = async function (req, res, nextFunction) {
    const { id } = req.user;
    const { firstname, lastname } = req.body;

    try {
        const currentUser = await updateMyProfiles(firstname, lastname, id);

        logger.info(`Profile '${currentUser.email}' was successfully updated`);
        res.status(200).json({
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
        });
    } catch (error) {
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};
