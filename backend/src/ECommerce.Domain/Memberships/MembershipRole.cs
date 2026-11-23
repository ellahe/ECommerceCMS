namespace ECommerce.Domain.Memberships;

public sealed class MembershipRole
{
    public Guid MembershipId { get; set; }
    public Guid RoleId { get; set; }
    public Guid TenantId { get; set; }
}