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
import { useLanguage } from "../context/LanguageContext";

const LANGUAGES = ["Hindi", "English", "Garhwali", "Kumaoni"];

function extractErrorMessage(err, fallback, t) {
  const data = err.response?.data;
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }
  if (err.response?.status === 401) {
    return t.errInvalidCredentials;
  }
  if (err.response?.status === 409) {
    return t.errAlreadyRegistered;
  }
  if (err.response?.status === 400) {
    return t.errBadRequest;
  }
  return fallback;
}

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();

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
      if (location.state?.registered) {
        setNotice({
          variant: "success",
          title: t.accountCreatedTitle,
          description: t.accountCreatedMessage,
        });
        if (location.state.phone) {
          setLoginForm((prev) => ({
            ...prev,
            identifier: location.state.phone,
          }));
        }
      } else if (location.state?.message) {
        setNotice({
          variant: "success",
          title: location.state.title || t.accountCreatedTitle,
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
          title: t.sessionExpiredTitle,
          description: t.sessionExpiredDesc,
        });
      } else {
        setNotice(null);
      }
    } else {
      setNotice(null);
    }
  }, [isRegister, location.state, searchParams, t]);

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
          setError(t.errLoadVillages);
        }
      })
      .finally(() => {
        if (active) setVillagesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isRegister, t.errLoadVillages]);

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
        setError(t.errUnexpectedServer);
        return;
      }

      if (data.role === "FARMER" && !data.villageId) {
        setError(t.errMissingVillage);
        return;
      }

      saveSession({ token: data.token, user: data });
      navigate(data.role === "ADMIN" ? "/admin" : "/farmer", { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, t.errUnableToSignIn, t));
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
          registered: true,
          phone: cleanPhone,
        },
      });
    } catch (err) {
      setError(extractErrorMessage(err, t.errRegistrationFailed, t));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "min-h-[44px] w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-base text-ink outline-none transition-all placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:ring-2 focus:ring-ink/10 sm:text-sm";

  return (
    <div className="flex min-h-dvh w-full flex-col bg-canvas pt-16 text-ink">
      <Navbar />

      <main className="flex w-full flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        {/* Static Non-Redirecting Brand Mark Above Card */}
        <div
          aria-label="KisanSetu"
          className="mb-7 inline-flex select-none items-center gap-3 text-ink"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink font-serif text-xl font-normal text-white shadow-xs">
            K
          </span>
          <span className="text-2xl font-semibold tracking-tight text-ink">
            KisanSetu
          </span>
        </div>

        <div
          className={`w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(20,20,19,0.03),0_10px_30px_rgba(20,20,19,0.04)] ${
            isRegister ? "max-w-xl" : "max-w-[430px]"
          }`}
        >
          <div className="p-6 sm:p-9">
            <div className="text-center">
              <h1 className="font-serif text-[27px] font-normal leading-tight tracking-tight text-ink sm:text-[31px]">
                {isRegister ? t.authCreateTitle : t.authSignInTitle}
              </h1>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
                {isRegister ? t.authCreateSubtitle : t.authSignInSubtitle}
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
                  aria-label={t.dismissNotice}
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
                    {t.identifierLabel}{" "}
                    <span className="text-muted/70" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    autoComplete="username"
                    placeholder={t.identifierPlaceholder}
                    value={loginForm.identifier}
                    onChange={(e) =>
                      setLoginForm((prev) => ({
                        ...prev,
                        identifier: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-medium text-ink"
                  >
                    {t.passwordLabel}{" "}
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
                      placeholder={t.passwordPlaceholder}
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm((prev) => ({
                          ...prev,
                          password: e.target.value,
                        }))
                      }
                      className={`${inputClass} pr-11`}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? t.hidePassword : t.showPassword}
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
                  {loading ? t.signingInBtn : t.signInBtn}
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
                      {t.fullNameLabel}{" "}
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
                      placeholder={t.fullNamePlaceholder}
                      value={registerForm.name}
                      onBlur={() => markTouched("name")}
                      onChange={(e) =>
                        setRegisterForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                    {touched.name && !isNameValid && (
                      <p className="mt-1 text-[11px] text-amber-800">
                        {t.errNameInvalid}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="reg-phone"
                        className="block text-xs font-medium text-ink"
                      >
                        {t.mobileLabel}{" "}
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
                      inputMode="numeric"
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
                      className={inputClass}
                    />
                    {touched.phone && !isPhoneValid && (
                      <p className="mt-1 text-[11px] text-amber-800">
                        {t.errPhoneInvalid}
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
                      {t.villageLabel}{" "}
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
                      className={`${inputClass} px-3 disabled:opacity-60`}
                    >
                      <option value="">
                        {villagesLoading
                          ? t.loadingVillages
                          : villages.length === 0
                          ? t.noVillagesAvailable
                          : t.selectVillage}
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
                        {t.errVillageInvalid}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-language"
                      className="mb-1.5 block text-xs font-medium text-ink"
                    >
                      {t.smsLanguageLabel}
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
                      className={`${inputClass} px-3`}
                    >
                      {LANGUAGES.map((langOption) => (
                        <option key={langOption} value={langOption}>
                          {langOption}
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
                      {t.emailLabel}{" "}
                      <span className="font-normal text-muted">
                        {t.optionalLabel}
                      </span>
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
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="reg-password"
                        className="block text-xs font-medium text-ink"
                      >
                        {t.passwordLabel}{" "}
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
                        {t.minCharsHint}
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        placeholder={t.createPasswordPlaceholder}
                        value={registerForm.password}
                        onBlur={() => markTouched("password")}
                        onChange={(e) =>
                          setRegisterForm((prev) => ({
                            ...prev,
                            password: e.target.value,
                          }))
                        }
                        className={`${inputClass} pr-11`}
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? t.hidePassword : t.showPassword}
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
                        {t.errPasswordInvalidPrefix} ({registerForm.password.length}/8).
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!isRegisterValid || loading}
                  className="mt-2 min-h-[46px] w-full cursor-pointer touch-manipulation rounded-xl bg-ink py-2.5 text-sm font-medium text-white shadow-xs transition-all hover:bg-ink/90 disabled:cursor-not-allowed disabled:bg-ink/20 disabled:text-ink/45 disabled:shadow-none"
                >
                  {loading ? t.creatingAccountBtn : t.createAccountBtn}
                </button>
              </form>
            )}
          </div>

          {/* Bottom Card Footer Strip */}
          <div className="border-t border-border bg-canvas/60 px-6 py-4 text-center text-sm text-muted">
            {isRegister ? (
              <>
                {t.alreadyHaveAccount}{" "}
                <Link
                  to="/login"
                  className="font-medium text-ink underline-offset-4 hover:underline"
                >
                  {t.signInBtn}
                </Link>
              </>
            ) : (
              <>
                {t.newToKisanSetu}{" "}
                <Link
                  to="/register"
                  className="font-medium text-ink underline-offset-4 hover:underline"
                >
                  {t.createAnAccountLink}
                </Link>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}