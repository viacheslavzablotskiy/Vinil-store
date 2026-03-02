import { HttpError } from '../utils/error.instance';
import { comparePasswords, getHashedPassword } from '../utils/hashed.functions';
import {
    generateAccessToken,
    generateRefreshToken,
} from '../utils/token.functions';
import { readDataFromFile, writeDataInFile } from '../repository/file.function';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../shared/types/user.types';
import { Database } from '../shared/types/database.types';

export type LoginReturnDataType = {
    user: Omit<User, 'id' | 'password'>;
    accessToken: string;
    refreshToken: string;
};

export const login = async function (
    email: string,
    password: string
): Promise<LoginReturnDataType> {
    const database: Database = await readDataFromFile();

    const currentUser: User | undefined = database.users.find(
        (user) => user.email === email
    );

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

export const registration = async function (
    firstname: string,
    lastname: string,
    email: string,
    password: string
): Promise<User> {
    const database: Database = await readDataFromFile();

    if (database.users.some((user) => user.email === email)) {
        throw new HttpError(
            `User with this email '${email}' already exists`,
            400
        );
    }

    const hashedPassword: string = await getHashedPassword(password);
    const newUser: User = {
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
