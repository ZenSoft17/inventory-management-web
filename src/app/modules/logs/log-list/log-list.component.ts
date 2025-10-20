import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LogsService } from '../../../core/services/logs.service';
import { UsersService } from '../../../core/services/users.service';
import { ToastService } from '../../../core/services/toast.service';
import { Log } from '../../../core/models/log.model';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-log-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './log-list.component.html',
  styleUrls: ['./log-list.component.css']
})
export class LogListComponent implements OnInit {
  logs: Log[] = [];
  filteredLogs: Log[] = [];
  users: Map<number, User> = new Map();
  searchTerm = '';
  isLoading = true;

  constructor(
    private logsService: LogsService,
    private usersService: UsersService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.usersService.getUsers().subscribe({
      next: (users) => {
        users.forEach(user => this.users.set(user.id, user));
        this.loadLogs();
      },
      error: () => {
        this.loadLogs();
      }
    });
  }

  loadLogs(): void {
    this.isLoading = true;
    this.logsService.getLogs().subscribe({
      next: (logs) => {
        this.logs = logs.sort((a, b) => 
          new Date(b.created).getTime() - new Date(a.created).getTime()
        );
        this.filteredLogs = this.logs;
        this.isLoading = false;
      },
      error: (error) => {
        this.toast.error(error.error?.message || 'Error al cargar logs');
        this.isLoading = false;
      }
    });
  }

  filterLogs(): void {
    this.filteredLogs = this.logs.filter(log => {
      const userName = this.getUserName(log.user_id);
      return log.action.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
             userName.toLowerCase().includes(this.searchTerm.toLowerCase());
    });
  }

  getUserName(userId: number): string {
    const user = this.users.get(userId);
    return user ? user.name : `Usuario #${userId}`;
  }

  getUserEmail(userId: number): string {
    const user = this.users.get(userId);
    return user ? user.email : 'Desconocido';
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  getActionType(action: string): string {
    if (action.includes('creado')) return 'create';
    if (action.includes('actualizado')) return 'update';
    if (action.includes('eliminado')) return 'delete';
    return 'other';
  }

  getActionIcon(action: string): string {
    const type = this.getActionType(action);
    switch (type) {
      case 'create': return '➕';
      case 'update': return '✏️';
      case 'delete': return '🗑️';
      default: return '📝';
    }
  }

  getActionColor(action: string): string {
    const type = this.getActionType(action);
    switch (type) {
      case 'create': return 'border-green-500 bg-green-50';
      case 'update': return 'border-blue-500 bg-blue-50';
      case 'delete': return 'border-red-500 bg-red-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  }

  refreshLogs(): void {
    this.loadLogs();
    this.toast.info('Logs actualizados');
  }
}
