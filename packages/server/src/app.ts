import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { getAllMarkets, getMarketByPDA } from './controllers/marketController';
require("dotenv").config();

const app = express();
app.use(bodyParser.json());

app.use(cors())

app.get('/markets', getAllMarkets);
app.get('/markets/:pda', getMarketByPDA);

export default app;
