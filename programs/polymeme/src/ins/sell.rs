use crate::*;

#[derive(Accounts)]
pub struct Sell<'info> {
    #[account(mut)]
    pub seller: Signer<'info>,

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

    #[account(mut, address = vault.fee_wallet)]
    pub fee_wallet: SystemAccount<'info>,

    #[account(
        mut,
        address = market.yes_token_mint,
    )]
    pub yes_token_mint: Account<'info, Mint>,

    #[account(
        mut,
        address = market.no_token_mint,
    )]
    pub no_token_mint: Account<'info, Mint>,

    #[account(
        mut,
        associated_token::mint = yes_token_mint,
        associated_token::authority = seller,
    )]
    pub yes_seller_ata: Account<'info, TokenAccount>,

    #[account(
        mut,
        associated_token::mint = no_token_mint,
        associated_token::authority = seller,
    )]
    pub no_seller_ata: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct SellParams {
    pub amount_token: u64,
    pub token_type: TokenType,
}

impl Sell<'_> {
    pub fn handler(ctx: Context<Self>, params: SellParams) -> Result<()> {
        let market = &mut ctx.accounts.market;
        let vault = &ctx.accounts.vault;

        // Check market expiration
        let current_time = Clock::get()?.unix_timestamp as u64;
        if current_time >= market.expires_at {
            return Err(CustomError::MarketExpired.into());
        }

        // Determine the current supply of the token
        let (current_supply, a, b) = match params.token_type {
            TokenType::Yes => (
                market.yes_token_supply,
                market.curve_params.0,
                market.curve_params.1,
            ),
            TokenType::No => (
                market.no_token_supply,
                market.curve_params.0,
                market.curve_params.1,
            ),
        };

        // Calculate the price per token based on the bonding curve
        let price_per_token = calculate_price(current_supply, a, b);

        // Calculate the amount of SOL to return to the user
        let sol_to_return = price_per_token.checked_mul(params.amount_token).unwrap();

        // Calculate the fee and adjust the SOL to return
        let fee = (sol_to_return as u128)
            .checked_mul(vault.swap_fee_percent as u128)
            .unwrap()
            .checked_div(10000)
            .unwrap() as u64;
        let amount_after_fee = sol_to_return.checked_sub(fee).unwrap();

        // Update the market state with the new supply and SOL liquidity
        match params.token_type {
            TokenType::Yes => {
                market.yes_token_supply = market
                    .yes_token_supply
                    .checked_sub(params.amount_token)
                    .unwrap();
            }
            TokenType::No => {
                market.no_token_supply = market
                    .no_token_supply
                    .checked_sub(params.amount_token)
                    .unwrap();
            }
        }

        // Ensure there is sufficient liquidity in the pool
        if sol_to_return > market.sol_liquidity_pool {
            return Err(CustomError::InsufficientLiquidityProvision.into());
        }

        market.sol_liquidity_pool = market
            .sol_liquidity_pool
            .checked_sub(sol_to_return)
            .unwrap();

        // Transfer SOL from the market to the fee wallet and seller
        // Transfer fee to the fee wallet
        **ctx
            .accounts
            .market
            .to_account_info()
            .try_borrow_mut_lamports()? -= fee;
        **ctx.accounts.fee_wallet.try_borrow_mut_lamports()? += fee;

        // Transfer SOL to the seller
        **ctx
            .accounts
            .market
            .to_account_info()
            .try_borrow_mut_lamports()? -= amount_after_fee;
        **ctx.accounts.seller.try_borrow_mut_lamports()? += amount_after_fee;

        // Market PDA Signer
        let market = &ctx.accounts.market;
        let market_name = market.market_name.clone();
        let bump = market.bump;
        let seeds = [b"market".as_ref(), market_name.as_ref(), &[bump]];
        let signer = &[&seeds[..]];

        // Burn the tokens from the seller account
        match params.token_type {
            TokenType::Yes => {
                burn(
                    CpiContext::new_with_signer(
                        ctx.accounts.token_program.to_account_info(),
                        Burn {
                            mint: ctx.accounts.yes_token_mint.to_account_info(),
                            from: ctx.accounts.yes_seller_ata.to_account_info(),
                            authority: ctx.accounts.market.to_account_info(),
                        },
                        signer,
                    ),
                    params.amount_token,
                )?;
            }
            TokenType::No => {
                burn(
                    CpiContext::new_with_signer(
                        ctx.accounts.token_program.to_account_info(),
                        Burn {
                            mint: ctx.accounts.no_token_mint.to_account_info(),
                            from: ctx.accounts.no_seller_ata.to_account_info(),
                            authority: ctx.accounts.market.to_account_info(),
                        },
                        signer,
                    ),
                    params.amount_token,
                )?;
            }
        }

        Ok(())
    }
}
