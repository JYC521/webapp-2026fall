import { useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { clearAuth, currentUsername, getToken } from "./lib/api";
import { MotionSelect } from "./components/MotionSettings";
import Login from "./pages/Login";
import Groups from "./pages/Groups";
import GroupLayout from "./components/GroupLayout";
import Ledger from "./pages/Ledger";
import History from "./pages/History";
import Members from "./pages/Members";
import Join from "./pages/Join";
import Household from "./pages/Household";
import Notifications from "./pages/Notifications";
import "./index.css";
import "./styles/dashboard.css";
import "./styles/login.css";
import "./styles/receipts.css";
import "./styles/ledger.css";
import "./styles/motion.css";
import Icon from "./components/ui/Icon";
import NamePlate from "./components/ui/NamePlate";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));

  if (!loggedIn) return <Login onDone={() => setLoggedIn(true)} />;

  return (
    <BrowserRouter>
      <div className="page">
        <div className="masthead">
          <Link className="brand-link" to="/"><NamePlate size="small">HouseMate</NamePlate></Link>
          <MotionSelect />
          <span className="whoami memo">
            <span>{currentUsername()}</span>
            <button
              className="quiet"
              onClick={() => {
                clearAuth();
                setLoggedIn(false);
              }}
            >
              <Icon name="logout" size={16} />登出
            </button>
          </span>
        </div>

        <Routes>
          <Route path="/" element={<Groups />} />
          <Route path="/join/:token" element={<Join />} />
          <Route path="/g/:groupId" element={<GroupLayout />}>
            <Route index element={<Ledger />} />
            <Route path="history" element={<History />} />
            <Route path="members" element={<Members />} />
            <Route path="household" element={<Household />} />
            <Route path="notifications" element={<Notifications />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
