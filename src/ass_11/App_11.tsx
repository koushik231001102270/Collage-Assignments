import { useState } from "react"
import { Stack } from "@mui/material"
import { ThemeProvider } from "@mui/material/styles"
import { Container } from "../components/Container"
import { Section } from "../components/Section"
import { Title } from "../components/Title"
import { Header } from "./components/Header"
import { Footer } from "./components/Footer"
import { FilterBar } from "./components/FilterBar"
import { StatWidgets } from "./components/StatWidgets"
import { TrendChart } from "./components/TrendChart"
import { StatusPieChart } from "./components/StatusPieChart"
import { RecentOrders } from "./components/RecentOrders"
import {
    applyFilters, dailyTrend, defaultFilters, orders, recentOrders, statusCounts, summarize,
} from "./orders"
import type { Filters, Metric, OrderStatus } from "./orders"
import { theme } from "./theme"

function App_11() {
    const [filters, setFilters] = useState<Filters>(defaultFilters)
    const [metric, setMetric] = useState<Metric>("revenue")

    const filtered = applyFilters(orders, filters)
    const summary = summarize(filtered)
    const trend = dailyTrend(filtered, filters.from, filters.to)
    const counts = statusCounts(filtered)
    const recent = recentOrders(filtered, 8)

    const handlePickStatus = (status: OrderStatus) => {
        setFilters({ ...filters, status: filters.status === status ? "All" : status })
    }

    return (
        <ThemeProvider theme={theme}>
            <Container>
                <Header
                    title="React Dashboard"
                    subtitle="Revenue, sales, orders and customers for an order management system."
                    backHref="../../index.html"
                />
                <Section style={{ gap: 32 }}>
                    <FilterBar value={filters} onChange={setFilters} onReset={() => setFilters(defaultFilters)} />
                    <Stack sx={{ gap: "12px" }}>
                        <Title>Overview</Title>
                        <StatWidgets
                            revenue={summary.revenue}
                            average={summary.average}
                            units={summary.units}
                            orders={summary.orders}
                            completed={summary.completed}
                            cancelled={summary.cancelled}
                            customers={summary.customers}
                            returning={summary.returning}
                        />
                    </Stack>
                    <TrendChart points={trend} metric={metric} onMetricChange={setMetric} />
                    <Stack sx={{ gap: "12px" }}>
                        <Title>Order status</Title>
                        <StatusPieChart counts={counts} active={filters.status} onSelect={handlePickStatus} />
                    </Stack>
                    <Stack sx={{ gap: "12px" }}>
                        <Title>Recent orders — {recent.length}</Title>
                        <RecentOrders orders={recent} />
                    </Stack>
                </Section>
                <Footer year={2026} author="Koushik" />
            </Container>
        </ThemeProvider>
    )
}

export default App_11