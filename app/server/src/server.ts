import app from './app';
import {
    useProgram,
    listenToMarketCreation,
    fetchMissedMarkets,
    setupMarketExpirationCheck,
    loadBackendWallet
} from './utils/solana';

const PORT = process.env.PORT || 5000;

const program = useProgram();

const startServer = async () => {
    try {
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

        setupMarketExpirationCheck(program);
        listenToMarketCreation(program);
        await fetchMissedMarkets(program);
    } catch (error) {
        console.error('Error starting server:', error);
    }
};

startServer();
