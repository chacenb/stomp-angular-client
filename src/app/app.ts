import {Component, OnInit, signal} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {WebSocketService} from "./shared/services/webSocketService/web-socket-service";
import {FormsModule} from "@angular/forms";
import {MatButtonModule} from '@angular/material/button';
import {Observable} from "rxjs";
import {AsyncPipe, JsonPipe} from "@angular/common";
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

  protected readonly title = signal('stompangularclient');
  message                  = '';
  messages: string[]       = [];

  constructor(private wsService: WebSocketService) {
  }

  latestMessage$?: Observable<WebSocketMessage>;

  ngOnInit() {
    // directly bind observable to template variable at component startup
    this.latestMessage$ = this.wsService.messages$;
  }

  sendMessageToWebSocket() {
    this.wsService.sendMessage('Chace', this.message);
  }

  connectToStompWebSocket(connect: boolean = true) {
    console.log(connect ? "Connecting to":"disconnecting from", "STOMP WebSocket...");
  }

}



