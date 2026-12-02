import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './shared/toast/toast.component';
import { Popup } from './shared/popup/popup';
import { ToastService } from './service/toast.service';
import { ThemeService } from './service/theme.service';
import { ThemeModalComponent } from './shared/theme-modal/theme-modal';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastComponent, Popup, ThemeModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('SIQCRM');

  constructor(
    private toastService: ToastService,
    private themeService: ThemeService
  ) {
    // Override the default browser alert globally across all components
    window.alert = (message?: any) => {
      this.toastService.info(String(message));
    };
  }
}
