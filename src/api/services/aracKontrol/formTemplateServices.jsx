import http from "../../http";

// Form şablonları (araç giriş/çıkış kontrol formları). Kayıt sayısı düşük olduğu için sayfalama ve arama yoktur:
// liste doğrudan dizi ([] boşsa), detay doğrudan form nesnesi döner; ikisinde de checkListItems bulunur.
export const GetFormTemplateListService = async () => {
  return await http.get(`/FormTemplate/GetFormTemplateList`);
};

export const GetFormTemplateItemByIdService = async (id) => {
  return await http.get(`/FormTemplate/GetFormTemplateItemById?id=${id}`);
};

export const AddFormTemplateItemService = async (data) => {
  return await http.post(`/FormTemplate/AddFormTemplateItem`, data);
};

// Silinecek kayıtlı maddeler checkListDeletedItemIds ile açıkça gönderilir; listede bulunmamak silme anlamına gelmez
export const UpdateFormTemplateItemService = async (data) => {
  return await http.post(`/FormTemplate/UpdateFormTemplateItem`, data);
};
