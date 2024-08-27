/* eslint-disable react-hooks/exhaustive-deps */
import { useWallet } from '@solana/wallet-adapter-react';
import useProgram from 'hooks/useProgram';
import { buy, sell } from 'libs/methods';
import { useEffect, useState } from 'react';
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import useFetchVault from 'hooks/useFetchVault';
import useFetchMarkets from 'hooks/useFetchMarkets';
import { getMarketPda } from 'libs/utils';
import { BN } from '@coral-xyz/anchor';

export default function Home() {
  const wallet = useWallet();
  const program = useProgram();
  const [reload, setReload] = useState({});
  const [marketName, setMarketName] = useState('');
  const [marketPda] = getMarketPda(marketName);
  const { vault } = useFetchVault(reload);
  const { market, markets } = useFetchMarkets(reload, marketName);
  const [yesOrNo, setYesOrNo] = useState(true);
  const [amount, setAmount] = useState(0);

  const handleBuy = async () => {
    if (!program || !vault || !market) return;

    const tokeMint = yesOrNo ? market.yesTokenMint : market.noTokenMint;
    await buy(wallet, program, marketPda, vault.feeWallet, tokeMint, new BN(amount * 1e9));
    setReload({});
  }

  const handleSell = async () => {
    if (!program || !vault || !market) return;

    const tokeMint = yesOrNo ? market.yesTokenMint : market.noTokenMint;
    await sell(wallet, program, marketPda, vault.feeWallet, tokeMint, new BN(amount * 1e9));
    setReload({});
  }

  useEffect(() => {
    if (market) {
      const totalSupply = yesOrNo ? market.yesTokenSupply : market.noTokenSupply;
      const price = (market.curveParamA.toNumber() * (totalSupply.toNumber() / 1e9) ** 2) + market.curveParamB.toNumber();
      console.log(price);
    }
  }, [amount, market, yesOrNo]);

  return (
    <div className='flex flex-col gap-2'>
      <div>
        <WalletMultiButton />
      </div>
      <div className='flex flex-col gap-2'>
        <label>Market Name:</label>
        <select
          value={marketName}
          onChange={(e) => setMarketName(e.target.value)}
          className='p-2 border rounded w-fit'
        >
          <option value='' disabled>Select a market</option>
          {markets && markets.map(market => (
            <option key={market.marketName} value={market.marketName}>
              {market.marketName}
            </option>
          ))}
        </select>
      </div>

      {market && (
        <>
          <div className='flex gap-4 items-center'>
            <label>Prediction:</label>
            <label>
              <input
                type='radio'
                name='prediction'
                className='mr-2'
                checked={yesOrNo}
                onChange={() => setYesOrNo(true)}
              />
              Yes
            </label>
            <label>
              <input
                type='radio'
                className='mr-2'
                name='prediction'
                checked={!yesOrNo}
                onChange={() => setYesOrNo(false)}
              />
              No
            </label>
          </div>

          <div className='flex flex-col gap-2'>
            <label>Amount:</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              className='p-2 border rounded'
              min="0"
              step="0.01"
              placeholder="Enter amount"
            />
          </div>

          <div className='flex gap-4 mt-4'>
            <button
              onClick={handleBuy}
              className='p-2 bg-green-500 text-white rounded hover:bg-green-600'
            >
              Buy
            </button>
            <button
              onClick={handleSell}
              className='p-2 bg-red-500 text-white rounded hover:bg-red-600'
            >
              Sell
            </button>
          </div>
        </>
      )}
    </div>
  )
}
