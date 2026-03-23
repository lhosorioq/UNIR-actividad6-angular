import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UsersService } from '../../services/users.service';
import { User } from '../../interfaces/user.interface';
import { AlertComponent } from '../../shared/alert/alert.component';
import { ConfirmModalComponent } from '../../shared/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-home',
  imports: [CommonModule, AlertComponent, ConfirmModalComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {
  users: User[] = [];
  isLoading = true;
  message = '';
  messageType: 'success' | 'danger' = 'success';
  currentPage = 1;
  totalPages = 1;
  pageNumbers: number[] = [];
  showDeleteModal = false;
  selectedUser?: User;

  constructor(
    private readonly usersService: UsersService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(page = this.currentPage): void {
    this.isLoading = true;
    this.usersService.getUsers(page).subscribe({
      next: (response) => {
        this.users = response.results ?? response.data ?? [];
        this.currentPage = response.page ?? page;
        this.totalPages = response.total_pages ?? 1;
        this.pageNumbers = Array.from({ length: this.totalPages }, (_, idx) => idx + 1);
        this.isLoading = false;
      },
      error: () => {
        this.messageType = 'danger';
        this.message = 'No se ha podido recuperar el listado de usuarios.';
        this.isLoading = false;
      }
    });
  }

  goToDetail(id: string): void {
    this.router.navigate(['/user', id]);
  }

  goToUpdate(id: string): void {
    this.router.navigate(['/updateuser', id]);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages || page === this.currentPage) {
      return;
    }
    this.loadUsers(page);
  }

  goToPreviousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  goToNextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  deleteUser(user: User): void {
    this.selectedUser = user;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.selectedUser = undefined;
  }

  confirmDelete(): void {
    if (!this.selectedUser) {
      return;
    }
    const user = this.selectedUser;
    this.usersService.deleteUser(user._id).subscribe({
      next: () => {
        this.messageType = 'success';
        this.message = `Usuario ${user.first_name} eliminado correctamente (respuesta mock).`;
        this.users = this.users.filter((item) => item._id !== user._id);
        this.cancelDelete();
      },
      error: () => {
        this.messageType = 'danger';
        this.message = `No se pudo eliminar al usuario ${user.first_name}.`;
        this.cancelDelete();
      }
    });
  }

  clearMessage(): void {
    this.message = '';
  }
}
