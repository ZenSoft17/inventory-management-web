import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductsService } from '../../core/services/products.service';
import { UsersService } from '../../core/services/users.service';
import { LogsService } from '../../core/services/logs.service';
import { Log } from '../../core/models/log.model';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  totalProducts = 0;
  totalUsers = 0;
  totalStock = 0;
  recentLogs: Log[] = [];
  users: Map<number, User> = new Map();
  isLoading = true;

  constructor(
    private productsService: ProductsService,
    private usersService: UsersService,
    private logsService: LogsService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.productsService.getProducts().subscribe({
      next: (products) => {
        this.totalProducts = products.length;
        this.totalStock = products.reduce((sum, p) => sum + Number(p.stock), 0);
      }
    });

    this.usersService.getUsers().subscribe({
      next: (users) => {
        this.totalUsers = users.length;
        users.forEach(user => this.users.set(user.id, user));
      }
    });

    this.logsService.getLogs().subscribe({
      next: (logs) => {
        this.recentLogs = logs
          .sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime())
          .slice(0, 5);
        this.isLoading = false;
      }
    });
  }

  getUserName(userId: number): string {
    const user = this.users.get(userId);
    return user ? user.name : `Usuario #${userId}`;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString('es-CO', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getActionIcon(action: string): string {
    if (action.includes('creado')) return '➕';
    if (action.includes('actualizado')) return '✏️';
    if (action.includes('eliminado')) return '🗑️';
    return '📝';
  }

  getActionColor(action: string): string {
    if (action.includes('creado')) return 'border-green-500';
    if (action.includes('actualizado')) return 'border-blue-500';
    if (action.includes('eliminado')) return 'border-red-500';
    return 'border-gray-500';
  }
}
