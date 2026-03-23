import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, UserPayload, UsersResponse } from '../interfaces/user.interface';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private readonly baseUrl = 'https://peticiones.online/api/users';

  constructor(private readonly http: HttpClient) {}

  getUsers(page = 1, perPage = 8): Observable<UsersResponse> {
    return this.http.get<UsersResponse>(`${this.baseUrl}?page=${page}&per_page=${perPage}`);
  }

  getUserById(id: number | string): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/${id}`);
  }

  createUser(payload: UserPayload): Observable<User> {
    return this.http.post<User>(this.baseUrl, payload);
  }

  updateUser(id: number | string, payload: UserPayload): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/${id}`, payload);
  }

  deleteUser(id: number | string): Observable<User> {
    return this.http.delete<User>(`${this.baseUrl}/${id}`);
  }
}
