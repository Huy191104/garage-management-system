import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import AiChatbot from "../components/AiChatbot";

function UserLayout() {
  return (
    <div className="user-portal-layout">
      <Header />
      <main className="user-portal-main">
        <Outlet />
      </main>
      <Footer />
      <AiChatbot />

      <style>{`
        .user-portal-layout {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background-color: var(--bg-main);
          font-family: 'Inter', sans-serif;
          color: var(--text-main);
        }
        .user-portal-main {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
      `}</style>
    </div>
  );
}

export default UserLayout;
