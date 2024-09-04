import axios from 'axios';

export const fetchTokenData = async (tokenAddress: string) => {
  try {
    const response = await axios.get(`https://api.dexscreener.com/latest/dex/pairs/solana/${tokenAddress}`);
    return response.data;
  } catch (error: any) {
    throw new Error('Error fetching token data: ' + error.message);
  }
};