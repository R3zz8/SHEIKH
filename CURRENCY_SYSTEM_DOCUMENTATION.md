# Currency System Documentation

## Overview

The Crypto Vault currency system has been updated to use **USD as the sole currency**. All product prices in the database are stored in USD, and all transactions are processed in USD. The multi-currency functionality, including support for EUR and AED, has been removed to simplify the system and ensure consistency.

## Key Features

- **Base Currency**: USD (United States Dollar)
- **Supported Currencies**: USD only
- **Standardized Transactions**: All prices, balances, and transactions are in USD.
- **Simplified Logic**: The currency conversion library has been streamlined to handle only USD.

## File Structure

The relevant files for the currency system are:

```
src/lib/
├── currencyConfig.ts     # Central currency configuration (USD only)
└── currency.ts           # Currency formatting functions (USD only)

prisma/
└── schema.prisma         # Database schema with USD as the standard currency
```

## Configuration

### Currency Mapping (`src/lib/currencyConfig.ts`)

The configuration has been simplified to support only USD:

```typescript
export const CURRENCY_MAP = {
  default: 'USD',
  en: 'USD',
  ar: 'USD',
} as const;
```

### Exchange Rates

Exchange rates are no longer in use, as the system is single-currency.

## Usage Examples

### Price Formatting

To format a price in USD, use the `formatPrice` function from `src/lib/currency.ts`:

```typescript
import { formatPrice } from '@/lib/currency';

const price = 120.00;
const formattedPrice = formatPrice(price); // "$120.00"
```

## Database Schema

All currency-related fields in the database are now stored in USD. This includes prices in the `Product` model and balances in the `Wallet` model.

### Product Model

```prisma
model Product {
  id        String @id @default(uuid())
  name      String @unique
  basePrice Float  @default(0.0) // Stored in USD
  // ... other fields
}
```

### Wallet Model

```prisma
model Wallet {
  id      String @id @default(cuid())
  userId  String @unique
  balance Float  @default(0) // Stored in USD
  profit  Float  @default(0) // Stored in USD
  // ... other fields
}
```

## Migration

A migration to a USD-only system has been completed. All historical data, including user balances and product prices, has been converted to USD. The `CurrencySwitcher` component has been removed, as it is no longer needed.

## Future Enhancements

The system is currently single-currency (USD). If multi-currency support is needed in the future, the following enhancements could be considered:

1.  **API Integration**: Integrate a real-time currency conversion API.
2.  **Add More Currencies**: Extend the system to support other currencies.
3.  **Historical Rates**: Store historical exchange rates for analytics.
4.  **Admin Panel**: Create a currency management interface for administrators.

## Troubleshooting

-   **Incorrect Currency Display**: Ensure that all calls to `formatPrice` do not include a currency argument, as the function now defaults to USD.
-   **Data Inconsistencies**: Verify that all currency-related fields in the database are stored in USD.
-   **Migration Issues**: If any non-USD values are found, run the migration script to standardize the data.
