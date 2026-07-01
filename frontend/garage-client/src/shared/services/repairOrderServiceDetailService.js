import axiosClient from "../api/axiosClient";


const repairOrderServiceDetailService={


getAll(){

return axiosClient.get(
"/repair-order-services"
);

},


getById(id){

return axiosClient.get(
`/repair-order-services/${id}`
);

},


create(data){

return axiosClient.post(
"/repair-order-services",
data
);

},


update(id,data){

return axiosClient.put(
`/repair-order-services/${id}`,
data
);

},


remove(id){

return axiosClient.delete(
`/repair-order-services/${id}`
);

}


}


export default repairOrderServiceDetailService;