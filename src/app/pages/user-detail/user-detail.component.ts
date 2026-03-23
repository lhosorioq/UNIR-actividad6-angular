import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { UsersService } from '../../services/users.service';
import { User } from '../../interfaces/user.interface';
import { AlertComponent } from '../../shared/alert/alert.component';
import { ConfirmModalComponent } from '../../shared/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-user-detail',
  imports: [CommonModule, AlertComponent, ConfirmModalComponent],
  templateUrl: './user-detail.component.html',
  styleUrl: './user-detail.component.scss'
})
export class UserDetailComponent {
  user?: User;
  userKey = '';
  isLoading = true;
  message = '';
  messageType: 'success' | 'danger' = 'danger';
  showDeleteModal = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly usersService: UsersService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (!id) {
      this.message = 'El identificador del usuario no es válido.';
      this.isLoading = false;
      return;
    }
    this.userKey = id;

    this.usersService.getUserById(id).subscribe({
      next: (response) => {
        this.user = response;
        this.isLoading = false;
      },
      error: () => {
        this.message = 'No se ha podido recuperar el usuario.';
        this.isLoading = false;
      }
    });
  }

  goHome(): void {
    this.router.navigate(['/home']);
  }

  goUpdate(): void {
    if (!this.user) {
      return;
    }
    this.router.navigate(['/updateuser', this.userKey]);
  }

  deleteUser(): void {
    if (!this.user) {
      return;
    }
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (!this.user) {
      return;
    }
    this.usersService.deleteUser(this.userKey).subscribe({
      next: () => {
        this.messageType = 'success';
        this.message = 'Usuario eliminado correctamente (respuesta mock). Redirigiendo...';
        this.showDeleteModal = false;
        setTimeout(() => this.router.navigate(['/home']), 900);
      },
      error: () => {
        this.messageType = 'danger';
        this.message = 'No se ha podido eliminar el usuario.';
        this.showDeleteModal = false;
      }
    });
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
  }

  clearMessage(): void {
    this.message = '';
  }
}
