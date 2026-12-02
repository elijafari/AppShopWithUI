using AppShop.Business.Service;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AppShop.Business.DataModel
{
    public class OrderBuyVm
    {
        public Guid Id { get; set; }
        public DateTime DateOrder { get; set; }
        public DateTime DateDelivery { get; set; }
        public ShopStatues Statues { get; set; }
        public int TotalPrice { get; set; }
        public long TrackingCode { get; set; }
        public string FullName { get; set; }
        public string AddressStr { get; set; }
        public int PayType { get; set; }
        public int SendType { get; set; }
        public double GildPrice { get; set; }
        public double FinalPrice { get; set; }
        public int? FactorNumber { get; set; }
        public int? CountSmsWaitingPay { get; set; }
        public string SolorDateOrder => Utility.GetPersion(this.DateOrder);
       // public string SolorDateDelivery => Utility.GetPersion(this.DateDelivery);
        public string StrStatues => this.Statues.GetEnumDescription();
        public string StrSendType => this.SendType==1? "تیباکس":SendType==2?"باربری": SendType == 3?"پیک":SendType==4?"مراجعه حضوری به فروشگاه":"";
        public string StrPayType => this.PayType==1? "حضوری": PayType == 2?"آنلاین": "";
        public List<ItemBuyVM> Items { get; set; } = new List<ItemBuyVM>();
        public string Phone { get;  set; }
        public string? PaymentCode { get; set; }
    }

}
