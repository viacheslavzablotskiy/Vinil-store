export enum UserRole {
    USER = 'USER',
    ADMIN = 'ADMIN',
}

export type InnerUser = {
    googleId: string;
    email: string | null;
    lastname: string | null;
    firstname: string | null;
    avatar: string | null;
};

export type InnerTokenData = {
    id: string;
    email: string;
    role: UserRole;
};
