export interface Product {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
    rating: { rate: number; count: number };
}

export type RequestStatus = "idle" | "loading" | "succeeded" | "failed";
export type SortKey = "featured" | "price-asc" | "price-desc" | "rating";
export type MinRating = 0 | 3 | 4;
export type PaymentMethod = "Card" | "UPI" | "Cash on delivery";

export interface CartItem {
    id: number;
    title: string;
    price: number;
    image: string;
    quantity: number;
}

export interface Totals {
    itemCount: number;
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
}

export interface Shipping {
    name: string;
    address: string;
    city: string;
    postcode: string;
}

export interface CheckoutDetails {
    shipping: Shipping;
    payment: PaymentMethod;
    simulateFailure: boolean;
}

export interface OrderRequest extends CheckoutDetails {
    items: CartItem[];
    totals: Totals;
    coupon: string | null;
}

export interface Order {
    id: string;
    createdAt: string;
    items: CartItem[];
    totals: Totals;
    coupon: string | null;
    shipping: Shipping;
    payment: PaymentMethod;
}

export interface Session {
    name: string;
    email: string;
    token: string;
    expiresAt: number;
}

export interface Credentials {
    email: string;
    password: string;
}