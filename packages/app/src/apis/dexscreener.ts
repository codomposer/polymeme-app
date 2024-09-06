import axios from 'axios';

export const fetchTokenDataByAccountAddressAPI = async (tokenAddress: string) => {
  try {
    if (!tokenAddress) {
      return
    }

    const response = await axios.get(`https://api.dexscreener.com/latest/dex/pairs/solana/${tokenAddress}`);
    return response.data;
  } catch (error: any) {
    throw new Error('Error fetching token data: ' + error.message);
  }
};

export const fetchTokenDataByMintAddressAPI = async (mintAddress: string) => {
  try {
    if (!mintAddress) {
      return
    }

    const response = await axios.get(`https://api.dexscreener.com/latest/dex/tokens/${mintAddress}`);
    return response.data;
  } catch (error: any) {
    throw new Error('Error fetching token data: ' + error.message);
  }
};