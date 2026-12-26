import http from "../../http";

// Arıza/talep kayıtlarını servise ya da (isIsEmri: true ve kademeId ile) kademe iş emrine aktarır. Gövde kayıt dizisidir.
export const ToServiceItemService = async (data) => {
  return await http.post(`/RequestNotifHandler/ToServiceItem`, data);
};
