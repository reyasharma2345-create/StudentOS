import { useState } from "react";

import {
  User,
  Bell,
  Sparkles,
  Palette,
  Save,
  Check,
  Mail,
} from "lucide-react";


function Settings() {

  const [profile, setProfile] = useState(window.prefs.profile || {
    name: window.student.email.split("@")[0],
    email: window.student.email,
  });


  const [notifications, setNotifications] = useState(window.prefs.notifications || {
    deadlines: true,
    studyReminders: true,
    weeklySummary: true,
    announcements: false,
  });


  const [aiSettings, setAiSettings] = useState(window.prefs.aiSettings || {
    personalizedResponses: true,
    studyInsights: true,
    learningSuggestions: true,
  });


  const [appearance, setAppearance] =
    useState(window.prefs.appearance||"light");


  const [saved, setSaved] =
    useState(false);


  function updateProfile(field, value) {

    setProfile((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);

  }


  function toggleNotification(field) {

    setNotifications((current) => ({
      ...current,
      [field]: !current[field],
    }));

    setSaved(false);

  }


  function toggleAI(field) {

    setAiSettings((current) => ({
      ...current,
      [field]: !current[field],
    }));

    setSaved(false);

  }


  async function saveSettings() {
    const prefs={profile,notifications,aiSettings,appearance}
    const r=await fetch("/api/preferences",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(prefs)})
    if(!r.ok)return alert("Unable to save preferences")
    window.prefs=prefs
    document.documentElement.dataset.theme=appearance
    window.dispatchEvent(new Event("profile"))

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);

  }


  return (

    <section className="dashboard-content settings-page">


      {/* ========================================
          HEADER
          ======================================== */}

      <div className="settings-header">

        <div>

          <span className="eyebrow">
            STUDENTOS PREFERENCES
          </span>

          <h1>
            Settings
          </h1>

          <p>
            Manage your profile, reminders and study preferences.
          </p>

        </div>


        <button
          className={
            `primary-button ${
              saved ? "save-success" : ""
            }`
          }
          onClick={saveSettings}
        >

          {saved ? (
            <Check size={16} />
          ) : (
            <Save size={16} />
          )}

          {saved
            ? "Changes Saved"
            : "Save Changes"}

        </button>

      </div>


      {/* ========================================
          SETTINGS LAYOUT
          ======================================== */}

      <div className="settings-layout">


        {/* ========================================
            PROFILE
            ======================================== */}

        <div className="settings-card">

          <div className="settings-card-header">

            <div className="settings-section-icon blue">

              <User size={18} />

            </div>

            <div>

              <h2>
                Profile
              </h2>

              <p>
                Your personal StudentOS information.
              </p>

            </div>

          </div>


          <div className="settings-profile-preview">

            <div className="settings-avatar">
              R
            </div>

            <div>

              <strong>
                {profile.name}
              </strong>

              <span>
                Student
              </span>

            </div>

          </div>


          <div className="settings-form-grid">

            <div className="settings-field">

              <label>
                Full Name
              </label>

              <div className="settings-input-wrapper">

                <User size={14} />

                <input
                  value={profile.name}
                  onChange={(event) =>
                    updateProfile(
                      "name",
                      event.target.value
                    )
                  }
                />

              </div>

            </div>


            <div className="settings-field">

              <label>
                Email
              </label>

              <div className="settings-input-wrapper">

                <Mail size={14} />

                <input
                  type="email"
                  value={profile.email}
                  onChange={(event) =>
                    updateProfile(
                      "email",
                      event.target.value
                    )
                  }
                />

              </div>

            </div>

          </div>

        </div>


        {/* ========================================
            NOTIFICATIONS
            ======================================== */}

        <div className="settings-card">

          <div className="settings-card-header">

            <div className="settings-section-icon gold">

              <Bell size={18} />

            </div>

            <div>

              <h2>
                Notifications
              </h2>

              <p>
                Choose which study reminders you receive.
              </p>

            </div>

          </div>


          <div className="settings-options">

            <SettingToggle
              title="Task deadlines"
              description="Show deadlines within two days on your dashboard."
              enabled={notifications.deadlines}
              onClick={() =>
                toggleNotification(
                  "deadlines"
                )
              }
            />


            <SettingToggle
              title="Study reminders"
              description="Show sessions starting within 24 hours on your dashboard."
              enabled={notifications.studyReminders}
              onClick={() =>
                toggleNotification(
                  "studyReminders"
                )
              }
            />


            <SettingToggle
              title="Weekly summary"
              description="Show the last seven days on your dashboard."
              enabled={notifications.weeklySummary}
              onClick={() =>
                toggleNotification(
                  "weeklySummary"
                )
              }
            />


            

          </div>

        </div>


        {/* ========================================
            AI PREFERENCES
            ======================================== */}

        <div className="settings-card">

          <div className="settings-card-header">

            <div className="settings-section-icon purple">

              <Sparkles size={18} />

            </div>

            <div>

              <h2>
                AI Preferences
              </h2>

              <p>
                Control how StudentOS AI assists you.
              </p>

            </div>

          </div>


          <div className="settings-options">

            <SettingToggle
              title="Personalized responses"
              description="Allow AI responses to use your study information."
              enabled={
                aiSettings.personalizedResponses
              }
              onClick={() =>
                toggleAI(
                  "personalizedResponses"
                )
              }
            />


            <SettingToggle
              title="Study insights"
              description="Allow StudentOS AI to analyze your study activity."
              enabled={
                aiSettings.studyInsights
              }
              onClick={() =>
                toggleAI(
                  "studyInsights"
                )
              }
            />


            <SettingToggle
              title="Learning suggestions"
              description="Receive topic and revision suggestions based on your progress."
              enabled={
                aiSettings.learningSuggestions
              }
              onClick={() =>
                toggleAI(
                  "learningSuggestions"
                )
              }
            />

          </div>

        </div>


        {/* ========================================
            APPEARANCE
            ======================================== */}

        <div className="settings-card">

          <div className="settings-card-header">

            <div className="settings-section-icon navy">

              <Palette size={18} />

            </div>

            <div>

              <h2>
                Appearance
              </h2>

              <p>
                Choose how StudentOS looks.
              </p>

            </div>

          </div>


          <div className="appearance-options">

            <button
              className={
                `appearance-option ${
                  appearance === "light"
                    ? "active"
                    : ""
                }`
              }
              onClick={() =>
                setAppearance("light")
              }
            >

              <div className="appearance-preview light-preview">

                <div></div>

              </div>

              <strong>
                Light
              </strong>

              <span>
                Ivory workspace
              </span>

            </button>


            <button
              className={
                `appearance-option ${
                  appearance === "dark"
                    ? "active"
                    : ""
                }`
              }
              onClick={() =>
                setAppearance("dark")
              }
            >

              <div className="appearance-preview dark-preview">

                <div></div>

              </div>

              <strong>
                Dark
              </strong>

              <span>
                Dark theme
              </span>

            </button>

          </div>

        </div>


        {/* ========================================
            ACCOUNT INFO
            ======================================== */}

        <div className="settings-account-card">

          <div>

            <span className="card-label">
              ACCOUNT
            </span>

            <h3>
              StudentOS Account
            </h3>

            <p>
              Signed in as {window.student.email}. Profile edits do not change your login.
            </p>

          </div>

          <span className="account-status">
            Personal account
          </span>

        </div>


      </div>

    </section>

  );

}


/* ========================================
   SETTING TOGGLE
   ======================================== */

function SettingToggle({
  title,
  description,
  enabled,
  onClick,
}) {

  return (

    <div className="setting-option">

      <div>

        <strong>
          {title}
        </strong>

        <span>
          {description}
        </span>

      </div>


      <button
        className={
          `settings-toggle ${
            enabled ? "enabled" : ""
          }`
        }
        onClick={onClick}
        aria-label={`Toggle ${title}`}
      >

        <span></span>

      </button>

    </div>

  );

}


export default Settings;