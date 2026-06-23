import axiosClient from "../api/axiosClient";


const authService = {


    login(data){

        return axiosClient.post(
            "/auth/login",
            data
        );

    }


};


export default authService;