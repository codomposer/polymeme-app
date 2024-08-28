/* eslint-disable react-hooks/exhaustive-deps */
import { useWallet } from "@solana/wallet-adapter-react";
import useProgram from "hooks/useProgram";
import { buy, resolveOutcome, sell, withdraw } from "libs/methods";
import { useMemo, useState } from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import useFetchVault from "hooks/useFetchVault";
import useFetchMarkets from "hooks/useFetchMarkets";
import { getMarketPda } from "libs/utils";
import { BN } from "@coral-xyz/anchor";
import useBalance from "hooks/useBalance";
import moment from "moment";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const wallet = useWallet();
  const program = useProgram();
  const navigate = useNavigate();
  const [reload, setReload] = useState({});
  const [marketName, setMarketName] = useState("");
  const [marketPda] = getMarketPda(marketName);
  const { vault } = useFetchVault(reload);
  const { market, markets } = useFetchMarkets(reload, marketName);
  const [yesOrNo, setYesOrNo] = useState(true);
  const [amount, setAmount] = useState(0);
  const { yesBalance, noBalance } = useBalance({ market });
  const isMarketCreator =
    market && market.creator.toString() === wallet.publicKey?.toString();

  const isResolved = useMemo(() => {
    if (market) {
      if (market.winTokenMint.toString() === market.yesTokenMint.toString()) {
        return 1;
      }
      if (market.winTokenMint.toString() === market.noTokenMint.toString()) {
        return 2;
      }
    }
    return 0;
  }, [market]);

  const handleBuy = async () => {
    if (!program || !vault || !market) return;

    const tokeMint = yesOrNo ? market.yesTokenMint : market.noTokenMint;
    const res = await buy(
      wallet,
      program,
      marketPda,
      vault.feeWallet,
      tokeMint,
      new BN(amount * 1e9)
    );
    if (res) {
      setReload({});
      toast.success("Success");
    } else {
      toast.error("Failed");
    }
  };

  const handleSell = async () => {
    if (!program || !vault || !market) return;

    const tokeMint = yesOrNo ? market.yesTokenMint : market.noTokenMint;
    const res = await sell(
      wallet,
      program,
      marketPda,
      vault.feeWallet,
      tokeMint,
      new BN(amount * 1e9)
    );
    if (res) {
      setReload({});
      toast.success("Success");
    } else {
      toast.error("Failed");
    }
  };

  const handleWithdraw = async () => {
    if (!program || !vault || !market) return;

    const res = await withdraw(wallet, program, marketPda, market.winTokenMint);
    if (res) {
      setReload({});
      toast.success("Success");
    } else {
      toast.error("Failed");
    }
  };

  const { yesPrice, noPrice } = useMemo(() => {
    if (market) {
      const yesPrice =
        market.curveParamA.toNumber() *
          (market.yesTokenSupply.toNumber() / 1e9) ** 2 +
        market.curveParamB.toNumber();
      const noPrice =
        market.curveParamA.toNumber() *
          (market.noTokenSupply.toNumber() / 1e9) ** 2 +
        market.curveParamB.toNumber();
      return { yesPrice, noPrice };
    }
    return { yesPrice: 0, noPrice: 0 };
  }, [amount, market, yesOrNo]);

  const handleResolveOutcome = async () => {
    if (!program || !market || !isMarketCreator) return;

    const price = 1000000;
    const res = await resolveOutcome(
      wallet,
      program,
      marketPda,
      market.queryTokenMint,
      new BN(price)
    );
    if (res) {
      setReload({});
      toast.success("Success");
    } else {
      toast.error("Failed");
    }
  };

  const handleCreateMarket = () => {
    navigate("/create");
  };

  console.log("market", market);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-4">
        <WalletMultiButton />
        <button
          className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          onClick={handleCreateMarket}
        >
          Create Market
        </button>
      </div>
      <div className="flex flex-col gap-2">
        <label>Market Name:</label>
        <select
          value={marketName}
          onChange={(e) => setMarketName(e.target.value)}
          className="p-2 border rounded w-fit"
        >
          <option value="" disabled>
            Select a market
          </option>
          {markets &&
            markets.map((market) => (
              <option key={market.marketName} value={market.marketName}>
                {market.marketName}
              </option>
            ))}
        </select>
      </div>

      {market && (
        <>
          {!!isResolved && (
            <label>Win token: {isResolved === 1 ? "YES" : "NO"}</label>
          )}
          {!isResolved && (
            <label>
              {market?.expiresAt.toNumber() * 1000 <= new Date().getTime()
                ? "Expired"
                : "Expires"}{" "}
              {moment(market.expiresAt.toNumber() * 1000).fromNow()}
            </label>
          )}
          <a
            href={`https://explorer.solana.com/address/${market.yesTokenMint.toString()}?cluster=devnet`}
            className="underline hover:text-blue-600"
            target="__blank"
          >
            YES Token Mint Address: {market.yesTokenMint.toString()}
          </a>
          <a
            href={`https://explorer.solana.com/address/${market.noTokenMint.toString()}?cluster=devnet`}
            className="underline hover:text-blue-600"
            target="__blank"
          >
            No Token Mint Address: {market.noTokenMint.toString()}
          </a>
          <label>YES Total Supply: {market.yesTokenSupply / 1e9} YES</label>
          <label>NO Total Supply: {market.noTokenSupply / 1e9} NO</label>
          <label>Price per YES token: {yesPrice / 1e9} SOL</label>
          <label>Price per NO token: {noPrice / 1e9} SOL</label>
          <label>YES Balance: {yesBalance}</label>
          <label>NO Balance: {noBalance}</label>
          <div className="flex gap-4 items-center">
            <label>Prediction:</label>
            <label>
              <input
                type="radio"
                name="prediction"
                className="mr-2"
                checked={yesOrNo}
                onChange={() => setYesOrNo(true)}
              />
              YES
            </label>
            <label>
              <input
                type="radio"
                className="mr-2"
                name="prediction"
                checked={!yesOrNo}
                onChange={() => setYesOrNo(false)}
              />
              NO
            </label>
          </div>

          <div className="flex gap-2 items-center">
            <label>Sol Amount:</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
              className="p-2 border rounded"
              min="0"
              step="0.01"
              placeholder="Enter amount"
            />
            <label>SOL({yesOrNo ? "YES" : "NO"})</label>
          </div>

          {!isResolved ? (
            <div className="flex gap-4 mt-4">
              <button
                onClick={handleBuy}
                className="p-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Buy
              </button>
              <button
                onClick={handleSell}
                className="p-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Sell
              </button>
            </div>
          ) : (
            <button
              onClick={handleWithdraw}
              className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Withdraw
            </button>
          )}
        </>
      )}

      {!isResolved &&
        market?.expiresAt.toNumber() * 1000 <= new Date().getTime() && (
          <>
            <button
              onClick={handleResolveOutcome}
              className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Resolve Outcome
            </button>
          </>
        )}
    </div>
  );
}
