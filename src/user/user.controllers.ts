import { getUserById, updateMyProfiles } from './user.service';
import logger from '../utils/logger';
import { type Request, type Response, type NextFunction } from 'express';
import { UpdateProfileDataType, User } from '../shared/types/user.types';

export const getProfile = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
    const { id } = req.user;
    try {
        const currentUser: User = await getUserById(id);
        logger.info(`You successfuly got ${currentUser.email} profile`);
        res.status(200).json({
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
        });
    } catch (error) {
        return nextFunction(error);
    }
};

export const getProfileById = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
    const { userId } = req.params;

    try {
        const currentUser: User = await getUserById(String(userId));
        logger.info(`User with id '${userId}' was successfully  recieved`);
        res.status(200).json({
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
        });
    } catch (error) {
        return nextFunction(error);
    }
};

export const updateProfile = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
    const { id } = req.user;
    const { firstname, lastname } = req.body as UpdateProfileDataType;

    try {
        const currentUser: User = await updateMyProfiles(
            id,
            firstname,
            lastname
        );

        logger.info(`Profile '${currentUser.email}' was successfully updated`);
        res.status(200).json({
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
        });
    } catch (error) {
        return nextFunction(error);
    }
};
