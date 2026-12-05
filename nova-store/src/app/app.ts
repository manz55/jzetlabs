import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Chat } from './chat/chat';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, Chat],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/" aria-label="NOVA Store, inicio">
        <img src="logo.png" alt="NOVA Store" height="44">
      </a>
    </header>
    <main><router-outlet /></main>
    <footer class="footer">NOVA Store · Catálogo de productos</footer>
    <app-chat />
  `,
  styleUrl: './app.css',
})
export class App {}
