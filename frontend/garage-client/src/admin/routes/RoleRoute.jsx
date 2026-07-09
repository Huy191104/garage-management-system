import { Navigate } from "react-router-dom";
import Forbidden from "../../shared/components/Forbidden";

function RoleRoute({
    children,
    roles
}){

    const user = JSON.parse(sessionStorage.getItem("user") || "null");

    if(!user){
        return <Navigate to="/admin/login" replace />
    }

    if(!roles.includes(user.role)){
        return <Forbidden />
    }

    return children;
}

export default RoleRoute;