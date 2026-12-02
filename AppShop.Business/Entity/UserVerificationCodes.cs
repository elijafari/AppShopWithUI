using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AppShop.Business.Entity
{

    public class UserVerificationCode
    {
        public long Id { get; set; }

        public int UserId { get; set; }

        public string CodeHash { get; set; }

        public DateTime ExpireDate { get; set; }

        public bool IsUsed { get; set; }

        public DateTime CreatedDate { get; set; }

        public int FailedAttempts { get; set; }

        // Navigation Property
        public virtual User User { get; set; }
        public bool CodeVerified { get;  set; }
    }

}
