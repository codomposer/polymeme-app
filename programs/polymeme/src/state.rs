use anchor_lang::prelude::*;

#[account]
pub struct Vault {
    pub authority: Pubkey,
    pub fee_wallet: Pubkey,
    pub backend_wallet: Pubkey,
    pub creation_fee: u64,
    pub swap_fee_percent: u16, // 0.01% = 1, 100% = 10000
    pub bump: u8,
}

impl Vault {
    pub const LEN: usize = std::mem::size_of::<Vault>();
}

#[account]
pub struct Market {
    pub market_type: u8, // 0: crypto market, 1: general market
    pub creator: Pubkey,
    pub name: String,
    pub ticker: String,
    pub description: String,
    pub icon_url: String,
    pub banner_url: String,
    pub expires_at: u64,
    pub query_token_mint: Pubkey,
    pub query: u8,   // 0: mcp >=, 1: mcp <=, 2: price >=, 3: price <=
    pub target: u128,
    pub yes_token_mint: Pubkey,
    pub no_token_mint: Pubkey,
    pub win_token_mint: Pubkey, // Pubkey::default() for unresolved status
    pub yes_token_supply: u64,
    pub no_token_supply: u64,
    pub sol_liquidity_pool: u64,
    pub curve_param_a: u64,
    pub curve_param_b: u64,
    pub bump: u8,
}

impl Market {
    pub const LEN: usize = std::mem::size_of::<Market>() + 3000;
}

#[error_code]
pub enum CustomError {
    #[msg("The market has not yet expired.")]
    MarketExpired,
    #[msg("The outcome has already been resolved.")]
    OutcomeAlreadyResolved,
    #[msg("The outcome has not been resolved.")]
    OutcomeNotResolved,
    #[msg("Insufficient liquidity provision.")]
    InsufficientLiquidityProvision,
    #[msg("Invalid token account")]
    InvalidToken,
    #[msg("The bonding curve parameter is zero.")]
    ParameterIsZero,
    #[msg("It has insufficient funds to complete this transaction.")]
    InsufficientFunds,
    #[msg("The provided creator account does not match the market creator")]
    InvalidCreator,
    #[msg("The provided fee wallet account does not match the vaule fee wallet")]
    InvalidFeeWallet,
    #[msg("Arithmetic operation failed due to overflow, underflow, or division by zero")]
    ArithmeticError,
    #[msg("This market's outcome has already been resolved")]
    InvalidTokenAmount,
    #[msg("Insufficient liquidity in the pool")]
    MarketNotExpired,
    #[msg("The market is in an invalid state")]
    InvalidMarketState,
    #[msg("Invalid token mint provided")]
    InvalidTokenMint,
    #[msg("Unauthorized to perform this action")]
    Unauthorized,
}
