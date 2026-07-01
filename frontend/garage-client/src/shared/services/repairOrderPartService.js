import axiosClient from "../api/axiosClient";


const repairOrderPartService={


getAll(){

return axiosClient.get(
"/repair-order-parts"
);

},


getById(id){

return axiosClient.get(
`/repair-order-parts/${id}`
);

},


create(data){

return axiosClient.post(
"/repair-order-parts",
data
);

},


update(id,data){

return axiosClient.put(
`/repair-order-parts/${id}`,
data
);

},


remove(id){

return axiosClient.delete(
`/repair-order-parts/${id}`
);

}


}


export default repairOrderPartService;