
import { useState, useEffect } from "react";
import {
  Settings as SettingsIcon,
  Store,
  User,
  Bell,
  Shield,
  Palette,
  Save,
  Upload,
  Mail,
  Phone,
  MapPin,
  Clock,
  Globe,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Smartphone,
  Calendar,
} from "lucide-react";

const defaultSettings = {
  pharmacyName: "PharmaPro Pharmacy",
  licenseNumber: "TN-MED-2024-00125",
  email: "pharmapro@gmail.com",
  phone: "+91 98765 43210",
  address: "Anna Nagar, Chennai, Tamil Nadu",
  adminName: "Admin User",
  adminEmail: "admin@pharmapro.com",
  currency: "INR (₹)",
  timezone: "Asia/Kolkata",
  language: "English",
  lowStockAlert: true,
  expiryAlert: true,
  emailNotifications: true,
  salesNotifications: false,
  desktopNotifications: true,
  twoFactor: false,
  autoLogout: true,
  darkMode: false,
};

const menuItems = [
  { id: "pharmacy", label: "Pharmacy Details", icon: Store },
  { id: "profile", label: "Admin Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "preferences", label: "Preferences", icon: Palette },
];

function Settings() {
  const [activeTab, setActiveTab] = useState("pharmacy");
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("pharmapro-settings");
    if (stored) {
      try {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) });
      } catch {
        localStorage.removeItem("pharmapro-settings");
      }
    }
  }, []);

  const updateField = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem("pharmapro-settings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    localStorage.setItem(
      "pharmapro-settings",
      JSON.stringify(defaultSettings)
    );
    setSaved(true);
  };

  const InputField = ({ label, icon: Icon, value, field, type = "text" }) => (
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
          onChange={(e) => updateField(field, e.target.value)}
          className={`w-full rounded-xl border border-slate-200 bg-white py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 ${
            Icon ? "pl-10 pr-4" : "px-4"
          }`}
        />
      </div>
    </div>
  );

  const Toggle = ({ label, description, field }) => (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-5 last:border-0">
      <div>
        <h4 className="text-sm font-semibold text-slate-800">{label}</h4>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        onClick={() => updateField(field, !settings[field])}
        aria-label={`Toggle ${label}`}
        aria-pressed={settings[field]}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          settings[field] ? "bg-blue-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
            settings[field] ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  const SectionHeader = ({ title, description }) => (
    <div className="mb-7">
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );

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
              />
              <InputField
                label="License Number"
                icon={Shield}
                field="licenseNumber"
                value={settings.licenseNumber}
              />
              <InputField
                label="Email Address"
                icon={Mail}
                field="email"
                value={settings.email}
                type="email"
              />
              <InputField
                label="Phone Number"
                icon={Phone}
                field="phone"
                value={settings.phone}
              />
              <div className="md:col-span-2">
                <InputField
                  label="Pharmacy Address"
                  icon={MapPin}
                  field="address"
                  value={settings.address}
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
                {settings.adminName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-slate-800">
                  {settings.adminName}
                </h3>
                <p className="text-sm text-slate-500">System Administrator</p>
                <span className="mt-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                  Administrator
                </span>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <InputField
                label="Full Name"
                icon={User}
                field="adminName"
                value={settings.adminName}
              />
              <InputField
                label="Email Address"
                icon={Mail}
                field="adminEmail"
                value={settings.adminEmail}
                type="email"
              />
            </div>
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
              />
              <Toggle
                label="Expiry Alerts"
                description="Receive alerts about medicines nearing expiry."
                field="expiryAlert"
              />
              <Toggle
                label="Email Notifications"
                description="Receive important updates through email."
                field="emailNotifications"
              />
              <Toggle
                label="Sales Notifications"
                description="Get notified whenever a new sale is completed."
                field="salesNotifications"
              />
              <Toggle
                label="Desktop Notifications"
                description="Enable browser notifications on your device."
                field="desktopNotifications"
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

            <div className="mb-7">
              <h3 className="mb-4 font-bold text-slate-800">
                Change Password
              </h3>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter a new password"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Password changes require backend authentication integration.
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              <Toggle
                label="Two-Factor Authentication"
                description="Enable an additional verification step for login."
                field="twoFactor"
              />
              <Toggle
                label="Automatic Logout"
                description="Automatically log out after inactivity."
                field="autoLogout"
              />
            </div>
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
              />
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f7fc] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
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
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
        >
          <Save size={17} />
          Save Changes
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
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Reset Settings
            </button>

            <button
              onClick={handleSave}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Save size={17} />
              Save Changes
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
