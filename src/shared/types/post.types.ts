export interface Post {
    id: string;
    title: string;
    description: string;
    authorId: string;
    likeCount: number;
    createdAt: string;
}

export type UpdatePostDataType = Partial<Pick<Post, 'title' | 'description'>>;
