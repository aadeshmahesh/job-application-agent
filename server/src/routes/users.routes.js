import { Router } from 'express';
import { getUser, loginUser, registerUser } from '../controllers/users.controller.js';
import { loginUserSchema, registerUserSchema } from '../validators/users.validator.js';
import { validate } from '../middleware/validate.js';

const usersRoutes = Router();

usersRoutes.post('/', getUser);
usersRoutes.post('/register', validate(registerUserSchema), registerUser);
usersRoutes.post('/login', validate(loginUserSchema), loginUser);


export default usersRoutes;