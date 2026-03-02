import { HttpError } from '../utils/error.instance';
import { readDataFromFile, writeDataInFile } from '../repository/file.function';
import myEmitter from '../utils/event.email';
import { Database } from '../shared/types/database.types';
import { User } from '../shared/types/user.types';
const emailChannelName: string =
    process.env.EMAIL_CHANNEL_NAME || 'profileUpdated';

export const getUserById = async function (userId: string) {
    const database: Database = await readDataFromFile();
    const currentUser: User | undefined = database.users.find(
        (user) => user.id === userId
    );
    if (!currentUser)
        throw new HttpError(`User with id '${userId}' does not exist`, 400);

    return currentUser;
};

export const updateMyProfiles = async function (
    userId: string,
    firstname?: string,
    lastname?: string
): Promise<User> {
    const database: Database = await readDataFromFile();
    const currentUser: User | undefined = database.users.find(
        (user) => user.id === userId
    );

    if (!currentUser) {
        throw new HttpError(`User with id '${userId}' does not exist`, 400);
    }

    if (firstname) currentUser.firstname = firstname;
    if (lastname) currentUser.lastname = lastname;

    await writeDataInFile(database);

    myEmitter.emit(emailChannelName, currentUser);

    return currentUser;
};
