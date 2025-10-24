import { Component, EventEmitter, Input, OnChanges, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PoButtonModule, PoFieldModule, PoNotificationService } from '@po-ui/ng-components';
import { ProductService } from './product.service';
import { firstValueFrom } from 'rxjs';
@Component({
  standalone: true, selector: 'app-product-form', imports: [CommonModule, ReactiveFormsModule, PoFieldModule, PoButtonModule],
  template: `
<form [formGroup]="form" (ngSubmit)="save()" class="po-row" style="min-width:300px;">
  <div class="po-sm-12"><po-input p-label="Nome" formControlName="name" p-required></po-input></div>
  <div class="po-sm-12"><po-number p-label="Preço" formControlName="price" p-decimals-length="2" p-required></po-number></div>
  <div class="po-sm-12" style="margin-top:16px;">
    <button class="po-button po-button-primary" type="submit" >Salvar</button>
    <button class="po-button" type="button" (click)="cancel.emit()">Cancelar</button>
  </div>
</form>`})
export class ProductFormComponent implements OnChanges {
  @Input() id: string | null = null; @Output() saved = new EventEmitter<void>(); @Output() cancel = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private svc = inject(ProductService);
  private po = inject(PoNotificationService);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    price: [0, [Validators.required, Validators.min(0)]]
  });

  ngOnChanges() {
    if (this.id) {
      this.svc.getById(this.id).subscribe(p => this.form.patchValue({ name: p.name, price: p.price }));
    } else {
      this.form.reset({ name: '', price: 0 });
    }
  }

  async save() {
    try {
      const v = this.form.value as any;
      if (this.id)
        await firstValueFrom(this.svc.update(this.id, { name: v.name, price: v.price }));
      else
        await firstValueFrom(this.svc.create({ name: v.name, price: v.price }));

      this.po.success('Salvo com sucesso!'); this.saved.emit();
    } catch {
      this.po.error('Erro ao salvar');
    }
  }
}