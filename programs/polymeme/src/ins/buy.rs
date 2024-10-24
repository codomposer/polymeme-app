use crate::*;

#[derive(Accounts)]
pub struct Buy<'info> {
    #[account(mut)]
    pub buyer: Signer<'info>,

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
            market.name.as_ref(),
        ],
        bump = market.bump,
    )]
    pub market: Account<'info, Market>,

    #[account(mut, address = vault.fee_wallet)]
    pub fee_wallet: SystemAccount<'info>,

    #[account(
        mut, 
        constraint = market.yes_token_mint == token_mint.key() || market.no_token_mint == token_mint.key() @ CustomError::InvalidToken
    )]
    pub token_mint: Account<'info, Mint>,

    #[account(
        mut,
        associated_token::mint = token_mint,
        associated_token::authority = buyer,
    )]
    pub buyer_ata: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,

    pub system_program: Program<'info, System>,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct BuyParams {
    pub amount_sol: u64,
}

impl Buy<'_> {
    pub fn handler(ctx: Context<Self>, params: BuyParams) -> Result<()> {
        let market = &mut ctx.accounts.market;
        let vault = &ctx.accounts.vault;

        // Ensure market has not expired
        let current_timestamp = Clock::get()?.unix_timestamp as u64;
        if current_timestamp >= market.expires_at {
            return Err(CustomError::MarketExpired.into());
        }

        // Calculate the swap fee
        let swap_fee = params
            .amount_sol
            .checked_mul(vault.swap_fee_percent as u64)
            .unwrap()
            .checked_div(10_000) // Convert percent to basis points (1% = 100 basis points)
            .unwrap();

        // Calculate the amount of SOL after deducting the swap fee
        let net_amount_sol = params.amount_sol.checked_sub(swap_fee).unwrap();

        // Check if the buyer has sufficient funds
        let buyer_balance = **ctx.accounts.buyer.lamports.borrow();
        msg!("Buyer balance: {}", buyer_balance);
        msg!("Amount needed: {}", params.amount_sol);
        if buyer_balance < params.amount_sol {
            msg!("Insufficient funds");
            return Err(CustomError::InsufficientFunds.into());
        }

        // Transfer the fee to the fee_wallet
        system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                system_program::Transfer {
                    from: ctx.accounts.buyer.to_account_info(),
                    to: ctx.accounts.fee_wallet.to_account_info(),
                },
            ),
            swap_fee,
        )?;

        // Determine the current supply of the token
        let (mut current_supply, a, b) = if ctx.accounts.token_mint.key() == market.yes_token_mint {
            (
                market.yes_token_supply,
                market.curve_param_a,
                market.curve_param_b,
            )
        } else {
            (
                market.no_token_supply,
                market.curve_param_a,
                market.curve_param_b,
            )
        };

        // Calculate the price per token based on the bonding curve
        let price_per_token = calculate_price(current_supply, a, b);

        // Calculate the number of tokens that can be bought with the provided SOL
        let tokens_to_mint = net_amount_sol
            .checked_div(price_per_token)
            .unwrap()
            .checked_mul(1_000_000_000)
            .unwrap();

        // Update the market state with the new supply and SOL liquidity
        if ctx.accounts.token_mint.key() == market.yes_token_mint {
            market.yes_token_supply = market.yes_token_supply.checked_add(tokens_to_mint).unwrap();
            current_supply = market.yes_token_supply;
        } else if ctx.accounts.token_mint.key() == market.no_token_mint {
            market.no_token_supply = market.no_token_supply.checked_add(tokens_to_mint).unwrap();
            current_supply = market.no_token_supply;
        }

        // Update the liquidity pool 
        market.sol_liquidity_pool = market
            .sol_liquidity_pool
            .checked_add(net_amount_sol)
            .unwrap();

        msg!("Pot: {}", market.sol_liquidity_pool);

        // Transfer sol to the market
        system_program::transfer(
            CpiContext::new(
                ctx.accounts.system_program.to_account_info(),
                system_program::Transfer {
                    from: ctx.accounts.buyer.to_account_info(),
                    to: ctx.accounts.market.to_account_info(),
                },
            ),
            net_amount_sol,
        )?;

        // Market PDA Signer
        let market = &ctx.accounts.market;
        let name = market.name.clone();
        let bump = market.bump;
        let seeds = [b"market".as_ref(), name.as_ref(), &[bump]];
        let signer = &[&seeds[..]];

        // Mint the tokens to the buyer
        mint_to(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                MintTo {
                    mint: ctx.accounts.token_mint.to_account_info(),
                    to: ctx.accounts.buyer_ata.to_account_info(),
                    authority: ctx.accounts.market.to_account_info(),
                },
                signer,
            ),
            tokens_to_mint,
        )?;

        // Recalculate the price per token after updating the supply
        let updated_price_per_token = calculate_price(current_supply, a, b);

        // Emit the TokensPurchased event
        emit!(TokensPurchased {
            buyer: ctx.accounts.buyer.key(),
            market: ctx.accounts.market.key(),
            token_mint: ctx.accounts.token_mint.key(),
            amount_sol: params.amount_sol,
            tokens_minted: tokens_to_mint,
            updated_price_per_token: updated_price_per_token,
        });

        // Log the details to the transaction log
        msg!("TokensPurchased Event:");
        msg!("Buyer: {}", ctx.accounts.buyer.key());
        msg!("Market: {}", ctx.accounts.market.key());
        msg!("Token Mint: {}", ctx.accounts.token_mint.key());
        msg!("Amount SOL: {}", params.amount_sol);
        msg!("Tokens Minted: {}", tokens_to_mint);
        msg!("Updated Price per Token: {}", updated_price_per_token);
        msg!("Yes Token Supply: {}", market.yes_token_supply);
        msg!("No Token Supply: {}", market.no_token_supply);

        Ok(())
    }
}

// Define the event struct
#[event]
pub struct TokensPurchased {
    pub buyer: Pubkey,
    pub market: Pubkey,
    pub token_mint: Pubkey,
    pub amount_sol: u64,
    pub tokens_minted: u64,
    pub updated_price_per_token: u64,
}
