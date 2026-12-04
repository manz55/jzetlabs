import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/" aria-label="NOVA Store, inicio">
        <img src="logo.svg" alt="" width="40" height="40">
        <span>NOVA <b>Store</b></span>
      </a>
    </header>
    <main><router-outlet /></main>
    <footer class="footer">NOVA Store · Catálogo de productos</footer>
  `,
  styleUrl: './app.css',
})
export class App {}
