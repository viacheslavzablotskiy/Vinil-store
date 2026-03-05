export interface User {
    id: number;
    firstname: string;
    lastname: string;
    email: string;
    password: string;
}

export type LoginDataType = Pick<User, 'email' | 'password'>;

export type RegisterDataType = Omit<User, 'id'>;

export type UpdateProfileDataType = Partial<
    Pick<User, 'firstname' | 'lastname'>
>;

export type ViewUserDataType = RegisterDataType;
