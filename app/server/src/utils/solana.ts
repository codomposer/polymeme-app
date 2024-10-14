import { AnchorProvider, Program, Wallet } from '@coral-xyz/anchor';
import { Polymeme } from '../idl/polymeme'; // Adjust path as necessary
import { MarketModel } from '../models/Market';
import cron from 'node-cron';
import { Connection, Keypair, PublicKey, Transaction } from '@solana/web3.js';
import idl from '../idl/polymeme.json';
import path from 'path';
import fs from 'fs';

export const PROGRAM_ID = new PublicKey(idl.metadata.address);

export const loadBackendWallet = (): Keypair => {
    const keypairPath = path.resolve(__dirname, '../../keypair.json'); // Adjust the path as needed
    const keypairJson = fs.readFileSync(keypairPath, 'utf-8');
    const keypairData = JSON.parse(keypairJson);

    return Keypair.fromSecretKey(new Uint8Array(keypairData));
};

export const getVaultPda = (
    programId: PublicKey = new PublicKey(idl.metadata.address),
) => {
    return PublicKey.findProgramAddressSync(
        [
            Buffer.from("vault"),
        ],
        programId
    );
};

export const getMarketPda = (
    name: string,
    programId: PublicKey = new PublicKey(idl.metadata.address)
) => {
    return PublicKey.findProgramAddressSync(
        [
            Buffer.from("market"),
            Buffer.from(name),
        ],
        programId
    );
};

export const useProgram = (): Program<Polymeme> => {
    const connection = new Connection(process.env.RPC_URL || 'https://api.devnet.solana.com'); // Use appropriate Solana RPC URL
    const wallet = new Wallet(loadBackendWallet());
    console.log("Loaded Backend Wallet: ", wallet.publicKey.toString());
    const provider = new AnchorProvider(connection, wallet, { preflightCommitment: 'processed' });

    const program = new Program<Polymeme>(idl as any, PROGRAM_ID, provider);

    return program;
};

export const listenToMarketCreation = (program: Program<Polymeme>) => {
    const eventEmitter = program.addEventListener('MarketCreated', async (event) => {
        try {
            const pda = event.market.toString();
            const marketData = {
                pda,
                creator: event.creator.toString(),
                name: event.name,
                description: event.description,
                expiresAt: event.expiresAt.toNumber(),
                queryTokenMint: event.queryTokenMint.toString(),
                query: event.query,
                target: event.target.toNumber(),
                yesTokenMint: event.yesTokenMint.toString(),
                noTokenMint: event.noTokenMint.toString(),
                outcomeResolved: false,
                curveParamA: event.curveParamA.toNumber(),
                curveParamB: event.curveParamB.toNumber(),
            };

            await MarketModel.create(pda, marketData);
            console.log('Market stored in Firestore:', marketData);
        } catch (error) {
            console.error('Error storing market:', error);
        }
    });

    return eventEmitter;
};

export const fetchMissedMarkets = async (program: Program<Polymeme>) => {
    const markets = await program.account.market.all();
    for (const market of markets) {
        const pda = market.publicKey.toString();
        const marketExists = await MarketModel.get(pda)
        if (!marketExists) {
            await MarketModel.create(pda, {
                pda,
                creator: market.account.creator.toString(),
                name: market.account.name,
                description: market.account.description,
                iconUrl: market.account.iconUrl,
                bannerUrl: market.account.bannerUrl,
                type: market.account.marketType,
                createdAt: Math.floor(new Date().getTime() / 1000) - (24 * 60 * 60),
                expiresAt: market.account.expiresAt.toNumber(),
                queryTokenMint: market.account.queryTokenMint.toString(),
                query: market.account.query,
                target: market.account.target.toNumber(),
                yesTokenMint: market.account.yesTokenMint.toString(),
                noTokenMint: market.account.noTokenMint.toString(),
                outcomeResolved: false,
                curveParamA: market.account.curveParamA.toNumber(),
                curveParamB: market.account.curveParamB.toNumber(),
                pot: market.account.solLiquidityPool.toNumber(),
                holders: 0,
                activities: 0
            });
            console.log('Missed market stored in Firestore:', market.account.name);
        }
    }
};

export const setupMarketExpirationCheck = (program: Program<Polymeme>) => {
    // Schedule the cron job to run every minute (adjust the cron expression as needed)
    cron.schedule('* * * * *', async () => {
        console.log('Checking for expired markets...');
        const markets = await MarketModel.getAll(); // Assuming you have a getAll method in your MarketModel
        console.log("markets", markets);
        const currentTime = Math.floor(Date.now() / 1000); // Current time in seconds

        for (const market of markets) {
            if (market.expiresAt <= currentTime && !market.outcomeResolved) {
                console.log(`Resolving outcome for market ${market.pda}`);
                try {
                    await resolveOutcome(program, market.name); // Call your function to resolve the outcome
                    market.outcomeResolved = true;
                    await MarketModel.update(market.pda, { outcomeResolved: true });
                } catch (error) {
                    console.error(`Error resolving outcome for market ${market.pda}:`, error);
                }
            }
        }
    });
};

export const getResolveOutcomeInstruction = async (
    program: Program<Polymeme>,
    backend: PublicKey,
    market: PublicKey,
    yesOrNo: boolean,
) => {
    const [vault] = getVaultPda();
    return await program.methods
        .resolveOutcome({
            yesOrNo
        })
        .accounts({
            backend,
            vault,
            market,
        })
        .instruction();
}

export async function resolveOutcome(
    program: Program<Polymeme>,
    marketName: string,
) {
    const yesOrNo = true;
    const backendWallet = loadBackendWallet();
    const market = getMarketPda(marketName);

    try {
        const transaction = new Transaction();

        transaction.add(
            await getResolveOutcomeInstruction(program, backendWallet.publicKey, market[0], yesOrNo)
        );

        const txSignature = await program.provider.connection.sendTransaction(transaction, [backendWallet], {
            skipPreflight: true,
        });
        await program.provider.connection.confirmTransaction(txSignature, "confirmed");
        console.log(txSignature);
        return txSignature;
    } catch (error) {
        console.log(error);
        return;
    }
}
