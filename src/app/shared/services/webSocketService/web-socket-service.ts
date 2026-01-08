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

  constructor() {
    this.stompClient = new Client({
      brokerURL: "ws://" + webSocketUrl, // brokerURL: 'ws://localhost:8081/socket', // direct WebSocket
      // If you want SockJS fallback:
      webSocketFactory: () => new SockJS("http://" + webSocketUrl), // webSocketFactory: () => new SockJS('http://localhost:8081/socket'),
      reconnectDelay  : 5000, // auto-reconnect
      debug           : (str) => console.log("[WS SRV] Debug " + str),

    });

    this.stompClient.onConnect = () => {
      console.log('[WS SRV] Connected to STOMP');
      this.subscribeToMessages();
    };

    this.stompClient.activate();
  }

  private subscribeToMessages(): StompSubscription {
    return this.stompClient.subscribe(SOCKET_RECEIVE_PREFIX + SOCKET_RECEIVE_MESSAGE_CHANNEL,
      (message: IMessage) => {
        try {
          const parsedReceivedMessage: WebSocketMessage = JSON.parse(message.body);
          this.messageSubject.next(parsedReceivedMessage);
        } catch (e) {
          console.error("Failed to parse message", e, message.body);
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
