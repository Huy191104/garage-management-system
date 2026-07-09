import {useNavigate} from "react-router-dom";


function Logout(){


const navigate = useNavigate();



const handleLogout = ()=>{


    sessionStorage.removeItem("user");


    navigate("/login");


}



return (

    <button className="btn" onClick={handleLogout}>

    Logout

    </button>
)

}


export default Logout;
