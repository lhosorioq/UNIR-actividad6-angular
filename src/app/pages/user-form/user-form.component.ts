import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { inject } from '@angular/core';
import { UsersService } from '../../services/users.service';
import { UserPayload } from '../../interfaces/user.interface';
import { AlertComponent } from '../../shared/alert/alert.component';

@Component({
  selector: 'app-user-form',
  imports: [CommonModule, ReactiveFormsModule, AlertComponent],
  templateUrl: './user-form.component.html',
  styleUrl: './user-form.component.scss'
})
export class UserFormComponent {
  private readonly fb = inject(FormBuilder);
  form = this.buildForm();

  isEditMode = false;
  userId = '';
  isSubmitting = false;
  isLoading = false;
  message = '';
  messageType: 'success' | 'danger' = 'success';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly usersService: UsersService
  ) {}

  private buildForm() {
    return this.fb.group({
      first_name: ['', [Validators.required]],
      last_name: ['', [Validators.required]],
      username: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      image: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.isEditMode = this.router.url.includes('/updateuser/') && !!id;
    this.userId = id;

    if (!this.isEditMode) {
      return;
    }

    this.isLoading = true;
    this.usersService.getUserById(id).subscribe({
      next: (user) => {
        this.form.patchValue({
          first_name: user.first_name,
          last_name: user.last_name,
          username: user.username,
          email: user.email,
          image: user.image,
          password: '1234'
        });
        this.isLoading = false;
      },
      error: () => {
        this.messageType = 'danger';
        this.message = 'No se han podido cargar los datos del usuario.';
        this.isLoading = false;
      }
    });
  }

  get title(): string {
    return this.isEditMode ? 'Actualizar usuario' : 'Nuevo usuario';
  }

  get submitLabel(): string {
    return this.isEditMode ? 'Actualizar' : 'Guardar';
  }

  hasError(controlName: string, errorName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.touched && control.hasError(errorName);
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    this.isSubmitting = true;
    const payload = this.form.getRawValue() as UserPayload;

    const request$ = this.isEditMode
      ? this.usersService.updateUser(this.userId, payload)
      : this.usersService.createUser(payload);

    request$.subscribe({
      next: (response) => {
        this.messageType = 'success';
        this.message = this.isEditMode
          ? `Usuario actualizado correctamente con id ${response.id} (respuesta mock).`
          : `Usuario creado correctamente con id ${response.id} (respuesta mock).`;
        this.isSubmitting = false;
        if (!this.isEditMode) {
          this.form.reset();
        }
      },
      error: () => {
        this.messageType = 'danger';
        this.message = this.isEditMode
          ? 'No se ha podido actualizar el usuario.'
          : 'No se ha podido crear el usuario.';
        this.isSubmitting = false;
      }
    });
  }

  goHome(): void {
    this.router.navigate(['/home']);
  }

  clearMessage(): void {
    this.message = '';
  }
}
