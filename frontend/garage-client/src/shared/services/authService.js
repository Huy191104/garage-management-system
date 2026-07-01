import axiosClient from "../api/axiosClient";


const authService = {


    login(data){

        return axiosClient.post(
            "/auth/login",
            data
        );

    },

    registerCustomer(data) {
        return axiosClient.post(
            "/auth/register-customer",
            data
        );
    }


};


export default authService;