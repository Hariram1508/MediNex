
import { useState, useEffect } from "react";
import api from "../services/api";
import {
  Settings as SettingsIcon,
  Store,
  User,
  Bell,
  Shield,
  Palette,
  Save,
  Mail,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const defaultSettings = {
  pharmacyName: "",
  licenseNumber: "",
  email: "",
  phone: "",
  address: "",
  currency: "INR (₹)",
  timezone: "Asia/Kolkata",
  language: "English",
  lowStockAlert: true,
  expiryAlert: true,
  emailNotifications: true,
  salesNotifications: false,
  desktopNotifications: true,
  darkMode: false,
};

const menuItems = [
  { id: "pharmacy", label: "Pharmacy Details", icon: Store },
  { id: "profile", label: "Admin Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "preferences", label: "Preferences", icon: Palette },
];

function InputField({ label, icon: Icon, value, field, type = "text", onChange }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(field, e.target.value)}
          className={`w-full rounded-xl border border-slate-200 bg-white py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 ${
            Icon ? "pl-10 pr-4" : "px-4"
          }`}
        />
      </div>
    </div>
  );
}

function Toggle({ label, description, field, checked, onToggle }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-5 last:border-0">
      <div>
        <h4 className="text-sm font-semibold text-slate-800">{label}</h4>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => onToggle(field, !checked)}
        aria-label={`Toggle ${label}`}
        aria-pressed={checked}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-blue-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

