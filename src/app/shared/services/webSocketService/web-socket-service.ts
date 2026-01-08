import {Injectable} from '@angular/core';
import {Client, IMessage, StompSubscription} from '@stomp/stompjs';
import SockJS from 'sockjs-client';


import {Subject} from 'rxjs';
import {SOCKET_RECEIVE_MESSAGE_CHANNEL, SOCKET_RECEIVE_PREFIX, SOCKET_SUBS_CHAT_CHANNEL, SOCKET_SUBS_PREFIX, webSocketUrl} from "../../constants";
import {WebSocketMessage} from "../../models/models";

// const SockJS = require('sockjs-client');
// const socket = new SockJS('http://localhost:8080/ws');


@Injectable({
  providedIn: 'root',
})
export class WebSocketService {
  private stompClient: Client;
  private messageSubject = new Subject<WebSocketMessage>();

  connectedMessage: WebSocketMessage      = {content: "Connected to WebSocket"}
  messageParsingError: WebSocketMessage   = {content: "Error parsing received message"}
  disconnectedMessage: WebSocketMessage   = {content: "Disconnected from WebSocket"}
  errorMessage: WebSocketMessage          = {content: "Error when connecting to WebSocket"}
  closeMessage: WebSocketMessage          = {content: "WebSocket connection closed"}
  transportErrorMessage: WebSocketMessage = {content: "WebSocket transport Error "}

  constructor() {

    this.stompClient = new Client({
      brokerURL       : "ws://" + webSocketUrl,
      webSocketFactory: () => new SockJS("http://" + webSocketUrl),
      reconnectDelay  : 5000, // auto-reconnect
      debug           : (str) => console.log("[WS SRV] Debug ::", str),

    });

    // Connection established
    this.stompClient.onConnect = () => {
      console.log('[WS SRV] Connected to STOMP');
      this.subscribeToMessageStream();
    };

    // Clean disconnect
    this.stompClient.onDisconnect = (frame) => {
      console.warn('[WS SRV] Disconnected:', frame);
      this.messageSubject.next(this.disconnectedMessage);
    };

    // Broker error
    this.stompClient.onStompError = (frame) => {
      console.error('[WS SRV] Broker error:', frame.headers['message'], frame.body);
      this.messageSubject.next(this.errorMessage);
    };

    // WebSocket closed (network/server issue)
    this.stompClient.onWebSocketClose = (evt) => {
      console.warn('[WS SRV] WebSocket closed:', evt);
      this.messageSubject.next(this.closeMessage);
    };

    // WebSocket transport error
    this.stompClient.onWebSocketError = (evt) => {
      console.error('[WS SRV] WebSocket error:', evt);
      this.messageSubject.next(this.transportErrorMessage);
    };
  }

  activateDeactivateSocketClient(activate: boolean = true) {
    activate ? this.stompClient.activate() : this.stompClient.deactivate();
  }

  private subscribeToMessageStream(): StompSubscription {
    this.messageSubject.next(this.connectedMessage);
    return this.stompClient.subscribe(SOCKET_RECEIVE_PREFIX + SOCKET_RECEIVE_MESSAGE_CHANNEL,
      (message: IMessage) => {
        try {
          const parsedReceivedMessage: WebSocketMessage = JSON.parse(message.body);
          this.messageSubject.next(parsedReceivedMessage);
        } catch (e) {
          console.error("Failed to parse message", e, message.body);
          this.messageSubject.next(this.messageParsingError);
        }
      });
  }

  get messages$() {
    return this.messageSubject.asObservable();
  }

  // Send a message to backend
  sendMessage(user: string, msg: string) {
    const payload = {user, message: msg};
    this.stompClient.publish({
      // destination: '/ws-input/chat',
      destination: SOCKET_SUBS_PREFIX + SOCKET_SUBS_CHAT_CHANNEL,
      body       : JSON.stringify(payload)
    });
  }
}
