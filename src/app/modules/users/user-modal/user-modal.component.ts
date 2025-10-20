import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsersService } from '../../../core/services/users.service';
import { ToastService } from '../../../core/services/toast.service';
import { User } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-user-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-modal.component.html',
  styleUrls: ['./user-modal.component.css']
})
export class UserModalComponent implements OnInit {
  @Input() user: User | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  userForm: FormGroup;
  isLoading = false;
  isEditMode = false;

  constructor(
    private fb: FormBuilder,
    private usersService: UsersService,
    private authService: AuthService,
    private toast: ToastService
  ) {
    this.userForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    if (this.user) {
      this.isEditMode = true;
      this.userForm.patchValue({
        name: this.user.name,
        email: this.user.email
      });
      this.userForm.get('password')?.clearValidators();
      this.userForm.get('password')?.updateValueAndValidity();
    }
  }

  onSubmit(): void {
    if (this.userForm.valid) {
      this.isLoading = true;
      
      if (this.isEditMode && this.user) {
        const updateData = {
          name: this.userForm.value.name,
          email: this.userForm.value.email
        };
        
        this.usersService.updateUser(this.user.id, updateData).subscribe({
          next: () => {
            this.toast.success('Usuario actualizado correctamente');
            this.saved.emit();
          },
          error: (error) => {
            this.toast.error(error.error?.message || 'Error al actualizar usuario');
            this.isLoading = false;
          }
        });
      } else {
        const createData = {
          name: this.userForm.value.name,
          email: this.userForm.value.email,
          password: this.userForm.value.password
        };
        
        this.authService.register(createData).subscribe({
          next: () => {
            this.toast.success('Usuario creado correctamente');
            this.saved.emit();
          },
          error: (error) => {
            this.toast.error(error.error?.message || 'Error al crear usuario');
            this.isLoading = false;
          }
        });
      }
    }
  }

  onClose(): void {
    this.close.emit();
  }
}
