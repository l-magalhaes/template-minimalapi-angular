import { Component } from '@angular/core';
import { PoToolbarModule } from '@po-ui/ng-components';
import { ProductListComponent } from './products/product-list.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PoToolbarModule, ProductListComponent],
  template: `
    <po-toolbar p-title="Minimal API - Angular + PO UI"></po-toolbar>
    <app-product-list></app-product-list>
  `
})
export class AppComponent { }
