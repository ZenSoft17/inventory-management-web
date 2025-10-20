import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../config/environment';
import { User, UserCreate, UserUpdate } from '../models/user.model';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private apiUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  getUsers(): Observable<User[]> {
    return this.http.get<ApiResponse<User[]>>(this.apiUrl).pipe(
      map(response => response.data)
    );
  }

  getUser(id: number): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.apiUrl}/${id}`).pipe(
      map(response => response.data)
    );
  }

  createUser(data: UserCreate): Observable<User> {
    return this.http.post<ApiResponse<User>>(`${this.apiUrl}/register`, data).pipe(
      map(response => response.data)
    );
  }

  updateUser(id: number, data: UserUpdate): Observable<User> {
    return this.http.put<ApiResponse<User>>(`${this.apiUrl}/${id}`, data).pipe(
      map(response => response.data)
    );
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/${id}`);
  }
}
