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
    pub const LEN: usize = 8 // Discriminator
        + 32  // authority: Pubkey
        + 32  // fee_wallet: Pubkey
        + 32  // backend_wallet: Pubkey
        + 8   // creation_fee: u64
        + 2   // swap_fee_percent: u16
        + 1; // bump: u8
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
    pub query: u8,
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
    pub const LEN: usize = 8  // Discriminator
        + 32  // creator: Pubkey
        + 4 + 200 // name: String (4 bytes for length prefix + max 200 bytes for content)
        + 4 + 200 // ticker: String (4 bytes for length prefix + max 200 bytes for content)
        + 4 + 1500 // description: String (4 bytes for length prefix + max 1500 bytes for content)
        + 4 + 500 // icon_url: String (4 bytes for length prefix + max 500 bytes for content)
        + 4 + 500 // banner_url: String (4 bytes for length prefix + max 500 bytes for content)
        + 1   // market_type: u8
        + 8   // expires_at: u64
        + 32  // query_token_mint: Pubkey
        + 1   // query: u8
        + 16  // target: u128
        + 32  // yes_token_mint: Pubkey
        + 32  // no_token_mint: Pubkey
        + 32  // win_token_mint: Pubkey
        + 8   // yes_token_supply: u64
        + 8   // no_token_supply: u64
        + 8   // sol_liquidity_pool: u64
        + 8   // curve_param_a: u64
        + 8   // curve_param_b: u64
        + 1;  // bump: u8
}

#[error_code]
pub enum CustomError {
    #[msg("The market has not yet expired.")]
    MarketNotExpired,
    #[msg("The market has expired, swapping is no longer allowed.")]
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
}
