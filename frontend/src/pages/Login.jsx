import { useState } from "react";
import { api, saveAuth } from "../lib/api";
import Apartment from "../components/Apartment";
import { MotionSelect } from "../components/MotionSettings";
import Typewriter from "../components/Typewriter";
import NamePlate from "../components/ui/NamePlate";

// 每句在逗號後換行，固定兩行，換句時版面才不會跳動；每行不超過 10 字
const PHRASES = [
  "共同支出先記下來，\n之後挑幾筆一起算清。",
  "這個月的電費，\n三個人平均分攤。",
  "週四晚上的垃圾車，\n今天輪到誰？",
  "衛生紙是誰先墊的，\n帳上都記得。",
];

export default function Login({ onDone }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isRegister = mode === "register";

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const path = isRegister ? "/auth/register" : "/auth/login";
      saveAuth(await api(path, { method: "POST", body: { username, password } }));
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="entry-page">
      <div className="entry-card">
        <NamePlate as="section" className="entry-hero">
          <div>
            <h1 className="entry-hero-name">HouseMate</h1>
            <p className="entry-hero-sub">室友共居管家</p>
          </div>
          <Typewriter className="tagline" phrases={PHRASES} />
          <Apartment />
          <p className="entry-hero-foot">記帳、結算、垃圾車輪值，同一戶一起管。</p>
        </NamePlate>

        <div className="entry-side">
          <form onSubmit={submit} className="entry-form-card memo" data-mode={mode}>
            <h2>{isRegister ? "建立帳號" : "歡迎回家！"}</h2>
            <p className="entry-lead">
              {isRegister ? "設定帳號和密碼，之後用邀請連結加入室友的群組。" : "用你的 HouseMate 帳號登入。"}
            </p>
            <label className="field">
              <span>帳號</span>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
                minLength={2}
              />
            </label>
            <label className="field">
              <span>密碼</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                minLength={6}
              />
            </label>

            {error && <p className="notice">{error}</p>}

            <button type="submit" disabled={busy}>
              {isRegister ? "建立帳號" : "登入"}
            </button>

            <div className="switch-mode">
              <button
                type="button"
                className="quiet"
                onClick={() => {
                  setMode(isRegister ? "login" : "register");
                  setError("");
                }}
              >
                {isRegister ? "已有帳號，改為登入" : "還沒有帳號？建立一個"}
              </button>
            </div>
            <MotionSelect />
          </form>
        </div>
      </div>
    </main>
  );
}
