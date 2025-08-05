# KanbanFlow API Documentation

## Base URL

```
http://localhost:3000/api
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Error Responses

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## Endpoints

### Authentication

#### POST /auth/register

Register a new user.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2023-08-02T10:30:00Z"
    },
    "token": "jwt_token"
  }
}
```

#### POST /auth/login

Login user.

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** Same as register

#### GET /auth/me

Get current user profile (requires authentication).

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "avatarUrl": "https://example.com/avatar.jpg",
    "createdAt": "2023-08-02T10:30:00Z"
  }
}
```

### Boards

#### GET /boards

Get all boards for authenticated user.

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "board_id",
      "name": "My Project",
      "ownerId": "user_id",
      "members": ["user_id", "user_id_2"],
      "createdAt": "2023-08-02T10:30:00Z"
    }
  ]
}
```

#### POST /boards

Create a new board.

**Request Body:**

```json
{
  "name": "New Project Board"
}
```

#### GET /boards/:id

Get board with lists and cards.

**Response:**

```json
{
  "success": true,
  "data": {
    "board": {
      "_id": "board_id",
      "name": "My Project",
      "ownerId": "user_id",
      "members": ["user_id"]
    },
    "lists": [
      {
        "_id": "list_id",
        "name": "To Do",
        "position": 0,
        "cards": [
          {
            "_id": "card_id",
            "title": "Task 1",
            "description": "Task description",
            "position": 0,
            "assignedTo": [],
            "comments": [],
            "attachments": []
          }
        ]
      }
    ]
  }
}
```

#### PUT /boards/:id

Update board.

#### DELETE /boards/:id

Delete board.

#### POST /boards/:id/members

Add member to board.

**Request Body:**

```json
{
  "email": "member@example.com"
}
```

### Lists

#### POST /lists

Create new list.

**Request Body:**

```json
{
  "name": "In Progress",
  "boardId": "board_id"
}
```

#### PUT /lists/:id

Update list.

#### DELETE /lists/:id

Delete list.

#### PUT /lists/:id/position

Reorder list.

**Request Body:**

```json
{
  "position": 2
}
```

### Cards

#### POST /cards

Create new card.

**Request Body:**

```json
{
  "title": "New Task",
  "description": "Task description",
  "listId": "list_id"
}
```

#### GET /cards/:id

Get card details.

#### PUT /cards/:id

Update card.

#### DELETE /cards/:id

Delete card.

#### PUT /cards/:id/position

Move card.

**Request Body:**

```json
{
  "listId": "new_list_id",
  "position": 1
}
```

#### POST /cards/:id/comments

Add comment to card.

**Request Body:**

```json
{
  "text": "This is a comment"
}
```

#### POST /cards/:id/attachments

Add attachment to card.

**Request Body:** FormData with file

## WebSocket Events

### Client to Server

- `join-board` - Join board room
- `leave-board` - Leave board room

### Server to Client

- `card-moved` - Card position changed
- `card-updated` - Card details updated
- `list-updated` - List modified
- `board-updated` - Board modified
- `comment-added` - New comment added
