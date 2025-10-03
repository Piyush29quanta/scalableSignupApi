import express from 'express';
import 'dotenv/config';
import connectDB from './config/db.js';
import userRouter from './routes/userRoute.js';

const app = express();
const port = process.env.PORT || 4000;
connectDB();

app.use(express.json());
app.use('/api/v1/users', userRouter);



app.get('/', (req, res)=>{
    res.status(200).send('Welcome to the Signup API');
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});