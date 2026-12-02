using AppShop.Business.DataModel;
using AppShop.Business.Email;
using AppShop.Business.Entity;
using AppShop.Business.IService;
using AppShop.Business.Mapping;
using AutoMapper;
using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Hosting;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace AppShop.Business.Service
{
    public class OrderBuyService : IOrderBuyService
    {
        AppShopDBContext db;
        private readonly IMapper mapper;
        private readonly IEmailService emailService;
        private readonly IHostEnvironment environment;
        private readonly ISmsService smsService;
        public OrderBuyService(AppShopDBContext _db, IMapper _mapper, IEmailService _emailService, IHostEnvironment _environment, ISmsService _smsService)
        {
            db = _db;
            mapper = _mapper;
            emailService = _emailService;
            environment = _environment;
            smsService = _smsService;
        }
        public async Task<KeyValue> Add(InOrderBuy input, Guid userId)
        {

            Validtion(input);
            var entity = new OrderBuy();
            entity.Id = Guid.NewGuid();
            entity.PayType = 2;
            entity.SendType = input.SendType;
            entity.DateDelivery = new DateTime();// DateTime.Now.AddDays(input.DateDelivery);
            entity.UserId = userId;
            entity.DateOrder = DateTime.Now;
            entity.Statues = ShopStatues.WaitPay;

            if (input.Address != null)
            {
                var addressEntity = mapper.Map<InAddress, Address>(input.Address);
                addressEntity.UserId = entity.UserId;

                var ex_address = db.Addresss.FirstOrDefault(x => x.UserId == addressEntity.UserId
                     && x.CityId == addressEntity.CityId
                     && x.PostalCode == addressEntity.PostalCode
                     && x.AddressStr == addressEntity.AddressStr);

                if (ex_address == null)
                    entity.AddressEntity = addressEntity;
                else
                    entity.AddressId = ex_address.Id;
            }
            entity.ItemBuys = new List<ItemBuy>();
            entity.ItemBuys.AddRange(mapper.Map<List<ItemBuy>>(input.Items));

            foreach (var item in entity.ItemBuys)
            {
                item.Price = db.Products.First(x => x.Id == item.ProductId).Price;
            }

            var price = entity.ItemBuys.Sum(x => x.Price * x.Count);
            // entity.GildPrice = price * 0.10;
            //entity.FinalPrice = price + entity.GildPrice;
            entity.FinalPrice = price;

            var statues = new OrderBuyStatues();
            statues.Statues = entity.Statues;
            statues.DateStatues = DateTime.Now;
            entity.OrderBuyStatues.Add(statues);

            db.OrderBuys.Add(entity);
            await db.SaveChangesAsync();

            if (environment.IsProduction())
            {
                _ = smsService.SendPatternAsync(entity, SmsType.Order);
                _ = smsService.SendPatternMeAsync(entity.TrackingCode);
                _ = SendEmailToUser(entity);
            }
            return new KeyValue(entity.Id, entity.TrackingCode.ToString());
        }

        private async Task SendEmailToUser(OrderBuy entity)
        {
            var user = db.Users.FirstOrDefault(x => x.Id == entity.UserId);
            if (user != null)

                if (!string.IsNullOrEmpty(user.Email))
                {
                    var products = db.Products.Where(y => entity.ItemBuys.Select(x => x.ProductId).Contains(y.Id)).ToList();
                    _ = emailService.SendEmailAsync(user.Email, "تاییدیه سفارش", EmailMessege.OrderMessage(entity, user, products));

                }
        }

        public async Task SendEmailToMe(long trackingCode, Guid id)
        {
            var listTo = new List<string>
            {
               // "ehsanjaafari12@gmail.com",
                "e.jafari64@gmail.com",
          };
            _ = emailService.SendEmailAsync(listTo, "ثبت سفارش", EmailMessege.OrderMessage(trackingCode, id));
        }

        private void Validtion(InOrderBuy input)
        {
            input.Items = input.Items.Where(x => x.Count > 0).ToList();
            if (input.Items == null)
            {
                throw new PersianException("ایتمی برای ثبت سفارش وجود ندارد");

            }
            if (!input.Items.Any())
            {
                throw new PersianException("ایتمی برای ثبت سفارش وجود ندارد");
            }

            foreach (var item in input.Items)
            {
                if (item.Price != db.Products.First(x => x.Id == item.ProductId).Price)
                    throw new PersianException("تغییر قیمت کالا وجود دارد لطفا مجدد سفارش خود رو بررسی و صفحه را بارگذاری کنید");
            }
            if (input.SendType == null)
            {
                throw new PersianException("نوع ارسال انتخاب نشده است");
            }
            else if (input.SendType != 4)
            {

                if (input.Address.CityId == 0)
                {
                    throw new PersianException("شهر انتخاب نشده است");
                }

                //if (input.Address.PostalCode.Length == 0)
                //{
                //    throw new PersianException("کدپستی وارد نشده است");
                //}

                if (input.Address.AddressStr.Length == 0)
                {
                    throw new PersianException("آدرس وارد نشده است");
                }
                if (input.SendType == 3 && input.Address.CityId != 334)
                {
                    throw new PersianException("برای شهر انتخابی نوع ارسال پیک وجود ندارد لطفا گزینه دیگری برای ارسال انتخاب کنید");

                }
            }
        }
        public bool ChangeShopStatues(Guid id, ShopStatues shopStatues, bool isAdmin = false)
        {
            if (ChangeShopStatuesAndGet(id, shopStatues, "", isAdmin) != 0)
                return true;
            return false;
        }
        public long UpdatePaymentCode(Guid id, string paymentCode)
        {
            return ChangeShopStatuesAndGet(id, ShopStatues.Paid, paymentCode);
        }
        public async Task<bool> SendSmsWaitingPay(Guid id)
        {
            var entity = db.OrderBuys.AsNoTracking().First(x => x.Id == id);

            entity.CountSmsWaitingPay = (entity.CountSmsWaitingPay ?? 0) + 1;


            var tag = true;// await smsService.SendPatternAsync(entity, SmsType.WaitingPay);
            if (tag)
            {
                db.OrderBuys.Update(entity);
                db.SaveChanges();
            }
            else
                throw new PersianException("پیامک ارسال نشد");

            return tag;
        }

        private long ChangeShopStatuesAndGet(Guid id, ShopStatues shopStatues, string paymentCode = "", bool isAdmin = false)
        {
            var entity = db.OrderBuys.AsNoTracking().FirstOrDefault(x => x.Id == id);
            if (entity.Statues == ShopStatues.Cancel)
                throw new PersianException("این سفارش لغو شده است امکان تغییر وضعیت وجود ندارد");

            if (shopStatues == ShopStatues.Cancel && entity.Statues == ShopStatues.Paid && !isAdmin)
                throw new PersianException("با نوجه به وضعیت جاری سفارش امکان لغو سفارش وجود ندارد");

            if (shopStatues == ShopStatues.Cancel && entity.Statues != ShopStatues.Register && entity.Statues != ShopStatues.WaitPay && !isAdmin)
                throw new PersianException("با نوجه به وضعیت جاری سفارش امکان لغو سفارش وجود ندارد");

            if (shopStatues == ShopStatues.Confirm && entity.Statues != ShopStatues.Register && entity.Statues != ShopStatues.Paid && entity.Statues != ShopStatues.WaitPay)
                throw new PersianException("با نوجه به وضعیت جاری سفارش امکان تایید سفارش وجود ندارد");

            if (shopStatues == ShopStatues.Send && entity.Statues != ShopStatues.Confirm)
                throw new PersianException("با نوجه به وضعیت جاری سفارش امکان ارسال سفارش وجود ندارد");

            if (shopStatues == ShopStatues.Delivery && entity.Statues != ShopStatues.Send)
                throw new PersianException("با توجه به وضعیت جاری سفارش امکان تحویل سفارش وجود ندارد");

            if (shopStatues == ShopStatues.Reject && entity.Statues != ShopStatues.Delivery)
                throw new PersianException("با توجه به وضعیت جاری سفارش امکان مرجوع سفارش وجود ندارد");

            var statues = new OrderBuyStatues();
            statues.Statues = shopStatues;
            statues.DateStatues = DateTime.Now;
            entity.OrderBuyStatues.Add(statues);

            entity.Statues = shopStatues;
            if (shopStatues == ShopStatues.Paid)
                entity.PaymentCode = paymentCode;


            if (shopStatues == ShopStatues.Confirm)
            {
                var factorNumber = db.OrderBuys.Max(x => x.FactorNumber);
                entity.FactorNumber = factorNumber == null ? 40501 : factorNumber + 1;
            }
            db.OrderBuys.Update(entity);
            db.SaveChanges();
            if (shopStatues == ShopStatues.Paid)
                if (environment.IsProduction())
                {
                    _ = smsService.SendPatternAsync(entity, SmsType.Pay);
                    _ = SendEmailToMe(entity.TrackingCode, entity.Id);
                }


            return entity.TrackingCode;
        }
        public List<OrderBuyVm> GetAll(Guid userId, bool isAdmin, InStatues inStatues)
        {
            var query = db.OrderBuys.Select(x => x);
            if (isAdmin)
            {
                //if (inStatues.StatuesId == 101)
                //    query = query.Where(x => x.Statues == ShopStatues.Register || x.Statues == ShopStatues.Paid || x.Statues == ShopStatues.WaitPay);
                //else if (inStatues.StatuesId == 102)
                //    query = query.Where(x => x.Statues == ShopStatues.Confirm || x.Statues == ShopStatues.Send || x.Statues == ShopStatues.Delivery);
                //else if (inStatues.StatuesId == 103)
                //    query = query.Where(x => x.Statues == ShopStatues.Cancel || x.Statues == ShopStatues.Reject);
                if (inStatues.IsDaily)
                    query = query.Where(x => x.DateOrder >= DateTime.Now.Date && x.DateOrder < DateTime.Now.Date.AddDays(1));
                else
                    query = query.Where(x => x.Statues == inStatues.StatuesId);
            }
            else
                query = query.Where(x => x.UserId == userId);

            query = query.OrderByDescending(x => x.DateOrder);

            return query.ProjectTo<OrderBuyVm>(mapper.ConfigurationProvider).ToList();
        }
        public OrderBuyVm GetById(Guid id)
        {
            var query = db.OrderBuys.Where(x => x.Id == id);
            return query.ProjectTo<OrderBuyVm>(mapper.ConfigurationProvider).SingleOrDefault();

        }
        public long GetTrackingCode(Guid id)
        {
            return db.OrderBuys.Where(x => x.Id == id).SingleOrDefault().TrackingCode;
        }
        public OrderBuyPaymentVm GetByForPaymentId(Guid id)
        {
            var query = db.OrderBuys.Where(x => x.Id == id);
            return query.ProjectTo<OrderBuyPaymentVm>(mapper.ConfigurationProvider).SingleOrDefault();
        }
        public List<KeyValue> GetDays()
        {
            var result = new List<KeyValue>();
            for (int i = 1; i < 8; ++i)
            {
                var date = DateTime.Now.AddDays(i);
                result.Add(new KeyValue(i, Utility.GetPersion(date) + " " + Utility.GetDay(date)));
            }
            return result;
        }
        public List<ReportProductVM> GetReportProduct(DateTime? startDate = null, DateTime? endDate = null)
        {
            var query = db.ItemBuies
                .Include(x => x.ProductEntity)
                .Include(x => x.OrderBuyEntity)
                .Where(x => x.OrderBuyEntity.Statues == ShopStatues.Delivery)
                .AsQueryable();

            if (startDate != null)
            {
                query = query.Where(x => x.OrderBuyEntity.DateOrder >= startDate);
            }

            if (endDate != null)
            {
                query = query.Where(x => x.OrderBuyEntity.DateOrder <= endDate);
            }

            var result = query
                .GroupBy(x => new
                {
                    x.ProductId,
                    ProductName = x.ProductEntity.Name
                })
                .Select(g => new ReportProductVM
                {
                    ProductName = g.Key.ProductName,
                    Count = g.Sum(x => x.Count)
                })
                .OrderByDescending(x => x.Count).ToList();

            return result;
        }

        public List<ReportProvinceVM> GetReportProvince(DateTime? startDate = null, DateTime? endDate = null)
        {
            var query = db.ItemBuies
                .Include(x => x.ProductEntity)
                .Include(x => x.OrderBuyEntity).
                ThenInclude(c => c.AddressEntity).ThenInclude(x => x.CitiEntity).ThenInclude(x => x.Parent)
                .Where(x => x.OrderBuyEntity.Statues == ShopStatues.Delivery && x.OrderBuyEntity.AddressEntity != null)
                .AsQueryable();

            if (startDate != null)
            {
                query = query.Where(x => x.OrderBuyEntity.DateOrder >= startDate);
            }

            if (endDate != null)
            {
                query = query.Where(x => x.OrderBuyEntity.DateOrder <= endDate);
            }

            var result = query
                .GroupBy(x => new
                {
                    ProvinceId = x.OrderBuyEntity.AddressEntity.CitiEntity.Parent.Id,
                    ProvinceName = x.OrderBuyEntity.AddressEntity.CitiEntity.Parent.Name
                })
                .Select(g => new ReportProvinceVM
                {
                    ProvinceId = g.Key.ProvinceId,
                    ProvinceName = g.Key.ProvinceName,
                    CountFactor = g.Count(),
                    CountProduct = g.Sum(x => x.Count)
                })
                .OrderBy(x => x.ProvinceName).ToList();

            return result;
        }

        public List<ReportProductVM> GetReportProductProvince(int ProviceId)
        {
            var query = db.ItemBuies
                .Include(x => x.ProductEntity)
                .Include(x => x.OrderBuyEntity)
                .ThenInclude(c => c.AddressEntity).ThenInclude(x => x.CitiEntity)
                .Where(x => x.OrderBuyEntity.Statues == ShopStatues.Delivery && x.OrderBuyEntity.AddressEntity.CitiEntity.ParentId == ProviceId)
                .AsQueryable();

            var result = query
                .GroupBy(x => new
                {
                    x.ProductId,
                    ProductName = x.ProductEntity.Name
                })
                .Select(g => new ReportProductVM
                {
                    ProductName = g.Key.ProductName,
                    Count = g.Sum(x => x.Count)
                })
                .OrderBy(x => x.ProductName).ToList();

            return result;
        }

    }
}
