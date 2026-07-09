import axiosClient from "../api/axiosClient";


const invoiceService={


getAll(params){

return axiosClient.get(
"/invoices",
{ params }
);

},


getById(id){

return axiosClient.get(
`/invoices/${id}`
);

},


create(data){

return axiosClient.post(
"/invoices",
data
);

},


remove(id){

return axiosClient.delete(
`/invoices/${id}`
);

},


update(id, data){

return axiosClient.put(
`/invoices/${id}`,
data
);

}


};


export default invoiceService;