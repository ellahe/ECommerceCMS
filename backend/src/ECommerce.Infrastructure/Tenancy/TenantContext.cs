namespace ECommerce.Infrastructure.Tenancy;

public sealed class TenantContext : ITenantContext
{
    private Guid? _tenantId;

    public Guid? TenantId
    {
        get => _tenantId;
        private set => _tenantId = value;
    }

    public void SetTenant(Guid tenantId)
    {
        if (tenantId == Guid.Empty)
        {
            throw new ArgumentException("Tenant ID cannot be empty.", nameof(tenantId));
        }

        _tenantId = tenantId;
    }

    public void ClearTenant()
    {
        _tenantId = null;
    }
}
