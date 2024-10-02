import * as anchor from "@coral-xyz/anchor";
import { assert, expect } from "chai";
import { SystemProgram, Keypair, PublicKey } from "@solana/web3.js";
import { Polymeme } from "../target/types/polymeme";
import { createAssociatedTokenAccountInstruction } from "@solana/spl-token";

describe("polymeme", () => {
  // Set up the provider to use the local environment
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  // Check if the provider is localnet
  const rpcUrl = provider.connection.rpcEndpoint;

  const LOCALNET_URL = "http://localhost:8899";

  // if (rpcUrl !== LOCALNET_URL) {
  //   console.error(
  //     `Test can only be run on localnet. Current RPC URL is: ${rpcUrl}`
  //   );
  //   process.exit(1); // Exit the script with a failure code
  // }

  const program = anchor.workspace.Polymeme as anchor.Program<Polymeme>;

  const authority = program.provider.publicKey;
  const creator = Keypair.generate();
  const buyer = Keypair.generate();
  const seller = Keypair.generate();
  let backend = Keypair.generate();

  let vault: PublicKey;
  let market: PublicKey;
  let yesTokenMint: Keypair;
  let noTokenMint: Keypair;
  let buyerYesAta: PublicKey;
  let buyerNoAta: PublicKey;
  let sellerYesAta: PublicKey;
  let sellerNoAta: PublicKey;

  const [vaultPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault")],
    program.programId
  );
  vault = vaultPda;

  // Function to transfer 1 SOL from provider's wallet to seller
  const transferSol = async (destination: PublicKey, amountSol: number) => {
    const transaction = new anchor.web3.Transaction().add(
      anchor.web3.SystemProgram.transfer({
        fromPubkey: provider.wallet.publicKey,
        toPubkey: destination,
        lamports: amountSol * anchor.web3.LAMPORTS_PER_SOL,
      })
    );

    // Sign and send the transaction
    await provider.sendAndConfirm(transaction);
  };

  // Function to withdraw SOL from buyer/seller's wallet to a destination (provider wallet in this case)
  const withdrawSol = async (
    source: Keypair,
    destination: PublicKey,
    amountSol: number
  ) => {
    const transaction = new anchor.web3.Transaction().add(
      anchor.web3.SystemProgram.transfer({
        fromPubkey: source.publicKey,
        toPubkey: destination,
        lamports: amountSol * anchor.web3.LAMPORTS_PER_SOL,
      })
    );

    // Sign and send the transaction
    await provider.sendAndConfirm(transaction, [source]); // Signing with seller's wallet
  };

  it("Funds", async () => {
    // Transfer 0.01 SOL to the seller's account
    await transferSol(seller.publicKey, 0.01);

    // Transfer 0.001) SOL to the buyer's account
    await transferSol(buyer.publicKey, 0.001);

    // Transfer 0.1 SOL to the creator's account
    await transferSol(creator.publicKey, 0.05);

    // Check the balance of the seller's account
    let balance = await provider.connection.getBalance(seller.publicKey);
    assert.equal(
      balance,
      0.01 * anchor.web3.LAMPORTS_PER_SOL,
      "Seller should have 0.01 SOL"
    );

    // Check the balance of the buyer's account
    balance = await provider.connection.getBalance(buyer.publicKey);
    assert.equal(
      balance,
      0.001 * anchor.web3.LAMPORTS_PER_SOL,
      "Seller should have 0.001 SOL"
    );

    // Check the balance of the creator's account
    balance = await provider.connection.getBalance(creator.publicKey);
    assert.equal(
      balance,
      0.05 * anchor.web3.LAMPORTS_PER_SOL,
      "Creator should have 0.05 SOL"
    );
  });

  it("Initializes the vault", async () => {
    const feeWallet = Keypair.generate().publicKey;
    const backendWallet = backend.publicKey;

    await program.methods
      .initializeVault({
        feeWallet: feeWallet,
        creationFee: new anchor.BN(10000000), // 0.01 SOL
        swapFeePercent: 100, // 1%
        backendWallet: backendWallet,
      })
      .accounts({
        authority,
        vault: vault,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    const vaultAccount = await program.account.vault.fetch(vault);
    assert.ok(vaultAccount.authority.equals(authority));
    assert.ok(vaultAccount.feeWallet.equals(feeWallet));
    assert.ok(vaultAccount.backendWallet.equals(backendWallet));
    assert.equal(vaultAccount.creationFee.toNumber(), 10000000);
    assert.equal(vaultAccount.swapFeePercent, 100);
  });

  // it("Updates the vault", async () => {
  //   const newFeeWallet = Keypair.generate().publicKey;
  //   const newBackendWallet = Keypair.generate();
  //   backend = newBackendWallet;

  //   await program.methods
  //     .updateVault({
  //       feeWallet: newFeeWallet,
  //       creationFee: new anchor.BN(2000000), // 0.002 SOL
  //       swapFeePercent: 200, // 2%
  //       backendWallet: newBackendWallet.publicKey,
  //     })
  //     .accounts({
  //       authority: authority,
  //       vault: vault,
  //     })
  //     .rpc();

  //   const vaultAccount = await program.account.vault.fetch(vault);
  //   assert.ok(vaultAccount.feeWallet.equals(newFeeWallet));
  //   assert.ok(vaultAccount.backendWallet.equals(newBackendWallet.publicKey));
  //   assert.equal(vaultAccount.creationFee.toNumber(), 2000000);
  //   assert.equal(vaultAccount.swapFeePercent, 200);
  // });

  it("1.1. Test creating a new market with valid parameters", async () => {
    const markets = await program.account.market.all();
    const marketName = "Test Market" + markets.length;
    const [marketPda] = await PublicKey.findProgramAddress(
      [Buffer.from("market"), Buffer.from(marketName)],
      program.programId
    );
    market = marketPda;

    yesTokenMint = Keypair.generate();
    noTokenMint = Keypair.generate();

    await program.methods
      .createPrediction({
        name: marketName,
        description: "Test description",
        iconUrl: "test icon image url",
        bannerUrl: "test banner image url",
        marketType: 1,
        expiresAt: new anchor.BN(Math.floor(Date.now() / 1000) + 3600), // 1 hour from now
        queryTokenMint: Keypair.generate().publicKey,
        query: 4,
        target: new anchor.BN(1000000),
        curveParamA: new anchor.BN(10),
        curveParamB: new anchor.BN(1000000),
      })
      .accounts({
        creator: creator.publicKey,
        vault: vault,
        feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
        market: market,
        yesTokenMint: yesTokenMint.publicKey,
        noTokenMint: noTokenMint.publicKey,
        tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .signers([creator, yesTokenMint, noTokenMint])
      .rpc();

    const marketAccount = await program.account.market.fetch(market);
    assert.ok(marketAccount.creator.equals(creator.publicKey));
    assert.equal(marketAccount.name, marketName);
    assert.ok(marketAccount.yesTokenMint.equals(yesTokenMint.publicKey));
    assert.ok(marketAccount.noTokenMint.equals(noTokenMint.publicKey));
    assert.equal(marketAccount.iconUrl, "test icon image url");
    assert.equal(marketAccount.bannerUrl, "test banner image url");
  });

  // it("1.5. Test creating a new manual market with valid parameters", async () => {
  //   const markets = await program.account.market.all();
  //   const marketName = "Test Manual Market" + markets.length;
  //   const [marketPda] = await PublicKey.findProgramAddress(
  //     [Buffer.from("market"), Buffer.from(marketName)],
  //     program.programId
  //   );
  //   market = marketPda;

  //   yesTokenMint = Keypair.generate();
  //   noTokenMint = Keypair.generate();

  //   await program.methods
  //     .createPrediction({
  //       name: marketName,
  //       description: "Test Manual Market description",
  //       marketType: 2,
  //       iconUrl: "test icon image url",
  //       bannerUrl: "test banner image url",
  //       expiresAt: new anchor.BN(Math.floor(Date.now() / 1000) + 3600), // 1 hour from now
  //       queryTokenMint: new PublicKey("11111111111111111111111111111111"),
  //       query: 4,
  //       target: new anchor.BN(0),
  //       curveParamA: new anchor.BN(10),
  //       curveParamB: new anchor.BN(1000000), // 0.001 SOL
  //     })
  //     .accounts({
  //       creator: creator.publicKey,
  //       vault: vault,
  //       feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //       market: market,
  //       yesTokenMint: yesTokenMint.publicKey,
  //       noTokenMint: noTokenMint.publicKey,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       systemProgram: SystemProgram.programId,
  //     })
  //     .signers([creator, yesTokenMint, noTokenMint])
  //     .rpc();

  //   const marketAccount = await program.account.market.fetch(market);
  //   assert.ok(marketAccount.creator.equals(creator.publicKey));
  //   assert.equal(marketAccount.name, marketName);
  //   assert.equal(marketAccount.marketType, 2);
  //   assert.equal(marketAccount.iconUrl, "test icon image url");
  //   assert.equal(marketAccount.bannerUrl, "test banner image url");
  //   assert.ok(marketAccount.yesTokenMint.equals(yesTokenMint.publicKey));
  //   assert.ok(marketAccount.noTokenMint.equals(noTokenMint.publicKey));
  // });

  // it("1.2. Test creating a market with invalid bonding curve parameters", async () => {
  //   try {
  //     const marketName = "Invalid Curve";
  //     const [marketPda] = await PublicKey.findProgramAddress(
  //       [Buffer.from("market"), Buffer.from(marketName)],
  //       program.programId
  //     );
  //     market = marketPda;

  //     yesTokenMint = Keypair.generate();
  //     noTokenMint = Keypair.generate();

  //     await program.methods
  //       .createPrediction({
  //         name: "Invalid Curve",
  //         description: "Invalid Curve params",
  //         expiresAt: new anchor.BN(Math.floor(Date.now() / 1000) + 3600), // 1 hour from now
  //         queryTokenMint: Keypair.generate().publicKey,
  //         query: 0,
  //         target: new anchor.BN(1000000),
  //         curveParamA: new anchor.BN(0),
  //         curveParamB: new anchor.BN(0),
  //       })
  //       .accounts({
  //         creator: creator.publicKey,
  //         vault: vault,
  //         feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //         market: market,
  //         yesTokenMint: yesTokenMint.publicKey,
  //         noTokenMint: noTokenMint.publicKey,
  //         tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //         systemProgram: SystemProgram.programId,
  //       })
  //       .signers([creator, yesTokenMint, noTokenMint])
  //       .rpc();
  //   } catch (error) {
  //     expect(error.message).to.include("ParameterIsZero");
  //   }
  // });

  // it("1.4. Test creating multiple markets simultaneously", async () => {
  //   const markets = await program.account.market.all();
  //   const firstMarketName = "First Market" + markets.length;
  //   const [firstMarketPda] = await PublicKey.findProgramAddress(
  //     [Buffer.from("market"), Buffer.from(firstMarketName)],
  //     program.programId
  //   );
  //   const firstMarket = firstMarketPda;

  //   yesTokenMint = Keypair.generate();
  //   noTokenMint = Keypair.generate();

  //   await program.methods
  //     .createPrediction({
  //       name: firstMarketName,
  //       description: "First market description",
  //       expiresAt: new anchor.BN(Math.floor(Date.now() / 1000) + 3600), // 1 hour from now
  //       queryTokenMint: Keypair.generate().publicKey,
  //       query: 0,
  //       target: new anchor.BN(1000000),
  //       curveParamA: new anchor.BN(1),
  //       curveParamB: new anchor.BN(1000000), // 0.001 SOL
  //     })
  //     .accounts({
  //       creator: creator.publicKey,
  //       vault: vault,
  //       feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //       market: firstMarket,
  //       yesTokenMint: yesTokenMint.publicKey,
  //       noTokenMint: noTokenMint.publicKey,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       systemProgram: SystemProgram.programId,
  //     })
  //     .signers([creator, yesTokenMint, noTokenMint])
  //     .rpc();

  //   const firstMarketAccount = await program.account.market.fetch(firstMarket);
  //   assert.ok(firstMarketAccount.creator.equals(creator.publicKey));
  //   assert.equal(firstMarketAccount.name, firstMarketName);

  //   const secondMarketName = "Second Market" + markets.length;
  //   const [secondMarketPda] = await PublicKey.findProgramAddress(
  //     [Buffer.from("market"), Buffer.from(secondMarketName)],
  //     program.programId
  //   );
  //   const secondMarket = secondMarketPda;

  //   yesTokenMint = Keypair.generate();
  //   noTokenMint = Keypair.generate();

  //   await program.methods
  //     .createPrediction({
  //       name: secondMarketName,
  //       description: "First market description",
  //       expiresAt: new anchor.BN(Math.floor(Date.now() / 1000) + 3600), // 1 hour from now
  //       queryTokenMint: Keypair.generate().publicKey,
  //       query: 0,
  //       target: new anchor.BN(1000000),
  //       curveParamA: new anchor.BN(1),
  //       curveParamB: new anchor.BN(1000000), // 0.001 SOL
  //     })
  //     .accounts({
  //       creator: creator.publicKey,
  //       vault: vault,
  //       feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //       market: secondMarket,
  //       yesTokenMint: yesTokenMint.publicKey,
  //       noTokenMint: noTokenMint.publicKey,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       systemProgram: SystemProgram.programId,
  //     })
  //     .signers([creator, yesTokenMint, noTokenMint])
  //     .rpc();

  //   const secondMarketAccount = await program.account.market.fetch(
  //     secondMarket
  //   );
  //   assert.ok(secondMarketAccount.creator.equals(creator.publicKey));
  //   assert.equal(secondMarketAccount.name, secondMarketName);
  // });

  // it("1.5. Test creating a new manual market with valid parameters", async () => {
  //   const markets = await program.account.market.all();
  //   const marketName = "Test Manual Market" + markets.length;
  //   const [marketPda] = await PublicKey.findProgramAddress(
  //     [Buffer.from("market"), Buffer.from(marketName)],
  //     program.programId
  //   );
  //   market = marketPda;

  //   yesTokenMint = Keypair.generate();
  //   noTokenMint = Keypair.generate();

  //   await program.methods
  //     .createPrediction({
  //       name: marketName,
  //       description: "Test Manual Market description",
  //       marketType: 2,
  //       iconUrl: "test icon image url",
  //       bannerUrl: "test banner image url",
  //       expiresAt: new anchor.BN(Math.floor(Date.now() / 1000) + 3600), // 1 hour from now
  //       queryTokenMint: new PublicKey("11111111111111111111111111111111"),
  //       query: 4,
  //       target: new anchor.BN(0),
  //       curveParamA: new anchor.BN(10),
  //       curveParamB: new anchor.BN(1000000), // 0.001 SOL
  //     })
  //     .accounts({
  //       creator: creator.publicKey,
  //       vault: vault,
  //       feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //       market: market,
  //       yesTokenMint: yesTokenMint.publicKey,
  //       noTokenMint: noTokenMint.publicKey,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       systemProgram: SystemProgram.programId,
  //     })
  //     .signers([creator, yesTokenMint, noTokenMint])
  //     .rpc();

  //   const marketAccount = await program.account.market.fetch(market);
  //   assert.ok(marketAccount.creator.equals(creator.publicKey));
  //   assert.equal(marketAccount.name, marketName);
  //   assert.equal(marketAccount.marketType, 2);
  //   assert.equal(marketAccount.iconUrl, "test icon image url");
  //   assert.equal(marketAccount.bannerUrl, "test banner image url");
  //   assert.ok(marketAccount.yesTokenMint.equals(yesTokenMint.publicKey));
  //   assert.ok(marketAccount.noTokenMint.equals(noTokenMint.publicKey));
  // });

  // it("2.1. Test minting YT tokens with SOL deposit (buying)", async () => {
  //   buyerYesAta = await anchor.utils.token.associatedAddress({
  //     mint: yesTokenMint.publicKey,
  //     owner: buyer.publicKey,
  //   });

  //   // Initialize the buyer's associated token account (ATA) if it doesn't exist
  //   const ataInfo = await provider.connection.getAccountInfo(buyerYesAta);
  //   if (!ataInfo) {
  //     await program.provider.sendAndConfirm(
  //       new anchor.web3.Transaction().add(
  //         createAssociatedTokenAccountInstruction(
  //           buyer.publicKey, // Payer of the initialization
  //           buyerYesAta, // The ATA to create
  //           buyer.publicKey, // The owner of the ATA
  //           yesTokenMint.publicKey // The mint for the ATA
  //         )
  //       ),
  //       [buyer]
  //     );
  //   }

  //   // Execute the buy transaction
  //   await program.methods
  //     .buy({
  //       amountSol: new anchor.BN(0.01 * anchor.web3.LAMPORTS_PER_SOL), // 0.01 SOL
  //     })
  //     .accounts({
  //       buyer: buyer.publicKey,
  //       vault: vault,
  //       market: market,
  //       feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //       tokenMint: yesTokenMint.publicKey,
  //       buyerAta: buyerYesAta,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       systemProgram: SystemProgram.programId,
  //     })
  //     .signers([buyer])
  //     .rpc();

  //   const tokenAccount = await provider.connection.getTokenAccountBalance(
  //     buyerYesAta
  //   );
  //   assert.notEqual(tokenAccount.value.uiAmount, 0);
  // });

  // it("2.2. Test minting NT tokens with SOL deposit (buying)", async () => {
  //   buyerNoAta = await anchor.utils.token.associatedAddress({
  //     mint: noTokenMint.publicKey,
  //     owner: buyer.publicKey,
  //   });

  //   // Initialize the buyer's associated token account (ATA) if it doesn't exist
  //   const ataInfo = await provider.connection.getAccountInfo(buyerNoAta);
  //   if (!ataInfo) {
  //     await program.provider.sendAndConfirm(
  //       new anchor.web3.Transaction().add(
  //         createAssociatedTokenAccountInstruction(
  //           buyer.publicKey, // Payer of the initialization
  //           buyerNoAta, // The ATA to create
  //           buyer.publicKey, // The owner of the ATA
  //           noTokenMint.publicKey // The mint for the ATA
  //         )
  //       ),
  //       [buyer]
  //     );
  //   }

  //   // Execute the buy transaction
  //   await program.methods
  //     .buy({
  //       amountSol: new anchor.BN(0.01 * anchor.web3.LAMPORTS_PER_SOL), // 0.01 SOL
  //     })
  //     .accounts({
  //       buyer: buyer.publicKey,
  //       vault: vault,
  //       market: market,
  //       feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //       tokenMint: noTokenMint.publicKey,
  //       buyerAta: buyerNoAta,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       systemProgram: SystemProgram.programId,
  //     })
  //     .signers([buyer])
  //     .rpc();

  //   const tokenAccount = await provider.connection.getTokenAccountBalance(
  //     buyerNoAta
  //   );
  //   assert.notEqual(tokenAccount.value.uiAmount, 0);
  // });

  // it("2.3. Test minting tokens at different points on the bonding curve (buying)", async () => {
  //   buyerYesAta = await anchor.utils.token.associatedAddress({
  //     mint: yesTokenMint.publicKey,
  //     owner: buyer.publicKey,
  //   });

  //   // Initialize the buyer's associated token account (ATA) if it doesn't exist
  //   const ataInfo = await provider.connection.getAccountInfo(buyerYesAta);
  //   if (!ataInfo) {
  //     await program.provider.sendAndConfirm(
  //       new anchor.web3.Transaction().add(
  //         createAssociatedTokenAccountInstruction(
  //           buyer.publicKey, // Payer of the initialization
  //           buyerYesAta, // The ATA to create
  //           buyer.publicKey, // The owner of the ATA
  //           yesTokenMint.publicKey // The mint for the ATA
  //         )
  //       ),
  //       [buyer]
  //     );
  //   }

  //   const {
  //     value: { uiAmount: initialYesBalance },
  //   } = await provider.connection.getTokenAccountBalance(buyerYesAta);

  //   // Execute the first buy transaction
  //   await program.methods
  //     .buy({
  //       amountSol: new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL), // 1 SOL
  //     })
  //     .accounts({
  //       buyer: buyer.publicKey,
  //       vault: vault,
  //       market: market,
  //       feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //       tokenMint: yesTokenMint.publicKey,
  //       buyerAta: buyerYesAta,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       systemProgram: SystemProgram.programId,
  //     })
  //     .signers([buyer])
  //     .rpc();

  //   const {
  //     value: { uiAmount: secondYesBalance },
  //   } = await provider.connection.getTokenAccountBalance(buyerYesAta);

  //   assert.notEqual(secondYesBalance, 0);

  //   // Execute the second buy transaction
  //   await program.methods
  //     .buy({
  //       amountSol: new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL), // 1 SOL
  //     })
  //     .accounts({
  //       buyer: buyer.publicKey,
  //       vault: vault,
  //       market: market,
  //       feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //       tokenMint: yesTokenMint.publicKey,
  //       buyerAta: buyerYesAta,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       systemProgram: SystemProgram.programId,
  //     })
  //     .signers([buyer])
  //     .rpc();

  //   const {
  //     value: { uiAmount: thirdYesBalance },
  //   } = await provider.connection.getTokenAccountBalance(buyerYesAta);

  //   // After first buying, the token price rase up based on the bonding curve, so, Second purchased amount must bigger than third purchased amount
  //   assert.ok(
  //     thirdYesBalance - secondYesBalance < secondYesBalance - initialYesBalance,
  //     "xxxxxxxxxxx"
  //   );
  // });

  // it("2.4. Test minting with insufficient SOL (buying)", async () => {
  //   try {
  //     const insufficientBuyer = Keypair.generate();
  //     // Transfer 0.5 SOL to the buyer's account
  //     await transferSol(buyer.publicKey, 0.5);

  //     const insufficientBuyerYesAta =
  //       await anchor.utils.token.associatedAddress({
  //         mint: yesTokenMint.publicKey,
  //         owner: insufficientBuyer.publicKey,
  //       });

  //     // Initialize the buyer's associated token account (ATA) if it doesn't exist
  //     const ataInfo = await provider.connection.getAccountInfo(
  //       insufficientBuyerYesAta
  //     );
  //     if (!ataInfo) {
  //       await program.provider.sendAndConfirm(
  //         new anchor.web3.Transaction().add(
  //           createAssociatedTokenAccountInstruction(
  //             insufficientBuyer.publicKey, // Payer of the initialization
  //             insufficientBuyerYesAta, // The ATA to create
  //             insufficientBuyer.publicKey, // The owner of the ATA
  //             yesTokenMint.publicKey // The mint for the ATA
  //           )
  //         ),
  //         [insufficientBuyer]
  //       );
  //     }

  //     // Execute the 1 Sol buy transaction even though it has 0.5 sol
  //     await program.methods
  //       .buy({
  //         amountSol: new anchor.BN(1 * anchor.web3.LAMPORTS_PER_SOL), // 1 SOL
  //       })
  //       .accounts({
  //         buyer: insufficientBuyer.publicKey,
  //         vault: vault,
  //         market: market,
  //         feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //         tokenMint: yesTokenMint.publicKey,
  //         buyerAta: insufficientBuyerYesAta,
  //         tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //         systemProgram: SystemProgram.programId,
  //       })
  //       .signers([insufficientBuyer])
  //       .rpc();
  //   } catch (error) {
  //     expect(error.message).to.include("insufficient lamports");
  //   }
  // });

  // it("Sells YES tokens", async () => {
  //   sellerYesAta = await anchor.utils.token.associatedAddress({
  //     mint: yesTokenMint.publicKey,
  //     owner: seller.publicKey,
  //   });

  //   // Initialize the seller's associated token account (ATA) if it doesn't exist
  //   const ataInfo = await provider.connection.getAccountInfo(sellerYesAta);
  //   if (!ataInfo) {
  //     await program.provider.sendAndConfirm(
  //       new anchor.web3.Transaction().add(
  //         createAssociatedTokenAccountInstruction(
  //           seller.publicKey, // Payer of the initialization
  //           sellerYesAta, // The ATA to create
  //           seller.publicKey, // The owner of the ATA
  //           yesTokenMint.publicKey // The mint for the ATA
  //         )
  //       ),
  //       [seller]
  //     );
  //   }

  //   // First, buy some YES tokens for the seller
  //   await program.methods
  //     .buy({
  //       amountSol: new anchor.BN(0.01 * anchor.web3.LAMPORTS_PER_SOL), // 0.01 SOL
  //     })
  //     .accounts({
  //       buyer: seller.publicKey,
  //       vault: vault,
  //       market: market,
  //       feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //       tokenMint: yesTokenMint.publicKey,
  //       buyerAta: sellerYesAta,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       systemProgram: SystemProgram.programId,
  //     })
  //     .signers([seller])
  //     .rpc();

  //   const balanceBefore = await provider.connection.getTokenAccountBalance(
  //     sellerYesAta
  //   );

  //   await program.methods
  //     .sell({
  //       amountToken: new anchor.BN(balanceBefore.value.amount),
  //     })
  //     .accounts({
  //       seller: seller.publicKey,
  //       vault: vault,
  //       market: market,
  //       feeWallet: (await program.account.vault.fetch(vault)).feeWallet,
  //       tokenMint: yesTokenMint.publicKey,
  //       sellerAta: sellerYesAta,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       systemProgram: SystemProgram.programId,
  //     })
  //     .signers([seller])
  //     .rpc();

  //   const balanceAfter = await provider.connection.getTokenAccountBalance(
  //     sellerYesAta
  //   );
  //   assert.equal(balanceAfter.value.uiAmount, 0);
  // });

  // it('Resolves the market outcome', async () => {
  //   await program.methods.resolveOutcome({
  //     yesOrNo: true,
  //   })
  //     .accounts({
  //       backend: backend.publicKey,
  //       vault: vault,
  //       market: market,
  //     })
  //     .signers([backend])
  //     .rpc();

  //   const marketAccount = await program.account.market.fetch(market);
  //   assert.ok(marketAccount.winTokenMint.equals(yesTokenMint.publicKey));
  // });

  // it('Withdraws winnings', async () => {
  //   const balanceBefore = await provider.connection.getBalance(buyer.publicKey);

  //   await program.methods.withdraw()
  //     .accounts({
  //       winner: buyer.publicKey,
  //       market: market,
  //       winTokenMint: yesTokenMint.publicKey,
  //       winnerAta: buyerYesAta,
  //       tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //     })
  //     .signers([buyer])
  //     .rpc();

  //   const balanceAfter = await provider.connection.getBalance(buyer.publicKey);
  //   assert(balanceAfter > balanceBefore);

  //   const tokenAccount = await provider.connection.getTokenAccountBalance(buyerYesAta);
  //   assert.equal(tokenAccount.value.uiAmount, 0);
  // });

  // it('Fails to withdraw with losing tokens', async () => {
  //   try {
  //     await program.methods.withdraw()
  //       .accounts({
  //         winner: buyer.publicKey,
  //         market: market,
  //         winTokenMint: noTokenMint.publicKey,
  //         winnerAta: buyerNoAta,
  //         tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
  //       })
  //       .signers([buyer])
  //       .rpc();
  //     assert.fail('Expected an error');
  //   } catch (error: any) {
  //     assert.ok(error.toString().includes('The outcome has not been resolved.'));
  //   }
  // });

  // Add more test cases for error scenarios and edge cases

  // it('Withdraws SOL from seller & creator to provider', async () => {
  //   // Withdraw 0.01 SOL from seller's account to provider's wallet
  //   await withdrawSol(seller, provider.wallet.publicKey, 0.01);

  //   // Check that seller's balance is 0 SOL
  //   const balanceSeller = await provider.connection.getBalance(seller.publicKey);
  //   assert.equal(balanceSeller, 0, 'Seller should have 0 SOL after withdrawal');

  //   // Check that the provider's wallet received the SOL (balance may fluctuate with other transactions)
  //   const balanceProvider = await provider.connection.getBalance(provider.wallet.publicKey);
  //   assert(balanceProvider >= 0.01 * anchor.web3.LAMPORTS_PER_SOL, 'Provider should receive 0.01 SOL');
  // });
});
