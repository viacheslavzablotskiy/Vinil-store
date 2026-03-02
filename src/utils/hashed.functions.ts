import { hash, genSalt, compare } from 'bcrypt';

export async function getHashedPassword(password: string): Promise<string> {
    const salt = await genSalt(10);
    const hashed = await hash(password, salt);
    return hashed;
}

export async function comparePasswords(
    password: string,
    hashedPassword: string
): Promise<boolean> {
    return compare(password, hashedPassword);
}
