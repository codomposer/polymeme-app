import axios from "axios";
import cron from 'node-cron';

const startServer = () => {
  cron.schedule('* * * * *', async () => {
    console.log('Checking for expired markets...');
    axios.post('http://localhost:3000/api/market_expiration_check')
  });
}

startServer()