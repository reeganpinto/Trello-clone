import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

export interface SocketEvent {
  event: string;
  data: any;
}

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket | null = null;
  private connectionStatus = new BehaviorSubject<boolean>(false);
  private currentBoardId: string | null = null;

  public isConnected$ = this.connectionStatus.asObservable();

  constructor(private authService: AuthService) {
    // Auto-connect when user is authenticated
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (isAuth) {
        this.connect();
      } else {
        this.disconnect();
      }
    });
  }

  /**
   * Connect to Socket.IO server
   */
  connect(): void {
    if (this.socket && this.socket.connected) {
      return;
    }

    const token = this.authService.getToken();
    if (!token) {
      console.warn('No auth token available for socket connection');
      return;
    }

    this.socket = io(environment.socketUrl, {
      auth: {
        token: token
      },
      transports: ['websocket']
    });

    this.socket.on('connect', () => {
      console.log('🔌 Socket connected');
      this.connectionStatus.next(true);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('🔌 Socket disconnected:', reason);
      this.connectionStatus.next(false);
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔌 Socket connection error:', error);
      this.connectionStatus.next(false);
    });

    this.socket.on('error', (error) => {
      console.error('🔌 Socket error:', error);
    });
  }

  /**
   * Disconnect from Socket.IO server
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connectionStatus.next(false);
      this.currentBoardId = null;
    }
  }

  /**
   * Join a board room for real-time updates
   */
  joinBoard(boardId: string): void {
    if (!this.socket || !this.socket.connected) {
      console.warn('Socket not connected, cannot join board');
      return;
    }

    // Leave current board if any
    if (this.currentBoardId && this.currentBoardId !== boardId) {
      this.leaveBoard(this.currentBoardId);
    }

    this.socket.emit('join-board', boardId);
    this.currentBoardId = boardId;
    console.log(`📋 Joined board room: ${boardId}`);
  }

  /**
   * Leave a board room
   */
  leaveBoard(boardId: string): void {
    if (!this.socket || !this.socket.connected) {
      return;
    }

    this.socket.emit('leave-board', boardId);
    if (this.currentBoardId === boardId) {
      this.currentBoardId = null;
    }
    console.log(`📋 Left board room: ${boardId}`);
  }

  /**
   * Listen for board updates
   */
  onBoardUpdate(): Observable<any> {
    return this.createObservable('board-updated');
  }

  /**
   * Listen for list updates
   */
  onListUpdate(): Observable<any> {
    return this.createObservable('list-updated');
  }

  /**
   * Listen for list creation
   */
  onListCreated(): Observable<any> {
    return this.createObservable('list-created');
  }

  /**
   * Listen for list deletion
   */
  onListDeleted(): Observable<any> {
    return this.createObservable('list-deleted');
  }

  /**
   * Listen for list reordering
   */
  onListReordered(): Observable<any> {
    return this.createObservable('list-reordered');
  }

  /**
   * Listen for card updates
   */
  onCardUpdate(): Observable<any> {
    return this.createObservable('card-updated');
  }

  /**
   * Listen for card creation
   */
  onCardCreated(): Observable<any> {
    return this.createObservable('card-created');
  }

  /**
   * Listen for card deletion
   */
  onCardDeleted(): Observable<any> {
    return this.createObservable('card-deleted');
  }

  /**
   * Listen for card movement
   */
  onCardMoved(): Observable<any> {
    return this.createObservable('card-moved');
  }

  /**
   * Listen for comment additions
   */
  onCommentAdded(): Observable<any> {
    return this.createObservable('comment-added');
  }

  /**
   * Listen for attachment additions
   */
  onAttachmentAdded(): Observable<any> {
    return this.createObservable('attachment-added');
  }

  /**
   * Listen for member additions
   */
  onMemberAdded(): Observable<any> {
    return this.createObservable('member-added');
  }

  /**
   * Listen for member removals
   */
  onMemberRemoved(): Observable<any> {
    return this.createObservable('member-removed');
  }

  /**
   * Listen for user joins
   */
  onUserJoined(): Observable<any> {
    return this.createObservable('user-joined');
  }

  /**
   * Listen for user leaves
   */
  onUserLeft(): Observable<any> {
    return this.createObservable('user-left');
  }

  /**
   * Listen for typing indicators
   */
  onUserTyping(): Observable<any> {
    return this.createObservable('user-typing');
  }

  /**
   * Listen for stop typing indicators
   */
  onUserStoppedTyping(): Observable<any> {
    return this.createObservable('user-stopped-typing');
  }

  /**
   * Emit card movement for real-time updates
   */
  emitCardMove(cardId: string, sourceListId: string, targetListId: string, position: number, boardId: string): void {
    if (!this.socket || !this.socket.connected) {
      return;
    }

    this.socket.emit('move-card', {
      cardId,
      sourceListId,
      targetListId,
      position,
      boardId
    });
  }

  /**
   * Emit list reordering for real-time updates
   */
  emitListReorder(boardId: string, listOrder: string[]): void {
    if (!this.socket || !this.socket.connected) {
      return;
    }

    this.socket.emit('reorder-lists', {
      boardId,
      listOrder
    });
  }

  /**
   * Emit typing start
   */
  emitTypingStart(cardId: string, boardId: string): void {
    if (!this.socket || !this.socket.connected) {
      return;
    }

    this.socket.emit('typing-start', { cardId, boardId });
  }

  /**
   * Emit typing stop
   */
  emitTypingStop(cardId: string, boardId: string): void {
    if (!this.socket || !this.socket.connected) {
      return;
    }

    this.socket.emit('typing-stop', { cardId, boardId });
  }

  /**
   * Check if socket is connected
   */
  isConnected(): boolean {
    return this.socket ? this.socket.connected : false;
  }

  /**
   * Get current board ID
   */
  getCurrentBoardId(): string | null {
    return this.currentBoardId;
  }

  /**
   * Create observable for socket events
   */
  private createObservable(eventName: string): Observable<any> {
    return new Observable(observer => {
      if (!this.socket) {
        observer.error('Socket not initialized');
        return;
      }

      const handler = (data: any) => {
        observer.next(data);
      };

      this.socket.on(eventName, handler);

      // Cleanup function
      return () => {
        if (this.socket) {
          this.socket.off(eventName, handler);
        }
      };
    });
  }
}