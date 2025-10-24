export interface Product { id: string; name: string; price: number; active: boolean; createdAtUtc: string; }
export interface PagedResponse<T> { items: T[]; page: number; pageSize: number; totalItems: number; totalPages: number; }
export interface Query { page?: number; pageSize?: number; search?: string | null; sortBy?: 'name' | 'price' | 'created'; desc?: boolean; }