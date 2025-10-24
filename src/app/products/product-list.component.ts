import { Component, OnInit, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import {
  PoButtonModule, PoFieldModule, PoModalAction, PoModalComponent, PoModalModule,
  PoNotificationService, PoPageAction, PoPageModule, PoTableAction, PoTableColumn, PoTableModule, PoSwitchModule,
  PoIconModule, PoPopupModule
} from '@po-ui/ng-components';
import { Product, Query } from './models';
import { ProductService } from './product.service';

@Component({
  standalone: true,
  selector: 'app-product-list',
  imports: [
    CommonModule, ReactiveFormsModule,
    PoPageModule, PoTableModule, PoFieldModule,
    PoButtonModule, PoModalModule, PoIconModule, PoPopupModule
  ],
  template: `
<po-page-default p-title="Produtos" [p-actions]="pageActions">

  <div class="po-row" style="margin-bottom: 12px;">
    <div class="po-sm-6 po-md-4">
      <po-input p-label="Buscar" [formControl]="search"></po-input>
    </div>
  </div>

  <po-table
    [p-columns]="columns"
    [p-items]="safeItems"
    [p-loading]="loading()"
    [p-actions]="rowActions"
    [p-actions-right]="true"
    (p-show-more)="onShowMore()"
    [p-show-more-disabled]="page() >= totalPages()">
  </po-table>

</po-page-default>

<po-modal #productModal
          [p-title]="form.value?.id ? 'Editar produto' : 'Novo produto'"
          [p-primary-action]="saveAction"
          [p-secondary-action]="cancelAction">
  <form [formGroup]="form" class="po-row" style="padding: 8px;">
    <input type="hidden" formControlName="id">

    <div class="po-sm-12 po-md-8">
      <po-input p-label="Nome" formControlName="name" p-required></po-input>
    </div>

    <div class="po-sm-6 po-md-2">
      <po-decimal
        p-label="Preço"
        formControlName="price"
        p-required
        p-decimals-length="2">
      </po-decimal>
    </div>
  </form>
</po-modal>
`
})
export class ProductListComponent implements OnInit {
  private svc = inject(ProductService);
  private po = inject(PoNotificationService);

  @ViewChild('productModal', { static: true }) modal!: PoModalComponent;

  items = signal<Product[]>([]);
  loading = signal(false);
  page = signal(1);
  pageSize = 10;
  totalPages = signal(1);
  search = new FormControl<string | null>(null);

  pageActions: PoPageAction[] = [
    { label: 'Novo', icon: 'po-icon-plus', action: () => this.onNew() }
  ];

  public rowActions: PoTableAction[] = [
    { label: 'Editar', icon: 'po-icon-edit', action: (row: Product) => this.onEdit(row.id) },
    { label: 'Excluir', icon: 'po-icon-delete', type: 'danger', action: (row: Product) => this.onDelete(row.id) }
  ];

  columns: PoTableColumn[] = [
    { property: 'name', label: 'Nome' },
    { property: 'price', label: 'Preço', type: 'currency' },
    { property: 'createdAtUtc', label: 'Criado em', type: 'dateTime' }
  ];

  get safeItems(): Product[] { return this.items() ?? []; }

  form = new FormGroup({
    id: new FormControl<string | null>(null),
    name: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    price: new FormControl<number>(0, { nonNullable: true, validators: [Validators.required] }),
    active: new FormControl<boolean>(true, { nonNullable: true }),
  });

  saveAction: PoModalAction = { label: 'Salvar', action: () => this.save() };
  cancelAction: PoModalAction = { label: 'Cancelar', action: () => this.modal.close() };

  ngOnInit() {
    this.load(true);
    this.search.valueChanges?.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => this.load(true));
  }

  private query(): Query {
    return { page: this.page(), pageSize: this.pageSize, search: this.search.value, sortBy: 'created', desc: true };
  }

  load(reset = false) {
    if (reset) { this.page.set(1); this.items.set([]); }
    this.loading.set(true);

    this.svc.getPaged(this.query()).subscribe({
      next: res => {
        this.totalPages.set(res.totalPages || 1);

        const pageItems = res.items ?? [];

        const newItems = reset ? pageItems : [...this.items(), ...pageItems];
        this.items.set(newItems);
        this.loading.set(false);
      },
      error: () => { this.loading.set(false); this.po.error('Erro ao carregar produtos'); }
    });
  }

  onShowMore() { if (this.page() < this.totalPages()) { this.page.set(this.page() + 1); this.load(false); } }

  onNew() {
    this.form.reset({ id: null, name: '', price: 0, active: true });
    this.modal.open();
  }

  onEdit(id: string) {
    this.svc.getById(id).subscribe({
      next: p => {
        this.form.reset({ id: p.id, name: p.name, price: p.price, active: p.active });
        this.modal.open();
      },
      error: () => this.po.error('Não foi possível carregar o produto')
    });
  }

  private save() {
    const dto = this.form.getRawValue() as Product;
    const op$ = dto.id ? this.svc.update(dto.id, dto) : this.svc.create(dto);

    op$.subscribe({
      next: () => {
        this.po.success('Produto salvo com sucesso');
        this.modal.close();
        this.load(true);
      },
      error: () => this.po.error('Erro ao salvar produto')
    });
  }

  onDelete(id: string) {
    this.svc.delete(id).subscribe({
      next: () => { this.po.success('Excluído com sucesso'); this.load(true); },
      error: () => this.po.error('Erro ao excluir')
    });
  }
}
