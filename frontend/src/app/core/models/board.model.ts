import { User } from './user.model';

// API Response wrapper interface
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface Board {
  _id: string;
  name: string;
  description?: string;
  ownerId: string;
  members: string[];
  memberCount?: number;
  isPublic: boolean;
  backgroundColor: string;
  backgroundImage?: string;
  starred: boolean;
  archived: boolean;
  settings: {
    allowComments: boolean;
    allowVoting: boolean;
    cardAging: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
  
  // Populated fields
  owner?: User;
  memberDetails?: User[];
  lists?: List[];
}

export interface List {
  _id: string;
  name: string;
  boardId: string;
  position: number;
  archived: boolean;
  cardLimit?: number;
  wipLimit?: number;
  createdAt: Date;
  updatedAt: Date;
  
  // Populated fields
  cards?: Card[];
  cardCount?: number;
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
  completed: boolean;
  completedAt?: Date;
  completedBy?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  labels: Label[];
  attachments: Attachment[];
  comments: Comment[];
  checklist: ChecklistItem[];
  archived: boolean;
  estimatedHours?: number;
  actualHours?: number;
  startDate?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Virtual fields
  isOverdue?: boolean;
  checklistProgress?: number;
  attachmentCount?: number;
  commentCount?: number;
  
  // Populated fields
  assignedUsers?: User[];
}

export interface Label {
  name: string;
  color: string;
}

export interface Attachment {
  _id: string;
  fileName: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  uploadedAt: Date;
  
  // Populated fields
  uploader?: User;
}

export interface Comment {
  _id: string;
  userId: string;
  text: string;
  createdAt: Date;
  
  // Populated fields
  user?: User;
}

export interface ChecklistItem {
  _id: string;
  text: string;
  completed: boolean;
  position: number;
}

// Request/Response types
export interface CreateBoardRequest {
  name: string;
  description?: string;
  isPublic?: boolean;
  backgroundColor?: string;
  backgroundImage?: string;
}

export interface UpdateBoardRequest {
  name?: string;
  description?: string;
  isPublic?: boolean;
  backgroundColor?: string;
  backgroundImage?: string;
  starred?: boolean;
  settings?: Partial<Board['settings']>;
}

export interface CreateListRequest {
  name: string;
  boardId: string;
  position?: number;
}

export interface UpdateListRequest {
  name?: string;
  cardLimit?: number;
  wipLimit?: number;
}

export interface CreateCardRequest {
  title: string;
  description?: string;
  listId: string;
  assignedTo?: string[];
  dueDate?: Date;
  priority?: Card['priority'];
  labels?: Label[];
}

export interface UpdateCardRequest {
  title?: string;
  description?: string;
  assignedTo?: string[];
  dueDate?: Date;
  completed?: boolean;
  priority?: Card['priority'];
  labels?: Label[];
  estimatedHours?: number;
  actualHours?: number;
  startDate?: Date;
}

export interface MoveCardRequest {
  listId: string;
  position: number;
}

export interface AddCommentRequest {
  text: string;
}

export interface AddMemberRequest {
  email: string;
}