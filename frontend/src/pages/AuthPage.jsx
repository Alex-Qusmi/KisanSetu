import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../api/axiosInstance";
import {
  getStoredToken,
  getStoredUser,
  isTokenExpired,
  saveSession,
} from "../utils/authStorage";

const LANGUAGES = ["Hindi", "English", "Garhwali", "Kumaoni"];

function extractErrorMessage(err, fallback) {
  const data = err.response?.data;
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }
  if (err.response?.status === 401) {
    return "Invalid phone/email or password.";
  }
  if (err.response?.status === 409) {
    return "This phone number or email is already registered.";
  }
  if (err.response?.status === 400) {
    return "Please check your details (10-digit phone and 8+ character password).";
  }
  return fallback;
}

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [villages, setVillages] = useState([]);
  const [villagesLoading, setVillagesLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [loginForm, setLoginForm] = useState({
    identifier: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    name: "",
    phone: "",
    email: "",
    villageId: "",
    language: "Hindi",
    password: "",
  });

  const [touched, setTouched] = useState({
    name: false,
    phone: false,
    villageId: false,
    password: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  // Live validation criteria
  const isLoginValid =
    loginForm.identifier.trim().length > 0 && loginForm.password.length > 0;

  const isNameValid = registerForm.name.trim().length >= 2;
  const isPhoneValid = /^[0-9]{10}$/.test(registerForm.phone);
  const isVillageValid = Boolean(registerForm.villageId);
  const isPasswordValid = registerForm.password.length >= 8;

  const isRegisterValid =
    isNameValid &&
    isPhoneValid &&
    isVillageValid &&
    isPasswordValid &&
    villages.length > 0;

  useEffect(() => {
    const token = getStoredToken();
    const user = getStoredUser();
    if (token && user && !isTokenExpired(token)) {
      navigate(user.role === "ADMIN" ? "/admin" : "/farmer", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    setError("");
    setShowPassword(false);
    setTouched({
      name: false,
      phone: false,
      villageId: false,
      password: false,
    });

    if (!isRegister) {
      if (location.state?.message) {
        setNotice({
          variant: "success",
          title: location.state.title || "Account created",
          description: location.state.message,
        });
        if (location.state.phone) {
          setLoginForm((prev) => ({
            ...prev,
            identifier: location.state.phone,
          }));
        }
      } else if (searchParams.get("expired") === "1") {
        setNotice({
          variant: "warning",
          title: "Session expired",
          description: "Please sign in again to continue.",
        });
      } else {
        setNotice(null);
      }
    } else {
      setNotice(null);
    }
  }, [isRegister, location.state, searchParams]);

  useEffect(() => {
    if (!isRegister) return;
    let active = true;
    setVillagesLoading(true);

    api
      .get("/api/villages")
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setVillages(res.data);
        }
      })
      .catch(() => {
        if (active) {
          setError(
            "Could not load villages. Make sure the backend server is running."
          );
        }
      })
      .finally(() => {
        if (active) setVillagesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isRegister]);

  const markTouched = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!isLoginValid || loading) return;

    setError("");
    setNotice(null);
    setLoading(true);

    try {
      const { data } = await api.post("/api/auth/login", {
        identifier: loginForm.identifier.trim(),
        password: loginForm.password,
      });

      if (!data?.token || !data?.role) {
        setError("Unexpected response from server. Please try again.");
        return;
      }

      if (data.role === "FARMER" && !data.villageId) {
        setError("Your farmer account is missing a linked village. Contact admin.");
        return;
      }

      saveSession({ token: data.token, user: data });
      navigate(data.role === "ADMIN" ? "/admin" : "/farmer", { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to sign in. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      name: true,
      phone: true,
      villageId: true,
      password: true,
    });
    if (!isRegisterValid || loading) return;

    setError("");
    setLoading(true);

    const cleanPhone = registerForm.phone.trim();

    try {
      await api.post("/api/auth/register", {
        name: registerForm.name.trim(),
        phone: cleanPhone,
        email: registerForm.email.trim() || null,
        villageId: Number(registerForm.villageId),
        language: registerForm.language,
        password: registerForm.password,
      });

      navigate("/login", {
        replace: true,
        state: {
          title: "Account created",
          message:
            "Your mobile number is registered for village SMS alerts. Enter your password to sign in.",
          phone: cleanPhone,
        },
      });
    } catch (err) {
      setError(
        extractErrorMessage(err, "Registration failed. Please check your details.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-canvas pt-16 text-ink">
      <Navbar />

      <main className="flex w-full flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        {/* Clean, Larger Brand Mark Above Card */}
        <Link
          to="/"
          className="mb-7 inline-flex items-center gap-3 text-ink transition-opacity hover:opacity-85"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink font-serif text-xl font-normal text-white shadow-xs">
            K
          </span>
          <span className="text-2xl font-semibold tracking-tight text-ink">
            KisanSetu
          </span>
        </Link>

        <div
          className={`w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(20,20,19,0.03),0_10px_30px_rgba(20,20,19,0.04)] ${
            isRegister ? "max-w-xl" : "max-w-[430px]"
          }`}
        >
          <div className="p-6 sm:p-9">
            <div className="text-center">
              <h1 className="font-serif text-[27px] font-normal leading-tight tracking-tight text-ink sm:text-[31px]">
                {isRegister ? "Create your account" : "Sign in to KisanSetu"}
              </h1>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
                {isRegister
                  ? "Register your mobile number once to receive verified village schemes and SMS alerts."
                  : "Access verified schemes, tools, and alerts for your village."}
              </p>
            </div>

            {/* Status / Notice Banner */}
            {notice && (
              <div
                role="status"
                className={`mt-5 flex items-start gap-3 rounded-xl border p-3.5 ${
                  notice.variant === "warning"
                    ? "border-amber-200/80 bg-amber-50/70 text-amber-900"
                    : "border-verified/25 bg-verified-soft text-ink"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    notice.variant === "warning"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-verified/15 text-verified"
                  }`}
                >
                  {notice.variant === "warning" ? (
                    <Clock className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium ${
                      notice.variant === "warning"
                        ? "text-amber-950"
                        : "text-verified"
                    }`}
                  >
                    {notice.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    {notice.description}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Dismiss notice"
                  onClick={() => setNotice(null)}
                  className="shrink-0 cursor-pointer rounded-md p-1 text-muted transition-colors hover:bg-black/5 hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-3 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span className="leading-snug">{error}</span>
              </div>
            )}

            {!isRegister ? (
              <form onSubmit={handleLoginSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="login-identifier"
                    className="mb-1.5 block text-xs font-medium text-ink"
                  >
                    Phone number or email{" "}
                    <span className="text-muted/70" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    autoComplete="username"
                    placeholder="9876543210 or name@example.com"
                    value={loginForm.identifier}
                    onChange={(e) =>
                      setLoginForm((prev) => ({
                        ...prev,
                        identifier: e.target.value,
                      }))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition-all placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-medium text-ink"
                  >
                    Password{" "}
                    <span className="text-muted/70" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      className="min-h-[44px] w-full rounded-xl border border-border bg-canvas py-2.5 pl-3.5 pr-11 text-sm text-ink outline-none transition-all placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-2 text-muted transition-colors hover:bg-black/5 hover:text-ink focus:outline-none"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!isLoginValid || loading}
                  className="mt-2 min-h-[46px] w-full cursor-pointer touch-manipulation rounded-xl bg-ink py-2.5 text-sm font-medium text-white shadow-xs transition-all hover:bg-ink/90 disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/45 disabled:shadow-none"
                >
                  {loading ? "Signing in..." : "Sign in"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} noValidate className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-name"
                      className="mb-1.5 block text-xs font-medium text-ink"
                    >
                      Full name{" "}
                      <span className="text-muted/70" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      placeholder="Ramesh Kumar"
                      value={registerForm.name}
                      onBlur={() => markTouched("name")}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition-all placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10"
                    />
                    {touched.name && !isNameValid && (
                      <p className="mt-1 text-[11px] text-amber-800">
                        Enter your full name (at least 2 characters).
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="reg-phone"
                        className="block text-xs font-medium text-ink"
                      >
                        Mobile number{" "}
                        <span className="text-muted/70" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] tabular-nums ${
                          isPhoneValid ? "font-medium text-verified" : "text-muted"
                        }`}
                      >
                        {isPhoneValid && <Check className="h-3 w-3" />}
                        {registerForm.phone.length}/10
                      </span>
                    </div>
                    <input
                      id="reg-phone"
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="9876543210"
                      value={registerForm.phone}
                      onBlur={() => markTouched("phone")}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        }))
                      }
                      className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition-all placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10"
                    />
                    {touched.phone && !isPhoneValid && (
                      <p className="mt-1 text-[11px] text-amber-800">
                        Enter a valid 10-digit mobile number for SMS alerts.
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-village"
                      className="mb-1.5 block text-xs font-medium text-ink"
                    >
                      Village{" "}
                      <span className="text-muted/70" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <select
                      id="reg-village"
                      required
                      disabled={villagesLoading || villages.length === 0}
                      value={registerForm.villageId}
                      onBlur={() => markTouched("villageId")}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          villageId: e.target.value,
                        }))
                      }
                      className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition-all focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10 disabled:opacity-60"
                    >
                      <option value="">
                        {villagesLoading
                          ? "Loading villages..."
                          : villages.length === 0
                          ? "No villages available"
                          : "Select your village"}
                      </option>
                      {villages.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                          {v.district ? ` (${v.district})` : ""}
                        </option>
                      ))}
                    </select>
                    {touched.villageId && !isVillageValid && (
                      <p className="mt-1 text-[11px] text-amber-800">
                        Select your village to receive local alerts.
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-language"
                      className="mb-1.5 block text-xs font-medium text-ink"
                    >
                      SMS Language
                    </label>
                    <select
                      id="reg-language"
                      value={registerForm.language}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          language: e.target.value,
                        }))
                      }
                      className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition-all focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-email"
                      className="mb-1.5 block text-xs font-medium text-ink"
                    >
                      Email <span className="font-normal text-muted">(optional)</span>
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      placeholder="ramesh@example.com"
                      value={registerForm.email}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      className="min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition-all placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="reg-password"
                        className="block text-xs font-medium text-ink"
                      >
                        Password{" "}
                        <span className="text-muted/70" aria-hidden="true">
                          *
                        </span>
                      </label>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] ${
                          isPasswordValid ? "font-medium text-verified" : "text-muted"
                        }`}
                      >
                        {isPasswordValid && <Check className="h-3 w-3" />}
                        8+ chars
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        placeholder="Create a password"
                        value={registerForm.password}
                        onBlur={() => markTouched("password")}
                        onChange={(e) =>
                          setRegisterForm((prev) => ({
                            ...prev,
                            password: e.target.value,
                          }))
                        }
                        className="min-h-[44px] w-full rounded-xl border border-border bg-canvas py-2.5 pl-3.5 pr-11 text-sm text-ink outline-none transition-all placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-2 text-muted transition-colors hover:bg-black/5 hover:text-ink focus:outline-none"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {touched.password && !isPasswordValid && (
                      <p className="mt-1 text-[11px] text-amber-800">
                        Use at least 8 characters ({registerForm.password.length}/8).
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!isRegisterValid || loading}
                  className="mt-2 min-h-[46px] w-full cursor-pointer touch-manipulation rounded-xl bg-ink py-2.5 text-sm font-medium text-white shadow-xs transition-all hover:bg-ink/90 disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/45 disabled:shadow-none"
                >
                  {loading ? "Creating account..." : "Create account"}
                </button>
              </form>
            )}
          </div>

          {/* Bottom Card Footer Strip */}
          <div className="border-t border-border bg-canvas/60 px-6 py-4 text-center text-sm text-muted">
            {isRegister ? (
              <>
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-medium text-ink underline-offset-4 hover:underline"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New to KisanSetu?{" "}
                <Link
                  to="/register"
                  className="font-medium text-ink underline-offset-4 hover:underline"
                >
                  Create an account
                </Link>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}