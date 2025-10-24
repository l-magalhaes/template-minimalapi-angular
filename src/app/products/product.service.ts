import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../api.config';
import { Product, PagedResponse, Query } from './models';
@Injectable({ providedIn: 'root' }) export class ProductService {
  private base = `${environment.apiBaseUrl}/products`;
  constructor(private http: HttpClient) { }
  getPaged(q: Query): Observable<PagedResponse<Product>> {
    let params = new HttpParams();
    if (q.page) params = params.set('page', q.page);
    if (q.pageSize) params = params.set('pageSize', q.pageSize);
    if (q.search) params = params.set('search', q.search);
    if (q.sortBy) params = params.set('sortBy', q.sortBy);
    if (q.desc !== undefined) params = params.set('desc', q.desc);
    return this.http.get<PagedResponse<Product>>(this.base, { params });
  }
  getById(id: string) {
    return this.http.get<Product>(`${this.base}/${id}`);
  }

  create(body: Pick<Product, 'name' | 'price'>) {
    return this.http.post<Product>(this.base, body);
  }

  update(id: string, body: Pick<Product, 'name' | 'price'>) {
    return this.http.put<Product>(`${this.base}/${id}`, body);
  }

  delete(id: string) {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}