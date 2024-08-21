use anchor_lang::prelude::*;

#[account]
pub struct Vault {
    pub authority: Pubkey,
    pub fee_wallet: Pubkey,
    pub swap_fee: u8,
    pub creation_fee: u8,
}

#[account]
pub struct Market {
    pub authority: Pubkey,
    pub market_name: String,
    pub expires_at: u64,
    pub query: String,
    pub yes_token_mint: Pubkey,
    pub no_token_mint: Pubkey,
    pub yes_token_supply: u64,
    pub no_token_supply: u64,
    pub sol_liquidity_pool: u64,
    pub curve_params: (u64, u64),
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub enum TokenType {
    Yes,
    No,
}

impl Market {
    pub const LEN: usize = std::mem::size_of::<Market>();
}