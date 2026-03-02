import { HttpError } from '../utils/error.instance';
import { readDataFromFile, writeDataInFile } from '../repository/file.function';
import { v4 as uuidv4 } from 'uuid';
import { Database } from '../shared/types/database.types';
import { Post } from '../shared/types/post.types';
import { User } from '../shared/types/user.types';

export type CreatePostRetrunDataType = {
    post: Post;
    authorName: string;
};

export type getManyReturnDataType = Array<
    Omit<Post, 'id' | 'authorId' | 'password'> & { authorName: string }
>;

export type GetByIdPostData = Array<
    Omit<Post, 'authorId' | 'id'> & { authorName: string }
>;
export const createOne = async function (
    title: string,
    description: string,
    authorId: string
): Promise<CreatePostRetrunDataType> {
    const database: Database = await readDataFromFile();
    const currentUser: User | undefined = database.users.find(
        (user) => user.id === authorId
    );

    if (!currentUser) {
        throw new HttpError(`User with id '${authorId}' does not exist`, 400);
    }

    const newPost: Post = {
        id: uuidv4(),
        title: title,
        description: description,
        authorId: authorId,
        createdAt: new Date().toISOString(),
    };

    database.posts.push(newPost);

    await writeDataInFile(database);

    return {
        post: newPost,
        authorName: currentUser.firstname,
    };
};

export const updateOne = async function (
    postId: string,
    userId: string,
    title?: string,
    description?: string
): Promise<{ user: User; post: Post }> {
    const database: Database = await readDataFromFile();
    const currentPost: Post | undefined = database.posts.find(
        (post) => post.id === postId
    );
    const currentUser: User | undefined = database.users.find(
        (user) => user.id === userId
    );

    if (!currentPost) {
        throw new HttpError(`Post with id '${postId}' does not exist`, 400);
    }

    if (!currentUser) {
        throw new HttpError(`User with id '${userId}' does not exist`, 400);
    }

    if (currentPost.authorId !== userId) {
        throw new HttpError(
            'You dont have permission to change this post',
            403
        );
    }

    if (title) currentPost.title = title;
    if (description) currentPost.description = description;

    await writeDataInFile(database);

    return {
        post: currentPost,
        user: currentUser,
    };
};

export const getMany = async function (): Promise<getManyReturnDataType> {
    const database: Database = await readDataFromFile();
    const userStore = new Map(
        database.users.map((user) => {
            return [user.id, user];
        })
    );

    const resultsPosts: getManyReturnDataType = database.posts.map((post) => {
        const author = userStore.get(post.authorId);

        if (!author) throw new HttpError('Problem with Database', 500);

        return {
            title: post.title,
            description: post.description,
            createdAt: post.createdAt,
            authorName: author.firstname,
        };
    });
    return resultsPosts;
};

export const findById = async function (
    postId: string
): Promise<{ post: Post; author: User }> {
    const database: Database = await readDataFromFile();
    const currentPost: Post | undefined = database.posts.find(
        (post) => post.id === postId
    );

    if (!currentPost) {
        throw new HttpError(
            `Post with this id '${postId}' does not exist`,
            400
        );
    }

    const authorUser: User | undefined = database.users.find(
        (user) => user.id === currentPost.authorId
    );

    if (!authorUser)
        throw new HttpError(
            `User with this '${currentPost.authorId}' does not exist`,
            400
        );
    return {
        post: currentPost,
        author: authorUser,
    };
};
export const getMyMany = async function (
    userId: string
): Promise<GetByIdPostData> {
    const database: Database = await readDataFromFile();
    const currentUser: User | undefined = database.users.find(
        (user) => user.id === userId
    );

    if (!currentUser) {
        throw new HttpError(`User with id '${userId}' does not exist`, 400);
    }

    const postsCreatedByCurrentUser: GetByIdPostData = database.posts.reduce(
        (acc, currentPost) => {
            if (currentPost.authorId === userId) {
                acc.push({
                    title: currentPost.title,
                    description: currentPost.description,
                    createdAt: currentPost.createdAt,
                    authorName: currentUser.firstname,
                });
            }
            return acc;
        },
        [] as GetByIdPostData
    );
    return postsCreatedByCurrentUser;
};

export const deleteOne = async function (
    userId: string,
    postId: string
): Promise<void> {
    const database: Database = await readDataFromFile();
    const currentPost: Post | undefined = database.posts.find(
        (post) => post.id === postId
    );

    if (!currentPost) {
        throw new HttpError(`Post with id '${postId}' does not exist`, 400);
    }

    if (currentPost.authorId !== userId) {
        throw new HttpError(
            'You dont have permission to change this post',
            403
        );
    }

    database.posts = database.posts.filter(
        (post) => post.id !== currentPost.id
    );

    await writeDataInFile(database);
};
