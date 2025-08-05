import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { 
  Board, 
  List, 
  Card, 
  CreateBoardRequest,
  UpdateBoardRequest,
  CreateListRequest,
  UpdateListRequest,
  CreateCardRequest,
  UpdateCardRequest,
  MoveCardRequest,
  AddCommentRequest,
  AddMemberRequest,
  ApiResponse 
} from '../models/board.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Board endpoints
  getBoards(): Observable<Board[]> {
    return this.http.get<ApiResponse<Board[]>>(`${this.baseUrl}/boards`)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  getBoard(id: string): Observable<Board> {
    return this.http.get<ApiResponse<Board>>(`${this.baseUrl}/boards/${id}`)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  createBoard(boardData: CreateBoardRequest): Observable<Board> {
    return this.http.post<ApiResponse<Board>>(`${this.baseUrl}/boards`, boardData)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  updateBoard(id: string, boardData: UpdateBoardRequest): Observable<Board> {
    return this.http.put<ApiResponse<Board>>(`${this.baseUrl}/boards/${id}`, boardData)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  deleteBoard(id: string): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/boards/${id}`)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  addMemberToBoard(boardId: string, memberData: AddMemberRequest): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/boards/${boardId}/members`, memberData)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  removeMemberFromBoard(boardId: string, memberId: string): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/boards/${boardId}/members/${memberId}`)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  getPublicBoards(limit?: number): Observable<Board[]> {
    let params = new HttpParams();
    if (limit) {
      params = params.set('limit', limit.toString());
    }
    
    return this.http.get<ApiResponse<Board[]>>(`${this.baseUrl}/boards/public`, { params })
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  // List endpoints
  createList(listData: CreateListRequest): Observable<List> {
    return this.http.post<ApiResponse<List>>(`${this.baseUrl}/lists`, listData)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  getList(id: string): Observable<List> {
    return this.http.get<ApiResponse<List>>(`${this.baseUrl}/lists/${id}`)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  updateList(id: string, listData: UpdateListRequest): Observable<List> {
    return this.http.put<ApiResponse<List>>(`${this.baseUrl}/lists/${id}`, listData)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  deleteList(id: string): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/lists/${id}`)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  reorderList(id: string, position: number): Observable<List> {
    return this.http.put<ApiResponse<List>>(`${this.baseUrl}/lists/${id}/position`, { position })
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  archiveList(id: string, archived: boolean): Observable<List> {
    return this.http.put<ApiResponse<List>>(`${this.baseUrl}/lists/${id}/archive`, { archived })
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  // Card endpoints
  getUserCards(): Observable<Card[]> {
    return this.http.get<ApiResponse<Card[]>>(`${this.baseUrl}/cards/my-cards`)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  getOverdueCards(): Observable<Card[]> {
    return this.http.get<ApiResponse<Card[]>>(`${this.baseUrl}/cards/overdue`)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  createCard(cardData: CreateCardRequest): Observable<Card> {
    return this.http.post<ApiResponse<Card>>(`${this.baseUrl}/cards`, cardData)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  getCard(id: string): Observable<Card> {
    return this.http.get<ApiResponse<Card>>(`${this.baseUrl}/cards/${id}`)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  updateCard(id: string, cardData: UpdateCardRequest): Observable<Card> {
    return this.http.put<ApiResponse<Card>>(`${this.baseUrl}/cards/${id}`, cardData)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  deleteCard(id: string): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/cards/${id}`)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  moveCard(id: string, listId: string, position: number): Observable<Card> {
  const moveData: MoveCardRequest = { listId, position };
  return this.http.put<ApiResponse<Card>>(`${this.baseUrl}/cards/${id}/position`, moveData)
    .pipe(
      map(response => this.handleResponse(response)),
      catchError(this.handleError)
    );
}

  addComment(cardId: string, commentData: AddCommentRequest): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/cards/${cardId}/comments`, commentData)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  addAttachment(cardId: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('attachment', file);
    
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/cards/${cardId}/attachments`, formData)
      .pipe(
        map(response => this.handleResponse(response)),
        catchError(this.handleError)
      );
  }

  // Helper methods
  private handleResponse<T>(response: ApiResponse<T>): T {
    if (!response.success) {
      throw new Error(response.message || 'API request failed');
    }
    
    if (response.data === undefined) {
      throw new Error('No data in API response');
    }
    
    return response.data;
  }

  private handleError = (error: any): Observable<never> => {
    let errorMessage = 'An error occurred';
    
    if (error.error && error.error.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    } else if (error.status === 403) {
      errorMessage = 'Access denied';
    } else if (error.status === 404) {
      errorMessage = 'Resource not found';
    } else if (error.status === 500) {
      errorMessage = 'Server error';
    } else if (error.status === 0) {
      errorMessage = 'Unable to connect to server';
    }
    
    console.error('API Service Error:', error);
    return throwError(() => new Error(errorMessage));
  };
}