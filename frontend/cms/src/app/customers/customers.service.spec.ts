import { TestBed } from '@angular/core/testing';
import type { CustomerDraft } from './customer.models';
import { CustomersService } from './customers.service';
import { CustomerGroupsService } from './customer-groups.service';

describe('CustomersService', () => {
  let service: CustomersService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CustomersService);
  });

  it('returns all customers from mock data', () => {
    expect(service.customers().length).toBeGreaterThan(0);
  });

  it('creates a customer with signal reactivity', () => {
    const beforeCount = service.customers().length;
    const draft: CustomerDraft = {
      fullName: 'Test Customer',
      email: 'test.customer@example.com',
      phoneNumber: '+98 912 000 0000',
      groupId: null,
      status: 'active',
      isActive: true
    };
    const created = service.create(draft);
    expect(created.id).toBeDefined();
    expect(created.email).toBe('test.customer@example.com');
    expect(created.isActive).toBe(true);
    expect(service.customers().length).toBe(beforeCount + 1);
    expect(service.getById(created.id)?.fullName).toBe('Test Customer');
  });

  it('detects duplicate emails case-insensitively', () => {
    const existing = service.customers()[0];
    expect(service.emailExists(existing.email)).toBe(true);
    expect(service.emailExists(existing.email, existing.id)).toBe(false);
    expect(service.emailExists(existing.email.toUpperCase())).toBe(true);
    expect(service.emailExists('new.email@example.com')).toBe(false);
  });

  it('updates a customer', () => {
    const customer = service.customers()[0];
    const updated = service.update(customer.id, {
      fullName: 'Updated Name',
      email: customer.email,
      phoneNumber: customer.phoneNumber,
      groupId: customer.groupId ?? null,
      status: customer.status,
      isActive: customer.isActive
    });
    expect(updated?.fullName).toBe('Updated Name');
    expect(service.getById(customer.id)?.fullName).toBe('Updated Name');
  });

  it('activates and deactivates a customer', () => {
    const customer = service.customers().find(c => c.isActive);
    expect(customer).toBeDefined();
    service.setActive(customer!.id, false);
    expect(service.getById(customer!.id)?.isActive).toBe(false);
    expect(service.getById(customer!.id)?.status).toBe('inactive');
    service.setActive(customer!.id, true);
    expect(service.getById(customer!.id)?.isActive).toBe(true);
    expect(service.getById(customer!.id)?.status).toBe('active');
  });

  it('deletes a customer', () => {
    const draft: CustomerDraft = {
      fullName: 'To Delete',
      email: 'delete.me@example.com',
      phoneNumber: '',
      groupId: null,
      status: 'active',
      isActive: true
    };
    const created = service.create(draft);
    service.delete(created.id);
    expect(service.getById(created.id)).toBeUndefined();
  });

  it('returns undefined for unknown customer id', () => {
    expect(service.getById('unknown-id')).toBeUndefined();
  });
});

describe('CustomerGroupsService', () => {
  let service: CustomerGroupsService;
  let customersService: CustomersService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CustomerGroupsService);
    customersService = TestBed.inject(CustomersService);
  });

  it('returns all groups from mock data', () => {
    expect(service.groups().length).toBeGreaterThan(0);
  });

  it('creates a group', () => {
    const beforeCount = service.groups().length;
    const created = service.create({
      name: 'Test Group',
      description: 'A test group',
      discountPercent: 10,
      isActive: true
    });
    expect(created.id).toBeDefined();
    expect(created.name).toBe('Test Group');
    expect(created.discountPercent).toBe(10);
    expect(service.groups().length).toBe(beforeCount + 1);
  });

  it('detects duplicate group names case-insensitively', () => {
    const existing = service.groups()[0];
    expect(service.nameExists(existing.name)).toBe(true);
    expect(service.nameExists(existing.name, existing.id)).toBe(false);
    expect(service.nameExists(existing.name.toUpperCase())).toBe(true);
  });

  it('updates a group', () => {
    const group = service.groups()[0];
    const updated = service.update(group.id, {
      name: 'Updated Group',
      description: 'Updated description',
      discountPercent: 20,
      isActive: true
    });
    expect(updated?.name).toBe('Updated Group');
    expect(service.getById(group.id)?.discountPercent).toBe(20);
  });

  it('prevents deleting a group with assigned customers', () => {
    const groupWithCustomers = service.groups().find(g => customersService.customers().some(c => c.groupId === g.id));
    if (groupWithCustomers) {
      expect(service.delete(groupWithCustomers.id, customersService.customers().filter(c => c.groupId === groupWithCustomers.id).length)).toBe(false);
      expect(service.getById(groupWithCustomers.id)).toBeDefined();
    }
  });

  it('deletes a group with no assigned customers', () => {
    const allGroupIds = service.groups().map(g => g.id);
    const emptyGroupId = allGroupIds.find(id => !customersService.customers().some(c => c.groupId === id));
    if (emptyGroupId) {
      expect(service.delete(emptyGroupId, 0)).toBe(true);
      expect(service.getById(emptyGroupId)).toBeUndefined();
    }
  });

  it('activates and deactivates a group', () => {
    const group = service.groups()[0];
    service.setActive(group.id, false);
    expect(service.getById(group.id)?.isActive).toBe(false);
    service.setActive(group.id, true);
    expect(service.getById(group.id)?.isActive).toBe(true);
  });
});
