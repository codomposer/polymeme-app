use crate::*;

#[derive(Accounts)]
#[instruction(market_name: String)]
pub struct CreatePrediction<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,

    #[account(
        seeds = [
            b"vault".as_ref()
        ],
        bump = vault.bump,
    )]
    pub vault: Account<'info, Vault>,

    #[account(mut, address = vault.fee_wallet)]
    pub fee_wallet: SystemAccount<'info>,

    #[account(
        init, 
        payer = creator, 
        space = Market::LEN + 8,
        seeds = [
            b"market".as_ref(),
            market_name.as_ref(),
        ],
        bump,
    )]
    pub market: Account<'info, Market>,

    #[account(
        init, 
        payer = creator, 
        mint::decimals = 9,
        mint::authority = market,
    )]
    pub yes_token_mint: Account<'info, Mint>,

    #[account(
        init, 
        payer = creator, 
        mint::decimals = 9,
        mint::authority = market,
    )]
    pub no_token_mint: Account<'info, Mint>,

    pub token_program: Program<'info, Token>,

    pub system_program: Program<'info, System>,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct CreatePredictionParams {
    pub market_name: String,
    pub description: String,
    pub expires_at: u64,
    pub query_token_mint: Pubkey,
    pub query: u8,
    pub target: u128,
    pub curve_param_a: u64,
    pub curve_param_b: u64,
}

impl CreatePrediction<'_> {
    pub fn handler(ctx: Context<Self>, params: CreatePredictionParams) -> Result<()> {
        let market = &mut ctx.accounts.market;

        market.market_name = params.market_name;
        market.description = params.description;
        market.creator = ctx.accounts.creator.key();
        market.expires_at = params.expires_at;
        market.query = params.query;
        market.query_token_mint = params.query_token_mint;
        market.target = params.target;
        market.yes_token_mint = ctx.accounts.yes_token_mint.key();
        market.no_token_mint = ctx.accounts.no_token_mint.key();
        market.win_token_mint = Pubkey::default();
        market.yes_token_supply = 0;
        market.no_token_supply = 0;
        market.sol_liquidity_pool = 0;
        market.curve_param_a = params.curve_param_a;
        market.curve_param_b = params.curve_param_b;
        market.bump = ctx.bumps.market;

        let vault = &ctx.accounts.vault;

        // Transfer the fee to the fee_wallet
        system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                system_program::Transfer {
                    from: ctx.accounts.creator.to_account_info(),
                    to: ctx.accounts.fee_wallet.to_account_info(),
                },
            ),
            vault.creation_fee,
        )?;

        Ok(())
    }
}
