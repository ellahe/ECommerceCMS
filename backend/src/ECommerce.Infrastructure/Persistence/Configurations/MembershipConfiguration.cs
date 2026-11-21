using ECommerce.Domain.Memberships;
using ECommerce.Domain.Tenants;
using ECommerce.Domain.Users;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ECommerce.Infrastructure.Persistence.Configurations;

public sealed class MembershipConfiguration : IEntityTypeConfiguration<Membership>
{
    public void Configure(EntityTypeBuilder<Membership> builder)
    {
        builder.ToTable("Memberships");

        builder.HasKey(m => m.Id);

        builder.Property(m => m.UserId)
            .IsRequired();

        builder.Property(m => m.TenantId)
            .IsRequired();

        builder.Property(m => m.Status)
            .IsRequired()
            .HasConversion<string>();

        builder.Property(m => m.CreatedAt)
            .IsRequired();

        builder.Property(m => m.UpdatedAt);

        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(m => m.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne<Tenant>()
            .WithMany()
            .HasForeignKey(m => m.TenantId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(m => m.TenantId)
            .HasDatabaseName("IX_Memberships_TenantId");

        builder.HasIndex(m => new { m.UserId, m.TenantId })
            .IsUnique()
            .HasDatabaseName("IX_Memberships_UserId_TenantId");

        // Roles assigned to a membership are tracked through a many-to-many join table,
        // not through a direct foreign key on Role. Ignore the in-memory collection navigation.
        builder.Ignore(m => m.Roles);
    }
}
