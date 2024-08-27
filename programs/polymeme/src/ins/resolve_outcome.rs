use crate::*;

#[derive(Accounts)]
pub struct ResolveOutcome<'info> {
    #[account(
        mut,
        address = vault.backend_wallet,
    )]
    pub backend: Signer<'info>,

    #[account(
        seeds = [
            b"vault".as_ref(),
        ],
        bump = vault.bump,
    )]
    pub vault: Account<'info, Vault>,

    #[account(
        mut,
        seeds = [
            b"market".as_ref(),
            market.market_name.as_ref(),
        ],
        bump = market.bump,
    )]
    pub market: Account<'info, Market>,

    #[account(address = market.query_token_mint)]
    pub query_token_mint: Account<'info, Mint>,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct ResolveOutcomeParams {
    pub price: u64,
}

impl ResolveOutcome<'_> {
    pub fn handler(ctx: Context<Self>, params: ResolveOutcomeParams) -> Result<()> {
        let market = &mut ctx.accounts.market;

        // Ensure market has expired
        let current_timestamp = Clock::get()?.unix_timestamp as u64;
        if current_timestamp >= market.expires_at {
            return Err(CustomError::MarketNotExpired.into());
        }

        // Ensure the outcome has not resolved
        if market.win_token_mint != Pubkey::default() {
            return Err(CustomError::OutcomeAlreadyResolved.into());
        }

        // Determine win token mint
        let total_supply = ctx.accounts.query_token_mint.supply;
        match market.query {
            0 => {
                if total_supply as u128 * params.price as u128 >= market.target {
                    market.win_token_mint = market.yes_token_mint;
                } else {
                    market.win_token_mint = market.no_token_mint
                }
            }
            1 => {
                if total_supply as u128 * params.price as u128 <= market.target {
                    market.win_token_mint = market.yes_token_mint;
                } else {
                    market.win_token_mint = market.no_token_mint
                }
            }
            2 => {
                if params.price as u128 >= market.target {
                    market.win_token_mint = market.yes_token_mint;
                } else {
                    market.win_token_mint = market.no_token_mint
                }
            }
            3 => {
                if params.price as u128 <= market.target {
                    market.win_token_mint = market.yes_token_mint;
                } else {
                    market.win_token_mint = market.no_token_mint
                }
            }
            _ => {}
        }

        Ok(())
    }
}
