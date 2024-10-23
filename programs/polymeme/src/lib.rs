pub mod ins;
pub mod state;
pub mod utils;

use ins::*;
use state::*;
use utils::*;

use anchor_lang::prelude::*;
use anchor_lang::system_program;
use anchor_spl::token::{burn, mint_to, Burn, Mint, MintTo, Token, TokenAccount};

declare_id!("8gpJ3UFK39jLj6DNzr2Kkqi8s8jeHmhUYk2DSMbwUo2J");

#[program]
pub mod polymeme {
    use super::*;

    pub fn initialize_vault(
        ctx: Context<InitializeVault>,
        params: InitializeVaultParams,
    ) -> Result<()> {
        InitializeVault::handler(ctx, params)
    }

    pub fn update_vault(ctx: Context<UpdateVault>, params: UpdateVaultParams) -> Result<()> {
        UpdateVault::handler(ctx, params)
    }

    pub fn create_prediction(
        ctx: Context<CreatePrediction>,
        params: CreatePredictionParams,
    ) -> Result<()> {
        CreatePrediction::handler(ctx, params)
    }

    pub fn buy(ctx: Context<Buy>, params: BuyParams) -> Result<()> {
        Buy::handler(ctx, params)
    }

    pub fn sell(ctx: Context<Sell>, params: SellParams) -> Result<()> {
        Sell::handler(ctx, params)
    }

    pub fn resolve_outcome(
        ctx: Context<ResolveOutcome>,
        params: ResolveOutcomeParams,
    ) -> Result<()> {
        ResolveOutcome::handler(ctx, params)
    }

    pub fn withdraw(ctx: Context<Withdraw>) -> Result<()> {
        Withdraw::handler(ctx)
    }

    pub fn close_pda(ctx: Context<ClosePda>) -> Result<()> {
        ClosePda::handler(ctx)
    }
}
