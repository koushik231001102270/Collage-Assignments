import { useEffect } from "react"
import { Container } from "../components/Container"
import { Section } from "../components/Section"
import { Header } from "./components/Header"
import { Footer } from "./components/Footer"
import { NavBar } from "./components/NavBar"
import { Notice } from "./components/Notice"
import { ActivityPage } from "./pages/ActivityPage"
import { CartPage } from "./pages/CartPage"
import { CheckoutPage } from "./pages/CheckoutPage"
import { LoginPage } from "./pages/LoginPage"
import { OrderPage, OrdersPage } from "./pages/OrdersPage"
import { ProductPage } from "./pages/ProductPage"
import { ShopPage } from "./pages/ShopPage"
import { matchRoute, navigate, redirect, usePath } from "./router"
import { loggedOut } from "./store/authSlice"
import { fetchProducts } from "./store/productsSlice"
import { selectCartCount } from "./store/selectors"
import { useAppDispatch, useAppSelector } from "./store/typed"

const protectedRoutes = ["checkout", "orders", "order"]

function App_12() {
    const dispatch = useAppDispatch()
    const path = usePath()
    const route = matchRoute(path)
    const session = useAppSelector((state) => state.auth.session)
    const cartCount = useAppSelector(selectCartCount)
    const blocked = protectedRoutes.includes(route.name) && !session

    useEffect(() => {
        void dispatch(fetchProducts())
    }, [dispatch])

    useEffect(() => {
        if (blocked) redirect(`/login?next=${encodeURIComponent(path)}`)
    }, [blocked, path])

    const handleSignOut = () => {
        dispatch(loggedOut())
        navigate("/")
    }

    const activeTab =
        route.name === "shop" || route.name === "product" ? "shop" :
            route.name === "checkout" ? "cart" :
                route.name === "order" ? "orders" : route.name

    const renderPage = () => {
        if (blocked) return <Notice message="Sign in to continue…" />
        switch (route.name) {
            case "shop":
                return <ShopPage />
            case "product":
                return <ProductPage key={route.id} id={route.id} />
            case "cart":
                return <CartPage />
            case "login":
                return <LoginPage next={route.next} />
            case "checkout":
                return <CheckoutPage />
            case "orders":
                return <OrdersPage />
            case "order":
                return <OrderPage id={route.id} />
            case "activity":
                return <ActivityPage />
            default:
                return <Notice message="Page not found" actionLabel="Go to shop" onAction={() => navigate("/")} />
        }
    }

    return (
        <Container>
            <Header
                title="E-Commerce Store"
                subtitle="A Redux Toolkit shop built on the Fake Store API."
                backHref="../../index.html"
            />
            <Section style={{ gap: 32 }}>
                <NavBar
                    active={activeTab}
                    cartCount={cartCount}
                    userName={session?.name ?? null}
                    onSignOut={handleSignOut}
                />
                {renderPage()}
            </Section>
            <Footer year={2026} author="Koushik" />
        </Container>
    )
}

export default App_12