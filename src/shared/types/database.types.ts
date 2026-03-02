import { Post } from './post.types';
import { User } from './user.types';
import { Like } from './like.types';

export interface Database {
    users: User[];
    posts: Post[];
    likes: Like[];
}
