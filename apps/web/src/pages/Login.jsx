import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage";
import { saveAccessToken, saveSession } from "../lib/session";
import { getCurrentUser, login } from "../services/auth-service";
import { getApiError } from "../services/error-service";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true); setError("");
    try {
      const session = await login({ email, password });
      // Axios reads the token from sessionStorage. Store it before requesting
      // /auth/me, otherwise that protected request would receive a 401.
      saveAccessToken(session.accessToken);
      const user = await getCurrentUser();
      saveSession(session.accessToken, user);
      const landingPage = user.role === "ADMIN" ? "/admin/staff" : "/staff/workspace";
      navigate(location.state?.from?.pathname || landingPage, { replace: true });
    } catch (requestError) {
      setError(requestError.response ? getApiError(requestError) : requestError.message);
    } finally { setSubmitting(false); }
  }

  return <main className="container py-5" style={{ maxWidth: 460 }}>
    <section className="card shadow-sm"><div className="card-body p-4">
      <div className="login-brand">
        <img src="/sunbeam.png" alt="Sunbeam" />
      </div>
      <h1 className="h3 mb-2 text-center">Sunbeam CMS</h1><p className="text-muted text-center mb-4">Sign in to manage your courses or workspace.</p>
      <ErrorMessage message={error} />
      <form onSubmit={submit}><div className="mb-3"><label className="form-label" htmlFor="email">Email</label><input className="form-control" id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
      <div className="mb-3"><label className="form-label" htmlFor="password">Password</label><input className="form-control" id="password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
      <button className="btn btn-primary w-100" disabled={submitting}>{submitting ? "Signing in..." : "Sign in"}</button></form>
    </div></section>
  </main>;
}
