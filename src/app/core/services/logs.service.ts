import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../config/environment';
import { Log } from '../models/log.model';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class LogsService {
  private apiUrl = `${environment.apiUrl}/logs`;

  constructor(private http: HttpClient) {}

  getLogs(): Observable<Log[]> {
    return this.http.get<ApiResponse<Log[]>>(this.apiUrl).pipe(
      map(response => response.data)
    );
  }

  filterLogs(filters: any): Observable<Log[]> {
    return this.http.post<ApiResponse<Log[]>>(`${this.apiUrl}/filter`, filters).pipe(
      map(response => response.data)
    );
  }
}
