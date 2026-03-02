import { Post } from './post.types';
import { User } from './user.types';

export interface Database {
    users: User[];
    posts: Post[];
}
