import {Component, OnInit} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {WebSocketService} from "./shared/services/webSocketService/web-socket-service";
import {FormsModule} from "@angular/forms";
import {MatButtonModule} from '@angular/material/button';
import {Observable, of} from "rxjs";
import {AsyncPipe} from "@angular/common";
import {MatInputModule} from '@angular/material/input';
import {WebSocketMessage} from "./shared/models/models";

@Component({
  selector   : 'app-root',
  imports    : [RouterOutlet,
    FormsModule, MatButtonModule, AsyncPipe, MatInputModule],
  templateUrl: './app.html',
  standalone : true,
  styleUrl   : './app.css'
})
export class App implements OnInit {

  connectedMessage: WebSocketMessage            = {content: "Connected to WebSocket"}
  disconnectedMessage: WebSocketMessage         = {content: "Disconnected from WebSocket"}
  latestMessage$?: Observable<WebSocketMessage> = of(this.disconnectedMessage);
  message                                       = '';

  constructor(private wsService: WebSocketService) {
  }

  ngOnInit() {
    // directly bind observable to template variable at component startup
    this.latestMessage$ = this.wsService.messages$;
  }

  sendMessageToWebSocket() {
    this.wsService.sendMessage('Chace', this.message);
  }

  connectToStompWebSocket(connect: boolean = true) {
    console.log(connect ? "Connecting to" : "disconnecting from", "STOMP WebSocket...");
    this.wsService.activateDeactivateSocketClient(connect);
  }

}



