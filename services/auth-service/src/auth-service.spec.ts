import { UserRepository } from './repositories/user.repository';
import { AuthService } from './services/auth.service';
import { InMemoryEventBus } from '../../../packages/common/events';
import { UserRole } from '../../../packages/common/dto';

describe('AuthService Unit Tests', () => {
  let userRepo: UserRepository;
  let eventBus: InMemoryEventBus;
  let authService: AuthService;

  beforeEach(() => {
    userRepo = new UserRepository();
    eventBus = new InMemoryEventBus();
    authService = new AuthService(userRepo, eventBus);
  });

  test('should register a new user successfully', async () => {
    const result = await authService.register(
      'newuser@omniflex.io',
      'SecurePass123!',
      'Jane',
      'Doe',
      UserRole.CUSTOMER
    );

    expect(result.user).toBeDefined();
    expect(result.user.email).toBe('newuser@omniflex.io');
    expect(result.token).toBeDefined();
  });

  test('should throw error when registering existing email', async () => {
    await expect(
      authService.register('admin@omniflex.io', 'Pass123!', 'Admin', 'User')
    ).rejects.toThrow();
  });

  test('should authenticate user with valid credentials', async () => {
    const result = await authService.login('admin@omniflex.io', 'Admin@12345');
    expect(result.token).toBeDefined();
    expect(result.user.role).toBe(UserRole.ADMIN);
  });

  test('should reject invalid password', async () => {
    await expect(authService.login('admin@omniflex.io', 'WrongPassword')).rejects.toThrow();
  });

  test('should validate mock JWT token', async () => {
    const loginRes = await authService.login('admin@omniflex.io', 'Admin@12345');
    const validRes = await authService.validateToken(loginRes.token);
    expect(validRes.isValid).toBe(true);
    expect(validRes.user?.email).toBe('admin@omniflex.io');
  });
});
