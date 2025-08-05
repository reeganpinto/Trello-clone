// Shared TypeScript interfaces for KanbanFlow

export interface User {
  _id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Board {
  _id: string;
  name: string;
  ownerId: string;
  members: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface List {
  _id: string;
  name: string;
  boardId: string;
  position: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Card {
  _id: string;
  title: string;
  description?: string;
  listId: string;
  boardId: string;
  position: number;
  assignedTo: string[];
  dueDate?: Date;
  attachments: Attachment[];
  comments: Comment[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Attachment {
  fileName: string;
  url: string;
  uploadedAt: Date;
  uploadedBy: string;
}

export interface Comment {
  _id: string;
  userId: string;
  text: string;
  createdAt: Date;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Socket.IO Event Types
export interface SocketEvents {
  // Client to Server
  'join-board': (boardId: string) => void;
  'leave-board': (boardId: string) => void;
  
  // Server to Client
  'card-moved': (data: { cardId: string; listId: string; position: number }) => void;
  'card-updated': (card: Card) => void;
  'card-created': (card: Card) => void;
  'card-deleted': (cardId: string) => void;
  'list-updated': (list: List) => void;
  'list-created': (list: List) => void;
  'list-deleted': (listId: string) => void;
  'board-updated': (board: Board) => void;
  'comment-added': (comment: Comment & { cardId: string }) => void;
  'user-joined': (user: User) => void;
  'user-left': (userId: string) => void;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface CreateBoardForm {
  name: string;
}

export interface CreateListForm {
  name: string;
  boardId: string;
}

export interface CreateCardForm {
  title: string;
  description?: string;
  listId: string;
}

// Drag and Drop Types
export interface DragDropResult {
  itemId: string;
  sourceContainerId: string;
  targetContainerId: string;
  targetIndex: number;
}