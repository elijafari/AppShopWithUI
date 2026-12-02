using AppShop.Business.Entity;
using AppShop.Business.IService;
using AppShop.Business.Mapping;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System.Security.Cryptography;
using System.Text;


namespace AppShop.Business.Service
{

    public class UserVerificationCodeService : IUserVerificationCodeService
    {
        private readonly AppShopDBContext _db;
        private readonly ISmsService _smsService;

        private const int CodeExpireMinutes = 2;
        private const int ResetTokenExpireMinutes = 10;
        private const int MaxFailedAttempts = 5;
        private const int ResendIntervalSeconds = 60;

        public UserVerificationCodeService(AppShopDBContext context, ISmsService smsService)
        {
            _db = context;
            _smsService = smsService;
        }

        // ارسال کد تأیید
        public async Task<bool> SendCodeAsync(int userId, string mobile)
        {
            var now = DateTime.UtcNow;

            var lastCode = await _db.Set<UserVerificationCode>()
                .Where(x => x.UserId == userId)
                .OrderByDescending(x => x.CreatedDate)
                .FirstOrDefaultAsync();

            // محدودیت ارسال مجدد
            if (lastCode != null &&
                lastCode.CreatedDate.AddSeconds(ResendIntervalSeconds) > now)
            {
                return false;
            }

            // باطل کردن کدهای قبلی
            var activeCodes = await _db.Set<UserVerificationCode>()
                .Where(x => x.UserId == userId && !x.IsUsed)
                .ToListAsync();

            foreach (var item in activeCodes)
            {
                item.IsUsed = true;
            }

            // تولید کد 6 رقمی
            var code = RandomNumberGenerator
                .GetInt32(10000, 100000)
                .ToString();

            var verificationCode = new UserVerificationCode
            {
                UserId = userId,
                CodeHash = HashValue("CODE:" + code),
                ExpireDate = now.AddMinutes(CodeExpireMinutes),
                CreatedDate = now,
                IsUsed = false,
                FailedAttempts = 0,
                CodeVerified = false
            };

            _db.Set<UserVerificationCode>()
                .Add(verificationCode);

            await _db.SaveChangesAsync();

            // ارسال پیامک
            var message = $"کد تأیید تغییر رمز عبور شما: {code}";

            //var sent = await _smsService.SendAsync(mobile, message);

            //if (!sent)
            //{
            //    verificationCode.IsUsed = true;
            //    await _db.SaveChangesAsync();
            //    return false;
            //}

            return true;
        }

        //// بررسی کد و صدور توکن تغییر رمز
        //public async Task<string> VerifyCodeAsync(int userId, string code)
        //{
        //    var now = DateTime.UtcNow;

        //    var verification = await _db.Set<UserVerificationCode>()
        //        .Where(x =>
        //            x.UserId == userId &&
        //            !x.IsUsed &&
        //            !x.CodeVerified &&
        //            x.ExpireDate > now)
        //        .OrderByDescending(x => x.CreatedDate)
        //        .FirstOrDefaultAsync();

        //    if (verification == null)
        //        return null;

        //    // بررسی تعداد تلاش ناموفق
        //    if (verification.FailedAttempts >= MaxFailedAttempts)
        //    {
        //        verification.IsUsed = true;
        //        await _db.SaveChangesAsync();
        //        return null;
        //    }

        //    var inputHash = HashValue("CODE:" + code);

        //    if (!FixedTimeEquals(inputHash, verification.CodeHash))
        //    {
        //        verification.FailedAttempts++;

        //        if (verification.FailedAttempts >= MaxFailedAttempts)
        //            verification.IsUsed = true;

        //        await _db.SaveChangesAsync();

        //        return null;
        //    }

        //    await _db.SaveChangesAsync();
        //}

        // مصرف توکن بعد از تأیید و تغییر رمز
        public async Task<bool> ConsumeResetTokenAsync(
            int userId,
            string resetToken)
        {
            var now = DateTime.UtcNow;

            var verification = await _db.Set<UserVerificationCode>()
                .Where(x =>
                    x.UserId == userId &&
                    !x.IsUsed &&
                    x.CodeVerified )
                .OrderByDescending(x => x.CreatedDate)
                .FirstOrDefaultAsync();

            if (verification == null)
                return false;

            var tokenHash = HashValue("RESET:" + resetToken);

            if (!FixedTimeEquals(tokenHash, verification.ResetTokenHash))
                return false;

            verification.IsUsed = true;

            await _db.SaveChangesAsync();

            return true;
        }

        // هش کردن اطلاعات با HMAC-SHA256
        private string HashValue(string value)
        {
            using var hmac = new HMACSHA256(
                Encoding.UTF8.GetBytes(_secretKey));

            var hash = hmac.ComputeHash(
                Encoding.UTF8.GetBytes(value));

            return Convert.ToHexString(hash);
        }

        // مقایسه امن هش‌ها
        private bool FixedTimeEquals(string hash1, string hash2)
        {
            if (string.IsNullOrWhiteSpace(hash1) ||
                string.IsNullOrWhiteSpace(hash2))
                return false;

            var bytes1 = Convert.FromHexString(hash1);
            var bytes2 = Convert.FromHexString(hash2);

            return CryptographicOperations.FixedTimeEquals(
                bytes1, bytes2);
        }
    }

}
