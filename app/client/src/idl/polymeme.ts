export type Polymeme = {
  "version": "0.1.0",
  "name": "polymeme",
  "instructions": [
    {
      "name": "initializeVault",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "InitializeVaultParams"
          }
        }
      ]
    },
    {
      "name": "updateVault",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "UpdateVaultParams"
          }
        }
      ]
    },
    {
      "name": "createPrediction",
      "accounts": [
        {
          "name": "creator",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "feeWallet",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "market",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "yesTokenMint",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "noTokenMint",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "yesMetadataAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "noMetadataAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tokenMetadataProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "CreatePredictionParams"
          }
        }
      ]
    },
    {
      "name": "buy",
      "accounts": [
        {
          "name": "buyer",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "market",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeWallet",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "buyerAta",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "BuyParams"
          }
        }
      ]
    },
    {
      "name": "sell",
      "accounts": [
        {
          "name": "seller",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "market",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeWallet",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "sellerAta",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "SellParams"
          }
        }
      ]
    },
    {
      "name": "resolveOutcome",
      "accounts": [
        {
          "name": "backend",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "market",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "ResolveOutcomeParams"
          }
        }
      ]
    },
    {
      "name": "withdraw",
      "accounts": [
        {
          "name": "winner",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "market",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "winTokenMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "winnerAta",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "market",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "marketType",
            "type": "u8"
          },
          {
            "name": "creator",
            "type": "publicKey"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "ticker",
            "type": "string"
          },
          {
            "name": "description",
            "type": "string"
          },
          {
            "name": "iconUrl",
            "type": "string"
          },
          {
            "name": "bannerUrl",
            "type": "string"
          },
          {
            "name": "expiresAt",
            "type": "u64"
          },
          {
            "name": "queryTokenMint",
            "type": "publicKey"
          },
          {
            "name": "query",
            "type": "u8"
          },
          {
            "name": "target",
            "type": "u128"
          },
          {
            "name": "yesTokenMint",
            "type": "publicKey"
          },
          {
            "name": "noTokenMint",
            "type": "publicKey"
          },
          {
            "name": "winTokenMint",
            "type": "publicKey"
          },
          {
            "name": "yesTokenSupply",
            "type": "u64"
          },
          {
            "name": "noTokenSupply",
            "type": "u64"
          },
          {
            "name": "solLiquidityPool",
            "type": "u64"
          },
          {
            "name": "curveParamA",
            "type": "u64"
          },
          {
            "name": "curveParamB",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "vault",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "publicKey"
          },
          {
            "name": "feeWallet",
            "type": "publicKey"
          },
          {
            "name": "backendWallet",
            "type": "publicKey"
          },
          {
            "name": "creationFee",
            "type": "u64"
          },
          {
            "name": "swapFeePercent",
            "type": "u16"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ],
  "types": [
    {
      "name": "BuyParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "amountSol",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "CreatePredictionParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "ticker",
            "type": "string"
          },
          {
            "name": "description",
            "type": "string"
          },
          {
            "name": "iconUrl",
            "type": "string"
          },
          {
            "name": "bannerUrl",
            "type": "string"
          },
          {
            "name": "marketType",
            "type": "u8"
          },
          {
            "name": "expiresAt",
            "type": "u64"
          },
          {
            "name": "queryTokenMint",
            "type": "publicKey"
          },
          {
            "name": "query",
            "type": "u8"
          },
          {
            "name": "target",
            "type": "u128"
          },
          {
            "name": "curveParamA",
            "type": "u64"
          },
          {
            "name": "curveParamB",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "ResolveOutcomeParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "yesOrNo",
            "type": "bool"
          }
        ]
      }
    },
    {
      "name": "SellParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "amountToken",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "InitializeVaultParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "feeWallet",
            "type": "publicKey"
          },
          {
            "name": "creationFee",
            "type": "u64"
          },
          {
            "name": "swapFeePercent",
            "type": "u16"
          },
          {
            "name": "backendWallet",
            "type": "publicKey"
          }
        ]
      }
    },
    {
      "name": "UpdateVaultParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "feeWallet",
            "type": "publicKey"
          },
          {
            "name": "creationFee",
            "type": "u64"
          },
          {
            "name": "swapFeePercent",
            "type": "u16"
          },
          {
            "name": "backendWallet",
            "type": "publicKey"
          }
        ]
      }
    }
  ],
  "events": [
    {
      "name": "MarketCreated",
      "fields": [
        {
          "name": "market",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "marketType",
          "type": "u8",
          "index": false
        },
        {
          "name": "creator",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "name",
          "type": "string",
          "index": false
        },
        {
          "name": "description",
          "type": "string",
          "index": false
        },
        {
          "name": "iconUrl",
          "type": "string",
          "index": false
        },
        {
          "name": "bannerUrl",
          "type": "string",
          "index": false
        },
        {
          "name": "expiresAt",
          "type": "u64",
          "index": false
        },
        {
          "name": "queryTokenMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "query",
          "type": "u8",
          "index": false
        },
        {
          "name": "target",
          "type": "u128",
          "index": false
        },
        {
          "name": "yesTokenMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "noTokenMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "curveParamA",
          "type": "u64",
          "index": false
        },
        {
          "name": "curveParamB",
          "type": "u64",
          "index": false
        }
      ]
    },
    {
      "name": "OutcomeResolved",
      "fields": [
        {
          "name": "market",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "winTokenMint",
          "type": "publicKey",
          "index": false
        }
      ]
    },
    {
      "name": "TokensPurchased",
      "fields": [
        {
          "name": "buyer",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "market",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "tokenMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "amountSol",
          "type": "u64",
          "index": false
        },
        {
          "name": "tokensMinted",
          "type": "u64",
          "index": false
        },
        {
          "name": "updatedPricePerToken",
          "type": "u64",
          "index": false
        }
      ]
    },
    {
      "name": "TokensSold",
      "fields": [
        {
          "name": "seller",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "market",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "tokenMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "amountToken",
          "type": "u64",
          "index": false
        },
        {
          "name": "solReturned",
          "type": "u64",
          "index": false
        },
        {
          "name": "updatedPricePerToken",
          "type": "u64",
          "index": false
        }
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "MarketNotExpired",
      "msg": "The market has not yet expired."
    },
    {
      "code": 6001,
      "name": "MarketExpired",
      "msg": "The market has expired, swapping is no longer allowed."
    },
    {
      "code": 6002,
      "name": "OutcomeAlreadyResolved",
      "msg": "The outcome has already been resolved."
    },
    {
      "code": 6003,
      "name": "OutcomeNotResolved",
      "msg": "The outcome has not been resolved."
    },
    {
      "code": 6004,
      "name": "InsufficientLiquidityProvision",
      "msg": "Insufficient liquidity provision."
    },
    {
      "code": 6005,
      "name": "InvalidToken",
      "msg": "Invalid token account"
    },
    {
      "code": 6006,
      "name": "ParameterIsZero",
      "msg": "The bonding curve parameter is zero."
    },
    {
      "code": 6007,
      "name": "InsufficientFunds",
      "msg": "It has insufficient funds to complete this transaction."
    }
  ]
};

