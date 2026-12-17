export type OrderStatus = "Completed" | "Processing" | "Pending" | "Cancelled";
export type Category = "Electronics" | "Fashion" | "Home" | "Books";
export type StatusFilter = OrderStatus | "All";
export type CategoryFilter = Category | "All";
export type Metric = "revenue" | "sales";

export interface Order {
    id: string;
    date: string;
    customer: string;
    product: string;
    category: Category;
    quantity: number;
    amount: number;
    status: OrderStatus;
}

export interface Filters {
    from: string;
    to: string;
    category: CategoryFilter;
    status: StatusFilter;
}

export interface TrendPoint {
    date: string;
    revenue: number;
    sales: number;
}

export interface StatusCount {
    status: OrderStatus;
    count: number;
}

export const statuses: OrderStatus[] = ["Completed", "Processing", "Pending", "Cancelled"];
export const categories: Category[] = ["Electronics", "Fashion", "Home", "Books"];

const products: { name: string; category: Category; price: number }[] = [
    { name: "Wireless earbuds", category: "Electronics", price: 1999 },
    { name: "Power bank", category: "Electronics", price: 1499 },
    { name: "Smart watch", category: "Electronics", price: 3499 },
    { name: "Bluetooth speaker", category: "Electronics", price: 2299 },
    { name: "Cotton kurta", category: "Fashion", price: 899 },
    { name: "Denim jacket", category: "Fashion", price: 1799 },
    { name: "Running shoes", category: "Fashion", price: 2499 },
    { name: "Table lamp", category: "Home", price: 749 },
    { name: "Bedsheet set", category: "Home", price: 1199 },
    { name: "Ceramic mug set", category: "Home", price: 599 },
    { name: "Python programming guide", category: "Books", price: 549 },
    { name: "Short story collection", category: "Books", price: 349 },
];

const firstNames = ["Aarav", "Diya", "Ishaan", "Meera", "Kabir", "Ananya", "Rohan", "Sneha", "Arjun", "Priya", "Vikram", "Tanvi"];
const lastNames = ["Sen", "Das", "Ghosh", "Roy", "Mehta", "Nair", "Iyer", "Bose"];

export const LAST_DAY = "2026-12-15";
const DAYS = 90;

export function parseDate(value: string) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
}

export function toDateKey(date: Date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

export function shiftDate(value: string, days: number) {
    const date = parseDate(value);
    date.setDate(date.getDate() + days);
    return toDateKey(date);
}

export const FIRST_DAY = shiftDate(LAST_DAY, 1 - DAYS);

export const defaultFilters: Filters = {
    from: shiftDate(LAST_DAY, -29),
    to: LAST_DAY,
    category: "All",
    status: "All",
};

function createRandom(seed: number) {
    let state = seed;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function pickStatus(age: number, roll: number): OrderStatus {
    if (age <= 2) return roll < 0.45 ? "Pending" : roll < 0.9 ? "Processing" : "Cancelled";
    if (age <= 9) return roll < 0.5 ? "Completed" : roll < 0.8 ? "Processing" : roll < 0.9 ? "Pending" : "Cancelled";
    return roll < 0.88 ? "Completed" : "Cancelled";
}

function generateOrders() {
    const random = createRandom(2026);
    const pick = <T>(list: T[]) => list[Math.floor(random() * list.length)];
    const customers = Array.from({ length: 40 }, () => `${pick(firstNames)} ${pick(lastNames)}`);
    const list: Order[] = [];
    let nextId = 1001;

    for (let age = DAYS - 1; age >= 0; age--) {
        const date = shiftDate(LAST_DAY, -age);
        const weekend = [0, 6].includes(parseDate(date).getDay());
        const count = 1 + Math.floor(random() * (weekend ? 6 : 4)) + (age < 45 ? 1 : 0);
        for (let i = 0; i < count; i++) {
            const product = pick(products);
            const quantity = 1 + Math.floor(random() * 3);
            list.push({
                id: `ORD-${nextId++}`,
                date,
                customer: pick(customers),
                product: product.name,
                category: product.category,
                quantity,
                amount: product.price * quantity,
                status: pickStatus(age, random()),
            });
        }
    }
    return list;
}

export const orders = generateOrders();

export function applyFilters(list: Order[], filters: Filters) {
    return list.filter((order) =>
        (!filters.from || order.date >= filters.from)
        && (!filters.to || order.date <= filters.to)
        && (filters.category === "All" || order.category === filters.category)
        && (filters.status === "All" || order.status === filters.status));
}

export function summarize(list: Order[]) {
    const paid = list.filter((order) => order.status !== "Cancelled");
    const revenue = paid.reduce((sum, order) => sum + order.amount, 0);
    const units = paid.reduce((sum, order) => sum + order.quantity, 0);
    const perCustomer = new Map<string, number>();
    for (const order of list) perCustomer.set(order.customer, (perCustomer.get(order.customer) ?? 0) + 1);

    return {
        revenue,
        units,
        orders: list.length,
        completed: list.filter((order) => order.status === "Completed").length,
        cancelled: list.length - paid.length,
        customers: perCustomer.size,
        returning: [...perCustomer.values()].filter((count) => count > 1).length,
        average: paid.length ? revenue / paid.length : 0,
    };
}

export function dailyTrend(list: Order[], from: string, to: string): TrendPoint[] {
    const start = from || FIRST_DAY;
    const end = to || LAST_DAY;
    const points: TrendPoint[] = [];
    const byDate = new Map<string, TrendPoint>();

    for (let date = start; date <= end; date = shiftDate(date, 1)) {
        const point = { date, revenue: 0, sales: 0 };
        points.push(point);
        byDate.set(date, point);
    }
    for (const order of list) {
        const point = byDate.get(order.date);
        if (!point || order.status === "Cancelled") continue;
        point.revenue += order.amount;
        point.sales += order.quantity;
    }
    return points;
}

export function statusCounts(list: Order[]): StatusCount[] {
    return statuses.map((status) => ({ status, count: list.filter((order) => order.status === status).length }));
}

export function recentOrders(list: Order[], limit: number) {
    return [...list]
        .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
        .slice(0, limit);
}

export function formatMoney(value: number) {
    return "₹" + Math.round(value).toLocaleString("en-IN");
}

export function formatCompact(value: number) {
    return new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function formatDay(value: string) {
    return parseDate(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}