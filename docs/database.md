# Database Schema

KanbanFlow uses MongoDB with Mongoose ODM for data modeling.

## Collections

### users

```javascript
{
  _id: ObjectId,
  name: String (required, min: 2, max: 50),
  email: String (required, unique, lowercase),
  password: String (required, min: 6), // bcrypt hashed
  avatarUrl: String (optional),
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

**Indexes:**

- `email: 1` (unique)
- `createdAt: 1`

### boards

```javascript
{
  _id: ObjectId,
  name: String (required, min: 1, max: 100),
  ownerId: ObjectId (required, ref: 'User'),
  members: [ObjectId] (ref: 'User'),
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

**Indexes:**

- `ownerId: 1`
- `members: 1`
- `createdAt: 1`

### lists

```javascript
{
  _id: ObjectId,
  name: String (required, min: 1, max: 100),
  boardId: ObjectId (required, ref: 'Board'),
  position: Number (required, min: 0),
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

**Indexes:**

- `boardId: 1`
- `boardId: 1, position: 1`

### cards

```javascript
{
  _id: ObjectId,
  title: String (required, min: 1, max: 200),
  description: String (optional, max: 2000),
  listId: ObjectId (required, ref: 'List'),
  boardId: ObjectId (required, ref: 'Board'),
  position: Number (required, min: 0),
  assignedTo: [ObjectId] (ref: 'User'),
  dueDate: Date (optional),
  attachments: [{
    fileName: String,
    url: String,
    uploadedAt: Date (default: Date.now),
    uploadedBy: ObjectId (ref: 'User')
  }],
  comments: [{
    userId: ObjectId (required, ref: 'User'),
    text: String (required, min: 1, max: 1000),
    createdAt: Date (default: Date.now)
  }],
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

**Indexes:**

- `listId: 1`
- `boardId: 1`
- `listId: 1, position: 1`
- `assignedTo: 1`
- `dueDate: 1`

## Relationships

```
User (1) ←→ (N) Board (owner)
User (N) ←→ (N) Board (members)
Board (1) ←→ (N) List
List (1) ←→ (N) Card
User (N) ←→ (N) Card (assigned)
User (1) ←→ (N) Comment
```

## Sample Data

### User

```json
{
  "_id": "64c9d1a123456789abcdef01",
  "name": "John Doe",
  "email": "john@example.com",
  "password": "$2b$10$encrypted_password_hash",
  "avatarUrl": "https://example.com/avatars/john.jpg",
  "createdAt": "2023-08-02T10:30:00.000Z",
  "updatedAt": "2023-08-02T10:30:00.000Z"
}
```

### Board

```json
{
  "_id": "64c9d1a123456789abcdef02",
  "name": "Web Development Project",
  "ownerId": "64c9d1a123456789abcdef01",
  "members": ["64c9d1a123456789abcdef01", "64c9d1a123456789abcdef03"],
  "createdAt": "2023-08-02T10:30:00.000Z",
  "updatedAt": "2023-08-02T10:30:00.000Z"
}
```

### List

```json
{
  "_id": "64c9d1a123456789abcdef04",
  "name": "To Do",
  "boardId": "64c9d1a123456789abcdef02",
  "position": 0,
  "createdAt": "2023-08-02T10:30:00.000Z",
  "updatedAt": "2023-08-02T10:30:00.000Z"
}
```

### Card

```json
{
  "_id": "64c9d1a123456789abcdef05",
  "title": "Implement user authentication",
  "description": "Create login and registration functionality with JWT tokens",
  "listId": "64c9d1a123456789abcdef04",
  "boardId": "64c9d1a123456789abcdef02",
  "position": 0,
  "assignedTo": ["64c9d1a123456789abcdef01"],
  "dueDate": "2023-08-10T00:00:00.000Z",
  "attachments": [
    {
      "fileName": "auth-mockup.png",
      "url": "/uploads/auth-mockup.png",
      "uploadedAt": "2023-08-02T11:00:00.000Z",
      "uploadedBy": "64c9d1a123456789abcdef01"
    }
  ],
  "comments": [
    {
      "userId": "64c9d1a123456789abcdef01",
      "text": "Started working on the login form",
      "createdAt": "2023-08-02T11:30:00.000Z"
    }
  ],
  "createdAt": "2023-08-02T10:30:00.000Z",
  "updatedAt": "2023-08-02T11:30:00.000Z"
}
```

## Data Validation Rules

### User

- Email must be valid and unique
- Password minimum 6 characters
- Name 2-50 characters

### Board

- Name 1-100 characters
- Owner must be valid user
- Members must be valid users

### List

- Name 1-100 characters
- Position must be non-negative
- Board must exist

### Card

- Title 1-200 characters
- Description max 2000 characters
- Position must be non-negative
- List and board must exist
- Assigned users must be valid and board members

### Comment

- Text 1-1000 characters
- User must be valid and board member
