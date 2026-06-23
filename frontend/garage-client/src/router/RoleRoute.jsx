import { Navigate } from "react-router-dom";
import Forbidden from "./Forbidden";


function RoleRoute({
    children,
    roles
}){


    const user =
    JSON.parse(localStorage.getItem("user") || "null");



    if(!user){

        return <Navigate to="/login"/>

    }



    if(!roles.includes(user.role)){

        return <Forbidden/>

    }



    return children;


}


export default RoleRoute;