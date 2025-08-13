import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { User, LoginCredentials, AuthResponse, AuthState, UserRole } from '../../shared/models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'auth_user';

  // Private signals for state management
  private _user = signal<User | null>(null);
  private _token = signal<string | null>(null);
  private _isLoading = signal(false);
  private _error = signal<string | null>(null);

  // Public readonly signals
  user = this._user.asReadonly();
  token = this._token.asReadonly();
  isLoading = this._isLoading.asReadonly();
  error = this._error.asReadonly();

  // Computed signals
  isAuthenticated = computed(() => !!this._user() && !!this._token());
  isAdmin = computed(() => this._user()?.role === UserRole.ADMIN);
  isManager = computed(() => {
    const role = this._user()?.role;
    return role === UserRole.ADMIN || role === UserRole.MANAGER;
  });

  authState = computed<AuthState>(() => ({
    user: this._user(),
    token: this._token(),
    isAuthenticated: this.isAuthenticated(),
    isLoading: this._isLoading(),
    error: this._error()
  }));

  constructor(private router: Router) {
    this.initializeAuth();
  }

  private initializeAuth(): void {
    const token = localStorage.getItem(this.TOKEN_KEY);
    const userStr = localStorage.getItem(this.USER_KEY);

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this._token.set(token);
        this._user.set(user);
      } catch (error) {
        this.clearAuthData();
      }
    }
  }

  async login(credentials: LoginCredentials): Promise<boolean> {
    this._isLoading.set(true);
    this._error.set(null);

    try {
      // Simulate API call
      const response = await this.simulateLogin(credentials);
      
      if (response) {
        this.setAuthData(response);
        return true;
      } else {
        this._error.set('Invalid email or password');
        return false;
      }
    } catch (error) {
      this._error.set('Login failed. Please try again.');
      return false;
    } finally {
      this._isLoading.set(false);
    }
  }

  async logout(): Promise<void> {
    this._isLoading.set(true);

    try {
      // Simulate API call for logout
      await new Promise(resolve => setTimeout(resolve, 500));
      
      this.clearAuthData();
      this.router.navigate(['/auth']);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this._isLoading.set(false);
    }
  }

  async refreshToken(): Promise<boolean> {
    const currentToken = this._token();
    if (!currentToken) return false;

    try {
      // Simulate token refresh
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, this would call the refresh endpoint
      return true;
    } catch (error) {
      this.clearAuthData();
      return false;
    }
  }

  async resetPassword(email: string): Promise<boolean> {
    this._isLoading.set(true);
    this._error.set(null);

    try {
      // Simulate password reset API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      return true;
    } catch (error) {
      this._error.set('Password reset failed. Please try again.');
      return false;
    } finally {
      this._isLoading.set(false);
    }
  }

  clearError(): void {
    this._error.set(null);
  }

  private setAuthData(response: AuthResponse): void {
    this._user.set(response.user);
    this._token.set(response.token);
    
    localStorage.setItem(this.TOKEN_KEY, response.token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
  }

  private clearAuthData(): void {
    this._user.set(null);
    this._token.set(null);
    
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  private async simulateLogin(credentials: LoginCredentials): Promise<AuthResponse | null> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock authentication - in real app, this would be an HTTP call
    if (credentials.email === 'admin@liftednetcom.com' && credentials.password === 'admin123') {
      return {
        user: {
          id: '1',
          email: 'admin@liftednetcom.com',
          firstName: 'Admin',
          lastName: 'User',
          role: UserRole.ADMIN,
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=face',
          isActive: true,
          createdAt: new Date('2023-01-01'),
          lastLogin: new Date()
        },
        token: 'mock_jwt_token_' + Date.now(),
        refreshToken: 'mock_refresh_token_' + Date.now(),
        expiresIn: 3600
      };
    }

    if (credentials.email === 'manager@liftednetcom.com' && credentials.password === 'manager123') {
      return {
        user: {
          id: '2',
          email: 'manager@liftednetcom.com',
          firstName: 'Manager',
          lastName: 'User',
          role: UserRole.MANAGER,
          avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop&crop=face',
          isActive: true,
          createdAt: new Date('2023-01-01'),
          lastLogin: new Date()
        },
        token: 'mock_jwt_token_' + Date.now(),
        refreshToken: 'mock_refresh_token_' + Date.now(),
        expiresIn: 3600
      };
    }

    return null;
  }
}

