using AppShop.Business.Entity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace AppShop.Business.Mapping
{

    public class UserVerificationCodeMaping : IEntityTypeConfiguration<UserVerificationCode>
    {
        public void Configure(EntityTypeBuilder<UserVerificationCode> builder)
        {
            builder.ToTable("UserVerificationCodes");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id)
                .HasColumnName("Id")
                .ValueGeneratedOnAdd();

            builder.Property(x => x.UserId)
                .HasColumnName("UserId")
                .IsRequired();

            builder.Property(x => x.CodeHash)
                .HasColumnName("CodeHash")
                .HasMaxLength(128)
                .IsRequired();

            builder.Property(x => x.ExpireDate)
                .HasColumnName("ExpireDate")
                .IsRequired();

            builder.Property(x => x.IsUsed)
                .HasColumnName("IsUsed")
                .HasDefaultValue(false)
                .IsRequired();

            builder.Property(x => x.CreatedDate)
                .HasColumnName("CreatedDate")
                .IsRequired();

            builder.Property(x => x.FailedAttempts)
                .HasColumnName("FailedAttempts")
                .HasDefaultValue(0)
                .IsRequired();

            builder.Property(x => x.CodeVerified)
             .HasColumnName("CodeVerified")
             .HasDefaultValue(0)
             .IsRequired();

            builder.HasOne(x => x.User)
                .WithMany()
                .HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.HasIndex(x => new
            {
                x.UserId,
                x.IsUsed,
                x.ExpireDate
            })
                .HasDatabaseName("IX_UserVerificationCodes_User");
        }
    }

}
