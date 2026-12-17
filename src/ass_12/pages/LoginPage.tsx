import React, { useEffect, useState } from "react";
import { Title } from "../../components/Title";
import { DEMO_ACCOUNT } from "../api";
import { redirect } from "../router";
import { login } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/typed";
import { block, errorText, field, hint, pill, primary } from "../ui";

interface LoginPageProps {
  next: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({ next }) => {
  const dispatch = useAppDispatch();
  const session = useAppSelector((state) => state.auth.session);
  const status = useAppSelector((state) => state.auth.status);
  const error = useAppSelector((state) => state.auth.error);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const loading = status === "loading";

  useEffect(() => {
    if (session) redirect(next);
  }, [session, next]);

  return (
    <form
      noValidate
      onSubmit={(event) => { event.preventDefault(); void dispatch(login({ email, password })); }}
      style={block}
    >
      <style>{".shop-input::placeholder{color:var(--subdued);opacity:.7}"}</style>
      <Title>Sign in</Title>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <input
          className="shop-input" type="email" autoComplete="username" aria-label="Email" placeholder="Email"
          value={email} onChange={(e) => setEmail(e.target.value)}
          onFocus={() => setFocused("email")} onBlur={() => setFocused(null)}
          style={field(focused === "email", "20px 20px 4px 4px")}
        />
        <input
          className="shop-input" type="password" autoComplete="current-password" aria-label="Password" placeholder="Password"
          value={password} onChange={(e) => setPassword(e.target.value)}
          onFocus={() => setFocused("password")} onBlur={() => setFocused(null)}
          style={field(focused === "password", "4px 4px 20px 20px")}
        />
      </div>
      {status === "failed" && error && <span role="alert" style={errorText}>{error}</span>}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <button type="submit" disabled={loading} style={{ ...primary, opacity: loading ? 0.7 : 1 }}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <button
          type="button"
          onClick={() => { setEmail(DEMO_ACCOUNT.email); setPassword(DEMO_ACCOUNT.password); }}
          style={pill}
        >
          Use demo account
        </button>
      </div>
      <span style={hint}>
        Demo account: {DEMO_ACCOUNT.email}&nbsp;/&nbsp;{DEMO_ACCOUNT.password}. Checkout and order history need a signed-in session.
      </span>
    </form>
  );
};