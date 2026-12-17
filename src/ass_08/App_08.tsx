import { useEffect, useState } from "react"
import { Container } from "../components/Container"
import { Section } from "../components/Section"
import { Title } from "../components/Title"
import { Header } from "./components/Header"
import { Footer } from "./components/Footer"
import { MonthPicker } from "./components/MonthPicker"
import { MonthlySummary } from "./components/MonthlySummary"
import { CategoryPieChart } from "./components/CategoryPieChart"
import { IncomeExpenseChart } from "./components/IncomeExpenseChart"
import { DailyTrendChart } from "./components/DailyTrendChart"
import { ExpenseForm } from "./components/ExpenseForm"
import { FilterBar } from "./components/FilterBar"
import { ExpenseList } from "./components/ExpenseList"
import { block, labelRow, pill } from "./ui"
import {
    entries as seed, categoryTotals, dailyTotals, exportCSV, latestMonth, load, monthlyTotals, save, sumBy,
} from "./expenses"
import type { Category, CategoryFilter, Entry, EntryDraft } from "./expenses"

const STORAGE_KEY = "ass08-entries"

function App_08() {
    const [entries, setEntries] = useState<Entry[]>(() => load<Entry[]>(STORAGE_KEY, seed))
    const [month, setMonth] = useState(() => latestMonth(entries))
    const [category, setCategory] = useState<CategoryFilter>("All")
    const [search, setSearch] = useState("")

    useEffect(() => save(STORAGE_KEY, entries), [entries])

    const inCategory = (entry: Entry) => category === "All" || entry.category === category
    const query = search.trim().toLowerCase()

    const monthEntries = entries.filter((entry) => entry.date.startsWith(month))
    const income = sumBy(monthEntries, "Income")
    const expense = sumBy(monthEntries, "Expense")
    const slices = categoryTotals(monthEntries)
    const history = monthlyTotals(entries, month, 6)
    const daily = dailyTotals(monthEntries.filter(inCategory), month)
    const visible = monthEntries
        .filter(inCategory)
        .filter((entry) => `${entry.title} ${entry.category}`.toLowerCase().includes(query))
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

    const handleAdd = (draft: EntryDraft) => {
        const id = Math.max(0, ...entries.map((entry) => entry.id)) + 1
        setEntries([...entries, { ...draft, id }])
        setMonth(draft.date.slice(0, 7))
        setCategory("All")
        setSearch("")
    }

    const handleDelete = (id: number) => {
        setEntries(entries.filter((entry) => entry.id !== id))
    }

    const handlePickCategory = (picked: Category) => {
        setCategory(category === picked ? "All" : picked)
    }

    return (
        <Container>
            <Header
                title="Expense Tracker"
                subtitle="Record, categorize and analyze your income and expenses."
                backHref="../../index.html"
            />
            <Section style={{ gap: 32 }}>
                <div style={{ ...labelRow, marginTop: 16 }}>
                    <Title>Monthly summary</Title>
                    <MonthPicker value={month} onChange={setMonth} />
                </div>
                <MonthlySummary income={income} expense={expense} topCategory={slices[0]?.category} />
                <div style={block}>
                    <Title>Expenses by category</Title>
                    <CategoryPieChart slices={slices} active={category} onSelect={handlePickCategory} />
                </div>
                <div style={block}>
                    <Title>Income vs expense</Title>
                    <IncomeExpenseChart months={history} selected={month} onSelect={setMonth} />
                </div>
                <div style={block}>
                    <Title>Daily expenses{category === "All" ? "" : ` — ${category}`}</Title>
                    <DailyTrendChart days={daily} month={month} />
                </div>
                <ExpenseForm onAdd={handleAdd} />
                <div style={block}>
                    <div style={labelRow}>
                        <Title>Transactions — {visible.length}</Title>
                        <button
                            onClick={() => exportCSV(visible, `expenses-${month}.csv`)}
                            disabled={visible.length === 0}
                            style={{ ...pill, opacity: visible.length === 0 ? 0.7 : 1 }}
                        >
                            Export CSV
                        </button>
                    </div>
                    <FilterBar search={search} category={category} onSearch={setSearch} onCategory={setCategory} />
                    <ExpenseList entries={visible} onDelete={handleDelete} />
                </div>
            </Section>
            <Footer year={2026} author="Koushik" />
        </Container>
    )
}

export default App_08