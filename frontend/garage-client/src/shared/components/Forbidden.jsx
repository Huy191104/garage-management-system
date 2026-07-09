import { useNavigate } from "react-router-dom";

function Forbidden() {
  const navigate = useNavigate();

  const handleBack = () => {
    const user = JSON.parse(sessionStorage.getItem("user") || "null");
    if (user) {
      const adminRoles = ["ADMIN", "MANAGER", "STAFF", "TECHNICIAN"];
      if (adminRoles.includes(user.role)) {
        if (user.role === "ADMIN" || user.role === "MANAGER") {
          navigate("/admin/dashboard");
        } else {
          navigate("/admin/repair-orders");
        }
        return;
      }
    }
    navigate("/home");
  };

  return (
    <div className="page-card" style={{ maxWidth: "500px", margin: "50px auto", textAlign: "center", padding: "40px" }}>
      <div style={{ fontSize: "72px", fontWeight: "bold", color: "#ef4444", marginBottom: "20px" }}>403</div>
      <h2 style={{ fontSize: "24px", fontWeight: "600", marginBottom: "16px", color: "#1f2937" }}>
        Truy cập bị từ chối
      </h2>
      <p style={{ color: "#4b5563", marginBottom: "24px", lineHeight: "1.6" }}>
        Bạn không có quyền truy cập trang này. Vui lòng sử dụng tài khoản có quyền phù hợp hoặc quay lại trang chủ.
      </p>
      <button
        onClick={handleBack}
        style={{
          backgroundColor: "#3b82f6",
          color: "white",
          padding: "10px 20px",
          borderRadius: "6px",
          border: "none",
          fontWeight: "500",
          cursor: "pointer",
          transition: "background-color 0.2s",
        }}
        onMouseOver={(e) => (e.target.style.backgroundColor = "#2563eb")}
        onMouseOut={(e) => (e.target.style.backgroundColor = "#3b82f6")}
      >
        Quay lại trang chủ
      </button>
    </div>
  );
}

export default Forbidden;
