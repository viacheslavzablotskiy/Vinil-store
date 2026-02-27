const HttpError = require('../utils/error.instance');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../repository/file.function');
const { v4: uuidv4 } = require('uuid');

exports.createOne = async function (title, description, authorId) {
    const database = await readDataFromFile();
    const currentUser = database.users.find((user) => user.id === authorId);

    if (!currentUser) {
        throw new HttpError(`User with id '${authorId}' does not exist`, 400);
    }

    const newPost = {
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

exports.updateOne = async function (title, description, postId, userId) {
    const database = await readDataFromFile();
    const currentPost = database.posts.find((post) => post.id === postId);
    const currentUser = database.users.find((user) => user.id === userId);

    if (!currentPost) {
        throw new HttpError(`Post with id '${postId}' does not exist`, 400);
    }

    if (!currentUser)
        throw new HttpError(`User with this id '${userId}' does not exist`);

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

exports.getMany = async function () {
    const database = await readDataFromFile();
    const userStore = new Map(
        database.users.map((user) => {
            return [user.id, user];
        })
    );

    for (const post of database.posts) {
        if (!userStore.has(post.authorId)) {
            throw new HttpError('Server error', 500);
        }
    }

    const resultsPosts = database.posts.map((post) => {
        const author = userStore.get(post.authorId);

        if (!author) throw new HttpError('Dabase error', 500);

        return {
            title: post.title,
            description: post.description,
            createdAt: post.createdAt,
            authorName: author.firstname,
        };
    });
    return resultsPosts;
};

exports.findById = async function (postId) {
    const database = await readDataFromFile();
    const currentPost = database.posts.find((post) => post.id === postId);

    if (!currentPost) {
        throw new HttpError(
            `Post with this id '${postId}' does not exist`,
            400
        );
    }

    const authorUser = database.users.find(
        (user) => user.id === currentPost.authorId
    );

    if (!authorUser)
        throw new HttpError(
            `User with id '${currentPost.authorId}' does not exist`,
            400
        );
    return {
        post: currentPost,
        author: authorUser,
    };
};
exports.getMyMany = async function (userId) {
    const database = await readDataFromFile();
    const currentUser = database.users.find((user) => user.id === userId);

    if (!currentUser) {
        throw new HttpError(`User with id '${userId}' does not exist`, 400);
    }

    const postsCreatedByCurrentUser = database.posts.reduce(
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
        []
    );
    return postsCreatedByCurrentUser;
};

exports.deleteOne = async function (userId, postId) {
    const database = await readDataFromFile();
    const currentPost = database.posts.find((post) => post.id === postId);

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
