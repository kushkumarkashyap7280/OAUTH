import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config({ path: './.env' });



const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors(
  {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  }
));




import connectDB from './config/db.config.js';

connectDB().then(() => {
  app.listen(process.env.PORT || 5000, () => {
    console.log('Server is running at http://localhost:5000');
  });
});


import userRouter from './routes/user.routes.js';

app.use('/api/v1/users', userRouter);


