export class PlaidTransactionDto {
  transaction_id: string;
  account_id: string;
  amount: number;
  date: string;
  name: string;
  category?: string[];
  pending: boolean;
  // Additional fields Plaid might provide
  merchant_name?: string;
  iso_currency_code?: string;
}
