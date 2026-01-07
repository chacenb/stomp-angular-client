import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('stompangularclient');

  connectToStompWebSocket() {
    console.log('Connecting to STOMP WebSocket...');
  }
}
