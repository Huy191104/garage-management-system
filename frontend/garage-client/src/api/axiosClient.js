import axios from "axios";


const axiosClient = axios.create({

    baseURL: "http://localhost:8080/api",

    headers:{
        "Content-Type":"application/json"
    }

});

// Add a request interceptor to attach JWT token
axiosClient.interceptors.request.use(
    (config) => {
        const user = JSON.parse(localStorage.getItem("user") || "null");
        if (user && user.token) {
            config.headers["Authorization"] = `Bearer ${user.token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor to handle authentication and authorization errors
axiosClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response) {
            const status = error.response.status;
            if (status === 401) {
                localStorage.removeItem("user");
                window.location.href = "/login";
            } else if (status === 403) {
                alert("Không có quyền truy cập chức năng này!");
            }
        }
        return Promise.reject(error);
    }
);


export default axiosClient;