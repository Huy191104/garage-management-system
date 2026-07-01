import axiosClient from "../api/axiosClient";


const dashboardService = {


    getDashboard(){

        return axiosClient.get("/dashboard");

    }


};


export default dashboardService;