import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../navbar/navbar.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { ThemeService } from '../../../core/theme/theme.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, SidebarComponent],
  styles: [`
    .shell        { display: flex; flex-direction: column; height: 100vh; overflow: hidden; background: var(--bg); }
    .shell-body   { display: flex; flex: 1; overflow: hidden; }
    .shell-main   { flex: 1; overflow-y: auto; padding: 28px 28px; background: var(--bg); }
  `],
  template: `
    <div class="shell">
      <app-navbar></app-navbar>
      <div class="shell-body">
        <app-sidebar></app-sidebar>
        <main class="shell-main">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class LayoutComponent implements OnInit {
  private theme = inject(ThemeService);
  ngOnInit() { this.theme.init(); }
}
