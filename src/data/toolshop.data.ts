export interface ProductSearchData {
  readonly searchQuery: string;
  readonly exactProductName: string;
  readonly outOfStockProductName: string;
  readonly defaultQuantity: string;
}

export interface BillingAddressData {
  readonly countryCode: string;
  readonly postalCode: string;
  readonly houseNumber: string;
  readonly street: string;
  readonly city: string;
  readonly state: string;
}

export interface CheckoutPaymentData {
  readonly methodValue: string;
  readonly expectedSuccessMessage: string;
  readonly invoicePattern: RegExp;
}

export const PRODUCT_DATA: ProductSearchData = {
  searchQuery: 'Pliers',
  exactProductName: 'Pliers',
  outOfStockProductName: 'Combination Pliers',
  defaultQuantity: '1',
};

export const BILLING_ADDRESS_DATA: BillingAddressData = {
  countryCode: 'AT',
  postalCode: '1010',
  houseNumber: '98',
  street: 'Test street',
  city: 'Vienna',
  state: 'Vienna',
};

export const PAYMENT_DATA: CheckoutPaymentData = {
  methodValue: 'cash-on-delivery',
  expectedSuccessMessage: 'Payment was successful',
  invoicePattern: /Thanks for your order! Your invoice number is INV-\d+\./,
};
