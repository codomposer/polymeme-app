/* eslint-disable react-hooks/exhaustive-deps */
import { useWallet } from '@solana/wallet-adapter-react';
import useProgram from 'hooks/useProgram';
import { buy, sell } from 'libs/methods';
import { useState } from 'react';
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import useFetchVault from 'hooks/useFetchVault';
import useFetchMarkets from 'hooks/useFetchMarkets';
import { getMarketPda } from 'libs/utils';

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
    await buy(wallet, program, marketPda, vault.feeWallet, tokeMint, amount);
    setReload({});
  }

  const handleSell = async () => {
    if (!program || !vault || !market) return;

    const tokeMint = yesOrNo ? market.yesTokenMint : market.noTokenMint;
    await sell(wallet, program, marketPda, vault.feeWallet, tokeMint, amount);
    setReload({});
  }

  return (
    <div className='flex flex-col gap-2'>
      <div>
        <WalletMultiButton />
      </div>
      <div>
        Market Name:
        <select value={marketName} onChange={(e) => setMarketName(e.target.value)}>
          {markets && markets.map(market => (
            <option key={market.marketName} value={market.marketName}>{market.marketName}</option>
          ))}
        </select>
      </div>

      {market &&
        <div>
          Yes <input type='radio' checked={yesOrNo} onChange={(e) => setYesOrNo(e.target.checked)} />
          No <input type='radio' checked={!yesOrNo} onChange={(e) => setYesOrNo(!e.target.checked)} />
        </div>
      }

      {/* <input value={tokenAddress} onChange={(e) => setTokenAddress(e.target.value)} type="text" className={isSol ? 'hidden' : ''} />
      Amount: <input value={amount} onChange={(e) => setAmount(parseFloat(e.target.value) || 0.0)} type="number" />
      <button onClick={handleFund}>Fund</button> */}


    </div>
  )
}
