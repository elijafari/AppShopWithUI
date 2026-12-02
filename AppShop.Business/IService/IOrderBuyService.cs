using AppShop.Business.DataModel;
using AppShop.Business.Entity;

namespace AppShop.Business.IService
{
    public interface IOrderBuyService
    {
       Task<KeyValue> Add(InOrderBuy input, Guid userid);
        bool ChangeShopStatues(Guid id, ShopStatues shopStatues, bool isAdmin = false);
        List<OrderBuyVm> GetAll(Guid userId, bool isAdmin, InStatues inStatues);
        List<KeyValue> GetDays();
        OrderBuyVm GetById(Guid id);
        OrderBuyPaymentVm GetByForPaymentId(Guid id);
        long GetTrackingCode(Guid id);
        long UpdatePaymentCode(Guid id, string paymentCode);
        Task SendEmailToMe(long trackingCode, Guid id);
         List<ReportProductVM> GetReportProduct(DateTime? startDate = null, DateTime? endDate = null);
         List<ReportProvinceVM> GetReportProvince(DateTime? startDate = null, DateTime? endDate = null);
        List<ReportProductVM> GetReportProductProvince(int ProviceId);
        Task<bool> SendSmsWaitingPay(Guid id);


    }
}