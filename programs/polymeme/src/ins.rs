use anchor_lang::prelude::*;
use anchor_spl::token::{Mint, Token, TokenAccount};

use crate::Market;

#[derive(Accounts)]
pub struct CreatePrediction<'info> {
    #[account(init, payer = payer, space = Market::LEN + 8)]
    pub market: Account<'info, Market>,
    #[account(mut)]
    pub payer: Signer<'info>,
    #[account(init, payer = payer, space = 165)]
    pub yes_token: Account<'info, Mint>,
    #[account(init, payer = payer, space = 165)]
    pub no_token: Account<'info, Mint>,
    #[account(mut)]
    pub vault: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct BuyTokens<'info> {
    #[account(mut)]
    pub market: Account<'info, Market>,
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(mut)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut)]
    pub yes_token_account: Account<'info, TokenAccount>,
    #[account(mut)]
    pub no_token_account: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct SellTokens<'info> {
    #[account(mut)]
    pub market: Account<'info, Market>,
    #[account(mut)]
    pub seller: Signer<'info>,
    #[account(mut)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut)]
    pub yes_token_account: Account<'info, TokenAccount>,
    #[account(mut)]
    pub no_token_account: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
}