function SectionHeader({ title, description }) {
  return (
    <div className="mb-7">
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function Settings({ admin, onLogout }) {
  const [activeTab, setActiveTab] = useState("pharmacy");
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get("/settings")
      .then(({ data }) => {
        if (active) setSettings({ ...defaultSettings, ...data.data });
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateField = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put("/settings", settings);
      setSettings({ ...defaultSettings, ...data.data });
      setError("");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (requestError) {
      setError(requestError.message);
      setSaved(false);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const { data } = await api.put("/settings", defaultSettings);
      setSettings({ ...defaultSettings, ...data.data });
      setError("");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (requestError) {
      setError(requestError.message);
      setSaved(false);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setPasswordError("");

    if (password.length < 12) {
      setPasswordError("New password must contain at least 12 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError("The new password and confirmation do not match.");
      return;
    }

    try {
      await api.post("/auth/change-password", {
        currentPassword,
        newPassword: password
      });
      setCurrentPassword("");
      setPassword("");
      setConfirmPassword("");
      onLogout();
    } catch (requestError) {
      setPasswordError(requestError.message);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "pharmacy":
        return (
          <>
            <SectionHeader
              title="Pharmacy Information"
              description="Manage your pharmacy business details."
            />

            <div className="mb-8 flex items-center gap-4 rounded-2xl bg-blue-50 p-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white">
                <Store size={30} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">
                  {settings.pharmacyName}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Pharmacy business account
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <CheckCircle size={13} /> Active Account
                </span>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <InputField
                label="Pharmacy Name"
                icon={Store}
                field="pharmacyName"
                value={settings.pharmacyName}
                onChange={updateField}
              />
              <InputField
                label="License Number"
                icon={Shield}
                field="licenseNumber"
                value={settings.licenseNumber}
                onChange={updateField}
              />
              <InputField
                label="Email Address"
                icon={Mail}
                field="email"
                value={settings.email}
                type="email"
                onChange={updateField}
              />
              <InputField
                label="Phone Number"
                icon={Phone}
                field="phone"
                value={settings.phone}
                onChange={updateField}
              />
              <div className="md:col-span-2">
                <InputField
                  label="Pharmacy Address"
                  icon={MapPin}
                  field="address"
                  value={settings.address}
                  onChange={updateField}
                />
              </div>
            </div>
          </>
        );

      case "profile":
        return (
          <>
            <SectionHeader
              title="Admin Profile"
              description="Manage your administrator account information."
            />

            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-400 text-2xl font-bold text-white">
                {admin.email.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-slate-800">
                  {admin.email}
                </h3>
                <p className="text-sm text-slate-500">System Administrator</p>
                <span className="mt-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                  Administrator
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-500">Administrator email: <strong className="text-slate-800">{admin.email}</strong></p>
          </>
        );

      case "notifications":
        return (
          <>
            <SectionHeader
              title="Notification Settings"
              description="Choose which alerts you want to receive."
            />

            <div className="divide-y divide-slate-100">
              <Toggle
                label="Low Stock Alerts"
                description="Get notified when medicine quantity is running low."
                field="lowStockAlert"
                checked={settings.lowStockAlert}
                onToggle={updateField}
              />
              <Toggle
                label="Expiry Alerts"
                description="Receive alerts about medicines nearing expiry."
                field="expiryAlert"
                checked={settings.expiryAlert}
                onToggle={updateField}
              />
              <Toggle
                label="Email Notifications"
                description="Receive important updates through email."
                field="emailNotifications"
                checked={settings.emailNotifications}
                onToggle={updateField}
              />
              <Toggle
                label="Sales Notifications"
                description="Get notified whenever a new sale is completed."
                field="salesNotifications"
                checked={settings.salesNotifications}
                onToggle={updateField}
              />
              <Toggle
                label="Desktop Notifications"
                description="Enable browser notifications on your device."
                field="desktopNotifications"
                checked={settings.desktopNotifications}
                onToggle={updateField}
              />
            </div>
          </>
        );

      case "security":
        return (
          <>
            <SectionHeader
              title="Security Settings"
              description="Manage your account security preferences."
            />

            <div className="mb-7 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex gap-3">
                <AlertCircle className="shrink-0 text-amber-600" size={20} />
                <div>
                  <h4 className="text-sm font-bold text-amber-800">
                    Security Reminder
                  </h4>
                  <p className="mt-1 text-xs text-amber-700">
                    Use a strong password and enable additional security
                    features to protect your account.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handlePasswordChange} className="mb-7 space-y-4">
              <h3 className="mb-4 font-bold text-slate-800">
                Change Password
              </h3>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Current Password
              </label>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter a new password"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Confirm New Password
              </label>
              <input
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
              <p className="text-xs text-slate-500">You will be signed out after the password changes.</p>
              {passwordError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{passwordError}</p>}
              <button type="submit" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">
                Update Password
              </button>
            </form>
          </>
        );

      case "preferences":
        return (
          <>
            <SectionHeader
              title="Application Preferences"
              description="Customize your PharmaPro application experience."
            />

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Currency
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) => updateField("currency", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option>INR (₹)</option>
                  <option>USD ($)</option>
                  <option>EUR (€)</option>
                  <option>GBP (£)</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Language
                </label>
                <select
                  value={settings.language}
                  onChange={(e) => updateField("language", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option>English</option>
                  <option>Tamil</option>
                  <option>Hindi</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Time Zone
                </label>
                <select
                  value={settings.timezone}
                  onChange={(e) => updateField("timezone", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="Asia/Kolkata">India (IST)</option>
                  <option value="UTC">UTC</option>
                  <option value="Europe/London">London</option>
                  <option value="America/New_York">New York</option>
                </select>
              </div>
            </div>

            <div className="mt-7 divide-y divide-slate-100">
              <Toggle
                label="Dark Mode Preference"
                description="Save your preference for a dark application theme."
                field="darkMode"
                checked={settings.darkMode}
                onToggle={updateField}
              />
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {loading && <p className="rounded-xl bg-white p-3 text-sm text-slate-500">Loading settings…</p>}
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
            <SettingsIcon size={15} />
            <span>PharmaPro</span>
            <span>/</span>
            <span className="text-blue-600">Settings</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
            Settings
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your pharmacy and application settings.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving || loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={17} />
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>

      {saved && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <CheckCircle size={18} />
          Settings saved successfully!
        </div>
      )}

      {/* Main Layout */}
      <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <h3 className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            General Settings
          </h3>

          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="mt-7 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 p-4 text-white">
            <Shield size={23} />
            <h4 className="mt-3 text-sm font-bold">Your Data Matters</h4>
            <p className="mt-2 text-xs leading-5 text-blue-100">
              Keep your pharmacy information updated and secure.
            </p>
          </div>
        </aside>

        {/* Content */}
        <main className="min-w-0 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
          {renderContent()}

          <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
            <button
              onClick={handleReset}
              disabled={saving || loading}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Reset Settings
            </button>

            <button
              onClick={handleSave}
              disabled={saving || loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </main>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        PharmaPro Pharmacy Management System · Settings
      </p>
    </div>
  );
}

export default Settings;
