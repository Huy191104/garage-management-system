import axios from "axios";


const axiosClient = axios.create({

    baseURL: "https://garage-management-system-production-1ca8.up.railway.app/api",

    headers:{
        "Content-Type":"application/json",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Expires": "0"
    }

});

// Add a request interceptor to attach JWT token and prevent GET caching
axiosClient.interceptors.request.use(
    (config) => {
        const user = JSON.parse(sessionStorage.getItem("user") || "null");
        if (user && user.token) {
            config.headers["Authorization"] = `Bearer ${user.token}`;
        }
        
        // Ngăn chặn trình duyệt lưu cache cho các yêu cầu GET
        if (config.method === "get") {
            config.params = {
                ...config.params,
                _t: Date.now()
            };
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
                sessionStorage.removeItem("user");
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);


export default axiosClient;