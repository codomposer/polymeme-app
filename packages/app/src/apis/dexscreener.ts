import axios from 'axios';

export const fetchTokenDataByAccountAddress = async (tokenAddress: string) => {
  try {
    const response = await axios.get(`https://api.dexscreener.com/latest/dex/pairs/solana/${tokenAddress}`);
    return response.data;
  } catch (error: any) {
    throw new Error('Error fetching token data: ' + error.message);
  }
};

export const fetchTokenDataByMintAddress = async (mintAddress: string) => {
  try {
    const response = await axios.get(`https://api.dexscreener.com/latest/dex/tokens/${mintAddress}`);
    return response.data;
  } catch (error: any) {
    throw new Error('Error fetching token data: ' + error.message);
  }
};