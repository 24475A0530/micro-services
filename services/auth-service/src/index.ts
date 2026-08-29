import express from 'express';
import { UserRepository } from './repositories/user.repository';
import { AuthService } from './services/auth.service';
import { AuthController } from './controllers/auth.controller';
import { InMemoryEventBus } from '../../../packages/common/events';
import { correlationMiddleware } from '../../../packages/common/tracing';
import { Logger } from '../../../packages/common/logger';

const app = express();
const PORT = process.env.PORT || 3001;
const logger = new Logger('AuthServiceMain');

app.use(express.json());
app.use(correlationMiddleware);

const userRepo = new UserRepository();
const eventBus = new InMemoryEventBus();
const authService = new AuthService(userRepo, eventBus);
const authController = new AuthController(authService);

// Routes
app.post('/api/v1/auth/register', authController.register);
app.post('/api/v1/auth/login', authController.login);
app.post('/api/v1/auth/validate', authController.validateToken);
app.get('/api/v1/auth/profile/:userId', authController.getProfile);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'auth-service', timestamp: new Date().toISOString() });
});

export { app, authService, userRepo };

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`Auth Service running on HTTP port ${PORT}`);
  });
}
