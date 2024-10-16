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
    pub vault: Box<Account<'info, Vault>>,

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
    pub yes_token_mint: Box<Account<'info, Mint>>,

    #[account(
        init, 
        payer = creator, 
        mint::decimals = 9,
        mint::authority = market,
    )]
    pub no_token_mint: Box<Account<'info, Mint>>,

    /// CHECK:
    #[account(mut)]
    pub yes_metadata_account: AccountInfo<'info>,

    /// CHECK:
    #[account(mut)]
    pub no_metadata_account: AccountInfo<'info>,

    pub rent: Sysvar<'info, Rent>,

    /// CHECK:
    #[account(constraint = token_metadata_program.key == &mpl_token_metadata::ID)]
    pub token_metadata_program: AccountInfo<'info>,

    pub token_program: Program<'info, Token>,

    pub system_program: Program<'info, System>,
}

#[derive(AnchorSerialize, AnchorDeserialize)]
pub struct CreatePredictionParams {
    pub name: String,
    pub ticker: String,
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
        market.ticker = params.ticker.clone();
        market.description = params.description.clone();
        market.market_type = params.market_type;
        market.icon_url = params.icon_url.clone();
        market.banner_url = params.banner_url.clone();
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

        let bump = market.bump;
        let market_name = market.name.clone();
        let seeds = [b"market".as_ref(), market_name.as_ref(), &[bump]];
        let signer = &[&seeds[..]];

        let truncated_ticker = if params.ticker.len() > 5 {
            &params.ticker[0..5]
        } else {
            &params.ticker
        };

        // Create Metadata account for yes and no token
        let args = mpl_token_metadata::instructions::CreateMetadataAccountV3InstructionArgs {
            data: mpl_token_metadata::types::DataV2 {
                name: format!("${} - Mammoth - YES", params.ticker.clone()),
                symbol: format!("${}-YES", truncated_ticker),
                uri: "https://ipfs.io/ipfs/QmPxR53Poegeffkf4e5hPWjjm1Nci2CkLDnnwwKZXhXNbW".to_string(),
                seller_fee_basis_points: 0,
                creators: None,
                collection: None,
                uses: None,
            },
            is_mutable: true,
            collection_details: None,
        };

        let _ = &mpl_token_metadata::instructions::CreateMetadataAccountV3Cpi::invoke_signed(
            &mpl_token_metadata::instructions::CreateMetadataAccountV3Cpi {
                __program: &ctx.accounts.token_metadata_program.to_account_info(),
                metadata: &ctx.accounts.yes_metadata_account.to_account_info(),
                mint: &ctx.accounts.yes_token_mint.to_account_info(),
                mint_authority: &ctx.accounts.market.to_account_info(),
                payer: &ctx.accounts.creator.to_account_info(),
                update_authority: (&ctx.accounts.market.to_account_info(), true),
                system_program: &ctx.accounts.system_program.to_account_info(),
                rent: Some(&ctx.accounts.rent.to_account_info()),
                __args: args,
            },
            signer,
        );

        let args = mpl_token_metadata::instructions::CreateMetadataAccountV3InstructionArgs {
            data: mpl_token_metadata::types::DataV2 {
                name: format!("${} - Mammoth - NO", params.ticker.clone()),
                symbol: format!("${}-NO", truncated_ticker),
                uri: "https://ipfs.io/ipfs/QmQMaoVCrvZiAD5kQFQofSpMvumgWJr6PtjRGPuXgQLg5T".to_string(),
                seller_fee_basis_points: 0,
                creators: None,
                collection: None,
                uses: None,
            },
            is_mutable: true,
            collection_details: None,
        };

        let _ = &mpl_token_metadata::instructions::CreateMetadataAccountV3Cpi::invoke_signed(
            &mpl_token_metadata::instructions::CreateMetadataAccountV3Cpi {
                __program: &ctx.accounts.token_metadata_program.to_account_info(),
                metadata: &ctx.accounts.no_metadata_account.to_account_info(),
                mint: &ctx.accounts.no_token_mint.to_account_info(),
                mint_authority: &ctx.accounts.market.to_account_info(),
                payer: &ctx.accounts.creator.to_account_info(),
                update_authority: (&ctx.accounts.market.to_account_info(), true),
                system_program: &ctx.accounts.system_program.to_account_info(),
                rent: Some(&ctx.accounts.rent.to_account_info()),
                __args: args,
            },
            signer,
        );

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
            market_type: params.market_type,
            market: ctx.accounts.market.key(),
            creator: ctx.accounts.creator.key(),
            name: params.name,
            description: params.description,
            banner_url: params.banner_url,
            icon_url: params.icon_url,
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
    pub market_type: u8,
    pub creator: Pubkey,
    pub name: String,
    pub description: String,
    pub icon_url: String,
    pub banner_url: String,
    pub expires_at: u64,
    pub query_token_mint: Pubkey,
    pub query: u8,
    pub target: u128,
    pub yes_token_mint: Pubkey,
    pub no_token_mint: Pubkey,
    pub curve_param_a: u64,
    pub curve_param_b: u64,
}
