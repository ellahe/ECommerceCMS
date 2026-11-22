namespace ECommerce.Infrastructure.Tenancy;

public interface ITenantContext
{
    Guid? TenantId { get; }

    bool HasTenant => TenantId.HasValue;

    void SetTenant(Guid tenantId);

    void ClearTenant();
}
