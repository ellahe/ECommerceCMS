using ECommerce.Domain.Memberships;
using ECommerce.Domain.Permissions;
using ECommerce.Domain.Roles;
using ECommerce.Domain.Tenants;
using ECommerce.Domain.Users;
using Microsoft.EntityFrameworkCore;
using ECommerce.Infrastructure.Tenancy;

namespace ECommerce.Infrastructure.Persistence;

public sealed class ECommerceDbContext : DbContext
{
    private readonly ITenantContext _tenantContext;

    public DbSet<Tenant> Tenants => Set<Tenant>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Membership> Memberships => Set<Membership>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();
    public DbSet<MembershipRole> MembershipRoles => Set<MembershipRole>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();

    public ECommerceDbContext(
        DbContextOptions<ECommerceDbContext> options,
        ITenantContext tenantContext)
        : base(options)
    {
        _tenantContext = tenantContext;
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ECommerceDbContext).Assembly);

        ConfigureJoinTables(modelBuilder);
        ApplyGlobalQueryFilters(modelBuilder);
    }

    private static void ConfigureJoinTables(ModelBuilder modelBuilder)
    {
        // Membership <-> Role many-to-many join table.
        modelBuilder.Entity<MembershipRole>(j =>
        {
            j.ToTable("MembershipRole");
            j.HasKey(mr => new { mr.MembershipId, mr.RoleId });
            j.Property(mr => mr.TenantId).IsRequired();
            j.HasOne<Membership>().WithMany().HasForeignKey(mr => mr.MembershipId);
            j.HasOne<Role>().WithMany().HasForeignKey(mr => mr.RoleId);
            j.HasIndex(mr => mr.TenantId).HasDatabaseName("IX_MembershipRole_TenantId");
        });

        // Role <-> Permission many-to-many join table.
        modelBuilder.Entity<RolePermission>(j =>
        {
            j.ToTable("RolePermission");
            j.HasKey(rp => new { rp.RoleId, rp.PermissionCode });
            j.Property(rp => rp.PermissionCode).HasMaxLength(100);
            j.HasOne<Role>().WithMany().HasForeignKey(rp => rp.RoleId);
            j.HasOne<Permission>().WithMany().HasForeignKey(rp => rp.PermissionCode);
        });
    }

    private void ApplyGlobalQueryFilters(ModelBuilder modelBuilder)
    {
        // Tenant-specific entities filtered by TenantId.
        // Permission is platform-level (shared, not tenant-owned) and intentionally excluded.
        // User is shared across tenants via Membership and has no direct TenantId, so it is not filtered here.

        modelBuilder.Entity<Tenant>(entity =>
        {
            entity.HasQueryFilter(t => _tenantContext.TenantId != null && t.Id == _tenantContext.TenantId);
        });

        modelBuilder.Entity<Membership>(entity =>
        {
            entity.HasQueryFilter(m => _tenantContext.TenantId != null && m.TenantId == _tenantContext.TenantId);
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.HasQueryFilter(r => _tenantContext.TenantId != null && r.TenantId == _tenantContext.TenantId);
        });

        modelBuilder.Entity<MembershipRole>(entity =>
        {
            entity.HasQueryFilter(mr => _tenantContext.TenantId != null && mr.TenantId == _tenantContext.TenantId);
        });
    }

    public override int SaveChanges()
    {
        ValidateTenantWrites();
        return base.SaveChanges();
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        ValidateTenantWrites();
        return base.SaveChangesAsync(cancellationToken);
    }

    private void ValidateTenantWrites()
    {
        var hasTenant = _tenantContext.HasTenant;
        var tenantId = _tenantContext.TenantId;

        foreach (var entry in ChangeTracker.Entries())
        {
            if (entry.State == EntityState.Added || entry.State == EntityState.Modified)
            {
                switch (entry.Entity)
                {
                    case Membership membership:
                        if (!hasTenant)
                        {
                            throw new InvalidOperationException(
                                "Tenant context is required to create or modify a membership.");
                        }
                        if (membership.TenantId != tenantId!.Value)
                        {
                            throw new InvalidOperationException(
                                $"Membership tenant ID '{membership.TenantId}' does not match the current tenant context '{tenantId!.Value}'.");
                        }
                        if (entry.State == EntityState.Modified)
                        {
                            var originalTenantId = entry.Property(nameof(Membership.TenantId)).OriginalValue;
                            if (originalTenantId is Guid originalGuid && originalGuid != membership.TenantId)
                            {
                                throw new InvalidOperationException(
                                    "Membership tenant ID cannot be changed after creation.");
                            }
                        }
                        break;

                    case Role role:
                        if (!hasTenant)
                        {
                            throw new InvalidOperationException(
                                "Tenant context is required to create or modify a role.");
                        }
                        if (role.TenantId != tenantId!.Value)
                        {
                            throw new InvalidOperationException(
                                $"Role tenant ID '{role.TenantId}' does not match the current tenant context '{tenantId!.Value}'.");
                        }
                        break;

                    case MembershipRole membershipRole:
                        if (!hasTenant)
                        {
                            throw new InvalidOperationException(
                                "Tenant context is required to create or modify a membership role.");
                        }
                        if (membershipRole.TenantId != tenantId!.Value)
                        {
                            throw new InvalidOperationException(
                                $"MembershipRole tenant ID '{membershipRole.TenantId}' does not match the current tenant context '{tenantId!.Value}'.");
                        }
                        break;

                    case Tenant tenant:
                        if (hasTenant && tenant.Id != tenantId!.Value)
                        {
                            throw new InvalidOperationException(
                                $"Tenant ID '{tenant.Id}' does not match the current tenant context '{tenantId!.Value}'.");
                        }
                        break;

                    case User:
                    case Permission:
                        // Users are shared across tenants; permissions are platform-level.
                        // No tenant validation required.
                        break;
                }
            }
        }
    }
}
