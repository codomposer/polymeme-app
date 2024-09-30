use crate::*;

#[derive(Accounts)]
#[instruction(name: String)]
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
        space = Market::LEN + 100,
        seeds = [
            b"market".as_ref(),
            name.as_ref(),
        ],
        bump,
    )]
    pub market: Box<Account<'info, Market>>,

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
    pub name: String,
    pub description: String,
    pub icon_url: String,
    pub banner_url: String,
    pub market_type: u8,
    pub expires_at: u64,
    pub query_token_mint: Pubkey,
    pub query: u8,
    pub target: u128,
    pub curve_param_a: u64,
    pub curve_param_b: u64,
}

impl CreatePrediction<'_> {
    pub fn handler(ctx: Context<Self>, params: CreatePredictionParams) -> Result<()> {
        check_param(params.curve_param_a)?;
        check_param(params.curve_param_b)?;

        let market = &mut ctx.accounts.market;

        market.name = params.name.clone();
        market.description = params.description.clone();
        market.icon_url = params.icon_url.clone();
        market.banner_url = params.banner_url.clone();
        market.market_type = params.market_type.clone();
        market.creator = ctx.accounts.creator.key();
        market.expires_at = params.expires_at.clone();
        market.query_token_mint = params.query_token_mint.clone();
        market.query = params.query.clone();
        market.target = params.target.clone();
        market.yes_token_mint = ctx.accounts.yes_token_mint.key();
        market.no_token_mint = ctx.accounts.no_token_mint.key();
        market.win_token_mint = Pubkey::default();
        market.yes_token_supply = 0;
        market.no_token_supply = 0;
        market.sol_liquidity_pool = 0;
        market.curve_param_a = params.curve_param_a.clone();
        market.curve_param_b = params.curve_param_b.clone();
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

        // Emit the MarketCreated event
        emit!(MarketCreated {
            market: ctx.accounts.market.key(),
            creator: ctx.accounts.creator.key(),
            name: params.name,
            description: params.description,
            icon_url: params.icon_url,
            banner_url: params.banner_url,
            market_type: params.market_type,
            expires_at: params.expires_at,
            query_token_mint: params.query_token_mint,
            query: params.query,
            target: params.target,
            yes_token_mint: ctx.accounts.yes_token_mint.key(),
            no_token_mint: ctx.accounts.no_token_mint.key(),
            curve_param_a: params.curve_param_a,
            curve_param_b: params.curve_param_b,
        });

        msg!("Market: {}", ctx.accounts.market.key());

        Ok(())
    }
}

// Define the event struct
#[event]
pub struct MarketCreated {
    pub market: Pubkey,
    pub creator: Pubkey,
    pub name: String,
    pub description: String,
    pub icon_url: String,
    pub banner_url: String,
    pub market_type: u8,
    pub expires_at: u64,
    pub query_token_mint: Pubkey,
    pub query: u8,
    pub target: u128,
    pub yes_token_mint: Pubkey,
    pub no_token_mint: Pubkey,
    pub curve_param_a: u64,
    pub curve_param_b: u64,
}
