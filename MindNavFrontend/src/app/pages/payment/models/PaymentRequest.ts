export interface PaymentRequest {
    amount: number;
    currency: string;
    payment_methods: string[] | number[];
    items: Item[];
    billing_data: BillingData;
    customer: Customer;
}

interface Item {
    name: string;
    amount: number;
    description: string;
    quantity: number;
    image?: string;
}

interface BillingData {
    apartment?: string;
    first_name: string;
    last_name: string;
    street?: string;
    building?: string;
    phone_number: string;
    shipping_method?: string;
    postal_code?: string;
    city?: string;
    country?: string;
    email: string;
    floor?: string;
    state?: string;
}

interface Customer {
    first_name: string;
    last_name: string;
    email: string;
}