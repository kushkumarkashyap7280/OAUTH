import express from 'express';
import { googleLogin, getUserProfile ,logout} from '../controllers/user.controller.js';
import authMiddleware from '../middlewares/auth.middleware.js';

const userRouter = express.Router();

userRouter.get('/', (req, res) => {
  res.send('User route is working!');
});

userRouter.post('/googlelogin', googleLogin);
userRouter.get('/profile', authMiddleware, getUserProfile);
userRouter.post('/logout', authMiddleware, logout);





export default userRouter;