export const IDL: Polymeme = {
  "version": "0.1.0",
  "name": "polymeme",
  "instructions": [
    {
      "name": "initializeVault",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "InitializeVaultParams"
          }
        }
      ]
    },
    {
      "name": "updateVault",
      "accounts": [
        {
          "name": "authority",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "UpdateVaultParams"
          }
        }
      ]
    },
    {
      "name": "createPrediction",
      "accounts": [
        {
          "name": "creator",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "feeWallet",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "market",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "yesTokenMint",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "noTokenMint",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "yesMetadataAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "noMetadataAccount",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "rent",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tokenMetadataProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "CreatePredictionParams"
          }
        }
      ]
    },
    {
      "name": "buy",
      "accounts": [
        {
          "name": "buyer",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "market",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeWallet",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "buyerAta",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "BuyParams"
          }
        }
      ]
    },
    {
      "name": "sell",
      "accounts": [
        {
          "name": "seller",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "market",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "feeWallet",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "sellerAta",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "systemProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "SellParams"
          }
        }
      ]
    },
    {
      "name": "resolveOutcome",
      "accounts": [
        {
          "name": "backend",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "vault",
          "isMut": false,
          "isSigner": false
        },
        {
          "name": "market",
          "isMut": true,
          "isSigner": false
        }
      ],
      "args": [
        {
          "name": "params",
          "type": {
            "defined": "ResolveOutcomeParams"
          }
        }
      ]
    },
    {
      "name": "withdraw",
      "accounts": [
        {
          "name": "winner",
          "isMut": true,
          "isSigner": true
        },
        {
          "name": "market",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "winTokenMint",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "winnerAta",
          "isMut": true,
          "isSigner": false
        },
        {
          "name": "tokenProgram",
          "isMut": false,
          "isSigner": false
        }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "market",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "marketType",
            "type": "u8"
          },
          {
            "name": "creator",
            "type": "publicKey"
          },
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "ticker",
            "type": "string"
          },
          {
            "name": "description",
            "type": "string"
          },
          {
            "name": "iconUrl",
            "type": "string"
          },
          {
            "name": "bannerUrl",
            "type": "string"
          },
          {
            "name": "expiresAt",
            "type": "u64"
          },
          {
            "name": "queryTokenMint",
            "type": "publicKey"
          },
          {
            "name": "query",
            "type": "u8"
          },
          {
            "name": "target",
            "type": "u128"
          },
          {
            "name": "yesTokenMint",
            "type": "publicKey"
          },
          {
            "name": "noTokenMint",
            "type": "publicKey"
          },
          {
            "name": "winTokenMint",
            "type": "publicKey"
          },
          {
            "name": "yesTokenSupply",
            "type": "u64"
          },
          {
            "name": "noTokenSupply",
            "type": "u64"
          },
          {
            "name": "solLiquidityPool",
            "type": "u64"
          },
          {
            "name": "curveParamA",
            "type": "u64"
          },
          {
            "name": "curveParamB",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "vault",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "publicKey"
          },
          {
            "name": "feeWallet",
            "type": "publicKey"
          },
          {
            "name": "backendWallet",
            "type": "publicKey"
          },
          {
            "name": "creationFee",
            "type": "u64"
          },
          {
            "name": "swapFeePercent",
            "type": "u16"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    }
  ],
  "types": [
    {
      "name": "BuyParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "amountSol",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "CreatePredictionParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "name",
            "type": "string"
          },
          {
            "name": "ticker",
            "type": "string"
          },
          {
            "name": "description",
            "type": "string"
          },
          {
            "name": "iconUrl",
            "type": "string"
          },
          {
            "name": "bannerUrl",
            "type": "string"
          },
          {
            "name": "marketType",
            "type": "u8"
          },
          {
            "name": "expiresAt",
            "type": "u64"
          },
          {
            "name": "queryTokenMint",
            "type": "publicKey"
          },
          {
            "name": "query",
            "type": "u8"
          },
          {
            "name": "target",
            "type": "u128"
          },
          {
            "name": "curveParamA",
            "type": "u64"
          },
          {
            "name": "curveParamB",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "ResolveOutcomeParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "yesOrNo",
            "type": "bool"
          }
        ]
      }
    },
    {
      "name": "SellParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "amountToken",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "InitializeVaultParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "feeWallet",
            "type": "publicKey"
          },
          {
            "name": "creationFee",
            "type": "u64"
          },
          {
            "name": "swapFeePercent",
            "type": "u16"
          },
          {
            "name": "backendWallet",
            "type": "publicKey"
          }
        ]
      }
    },
    {
      "name": "UpdateVaultParams",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "feeWallet",
            "type": "publicKey"
          },
          {
            "name": "creationFee",
            "type": "u64"
          },
          {
            "name": "swapFeePercent",
            "type": "u16"
          },
          {
            "name": "backendWallet",
            "type": "publicKey"
          }
        ]
      }
    }
  ],
  "events": [
    {
      "name": "MarketCreated",
      "fields": [
        {
          "name": "market",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "marketType",
          "type": "u8",
          "index": false
        },
        {
          "name": "creator",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "name",
          "type": "string",
          "index": false
        },
        {
          "name": "description",
          "type": "string",
          "index": false
        },
        {
          "name": "iconUrl",
          "type": "string",
          "index": false
        },
        {
          "name": "bannerUrl",
          "type": "string",
          "index": false
        },
        {
          "name": "expiresAt",
          "type": "u64",
          "index": false
        },
        {
          "name": "queryTokenMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "query",
          "type": "u8",
          "index": false
        },
        {
          "name": "target",
          "type": "u128",
          "index": false
        },
        {
          "name": "yesTokenMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "noTokenMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "curveParamA",
          "type": "u64",
          "index": false
        },
        {
          "name": "curveParamB",
          "type": "u64",
          "index": false
        }
      ]
    },
    {
      "name": "OutcomeResolved",
      "fields": [
        {
          "name": "market",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "winTokenMint",
          "type": "publicKey",
          "index": false
        }
      ]
    },
    {
      "name": "TokensPurchased",
      "fields": [
        {
          "name": "buyer",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "market",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "tokenMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "amountSol",
          "type": "u64",
          "index": false
        },
        {
          "name": "tokensMinted",
          "type": "u64",
          "index": false
        },
        {
          "name": "updatedPricePerToken",
          "type": "u64",
          "index": false
        }
      ]
    },
    {
      "name": "TokensSold",
      "fields": [
        {
          "name": "seller",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "market",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "tokenMint",
          "type": "publicKey",
          "index": false
        },
        {
          "name": "amountToken",
          "type": "u64",
          "index": false
        },
        {
          "name": "solReturned",
          "type": "u64",
          "index": false
        },
        {
          "name": "updatedPricePerToken",
          "type": "u64",
          "index": false
        }
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "MarketNotExpired",
      "msg": "The market has not yet expired."
    },
    {
      "code": 6001,
      "name": "MarketExpired",
      "msg": "The market has expired, swapping is no longer allowed."
    },
    {
      "code": 6002,
      "name": "OutcomeAlreadyResolved",
      "msg": "The outcome has already been resolved."
    },
    {
      "code": 6003,
      "name": "OutcomeNotResolved",
      "msg": "The outcome has not been resolved."
    },
    {
      "code": 6004,
      "name": "InsufficientLiquidityProvision",
      "msg": "Insufficient liquidity provision."
    },
    {
      "code": 6005,
      "name": "InvalidToken",
      "msg": "Invalid token account"
    },
    {
      "code": 6006,
      "name": "ParameterIsZero",
      "msg": "The bonding curve parameter is zero."
    },
    {
      "code": 6007,
      "name": "InsufficientFunds",
      "msg": "It has insufficient funds to complete this transaction."
    }
  ]
};
