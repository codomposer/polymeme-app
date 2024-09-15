import axios from "axios";
import cron from "node-cron";

const startServer = async () => {
  cron.schedule("* * * * *", async () => {
    try {
      console.log("Checking for expired markets in devlopment...");
      const res = await axios.post(
        "https://dev--polymeme-development.us-central1.hosted.app/api/market_expiration_check"
      );
      console.log("result", res.data);
    } catch (err) {
      console.log("error:", err);
    }
  });

  cron.schedule("* * * * *", async () => {
    try {
      console.log("Checking for expired markets in local...");
      const res = await axios.post(
        "http://localhost:3000/api/market_expiration_check"
      );
      console.log("result", res.data);
    } catch (err) {
      console.log("error:", err);
    }
  });
};

startServer();
