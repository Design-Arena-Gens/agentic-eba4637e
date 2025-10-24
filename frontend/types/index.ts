export interface User {
  _id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  isPremium?: boolean;
  roles?: string[];
}

export interface Video {
  _id: string;
  title: string;
  description: string;
  thumbnailUrl?: string;
  videoUrl: string;
  tags?: string[];
  views: number;
  likes: number;
  dislikes: number;
  isPaid?: boolean;
  uploader?: User;
  createdAt: string;
  duration?: number;
}

export interface Comment {
  _id: string;
  content: string;
  author: User;
  createdAt: string;
}

export interface Notification {
  _id: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
