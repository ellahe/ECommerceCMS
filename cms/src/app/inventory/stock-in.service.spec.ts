import { TestBed } from '@angular/core/testing';
import { StockInService } from './stock-in.service';
import { ProductsService } from '../products/products.service';
import type { StockInRecordInput, TransactionStatus } from './inventory.models';

const createInput = (overrides: Partial<StockInRecordInput> = {}): StockInRecordInput => ({
	productId: 'product-001',
	quantity: 5,
	unitCost: 1000,
	reference: 'REF-001',
	notes: 'Test notes',
	...overrides
});

describe('StockInService', () => {
	let service: StockInService;
	let productsService: ProductsService;

	beforeEach(() => {
		TestBed.resetTestingModule();
		service = TestBed.inject(StockInService);
		productsService = TestBed.inject(ProductsService);
	});

	it('creates a draft transaction without changing stock', () => {
		const productBefore = productsService.getById('product-001');
		const quantityBefore = productBefore!.inventory!.quantity!;

		const result = service.record(createInput());

		expect(result).toBeDefined();
		expect(result!.status).toBe('draft');
		expect(result!.approvedAt).toBeNull();

		const productAfter = productsService.getById('product-001');
		expect(productAfter!.inventory!.quantity).toBe(quantityBefore);
	});

	it('returns undefined for product without inventory', () => {
		const result = service.record({ ...createInput(), productId: 'product-007' });
		expect(result).toBeUndefined();
	});

	it('edits a draft transaction without changing stock', () => {
		const created = service.record(createInput())!;
		const productBefore = productsService.getById('product-001');
		const quantityBefore = productBefore!.inventory!.quantity!;

		const result = service.edit(created.id, { ...createInput(), quantity: 10 });

		expect(result).toBeDefined();
		expect(result!.quantity).toBe(10);
		expect(result!.status).toBe('draft');

		const productAfter = productsService.getById('product-001');
		expect(productAfter!.inventory!.quantity).toBe(quantityBefore);
	});

	it('edits a pending transaction without changing stock', () => {
		const created = service.record(createInput())!;
		service.submitForApproval(created.id);

		const result = service.edit(created.id, { ...createInput(), quantity: 7 });

		expect(result).toBeDefined();
		expect(result!.quantity).toBe(7);
		expect(result!.status).toBe('pending');
	});

	it('edits a rejected transaction without changing stock', () => {
		const created = service.record(createInput())!;
		service.reject(created.id);

		const result = service.edit(created.id, { ...createInput(), quantity: 3 });

		expect(result).toBeDefined();
		expect(result!.quantity).toBe(3);
		expect(result!.status).toBe('rejected');
	});

	it('cannot edit an approved transaction', () => {
		const created = service.record(createInput())!;
		service.approve(created.id);

		const result = service.edit(created.id, { ...createInput(), quantity: 99 });
		expect(result).toBeUndefined();
	});

	it('approving a draft increases stock', () => {
		const created = service.record(createInput())!;
		const productBefore = productsService.getById('product-001');
		const quantityBefore = productBefore!.inventory!.quantity!;

		const result = service.approve(created.id);

		expect(result).toBeDefined();
		expect(result!.status).toBe('approved');
		expect(result!.approvedAt).not.toBeNull();

		const productAfter = productsService.getById('product-001');
		expect(productAfter!.inventory!.quantity).toBe(quantityBefore + 5);
	});

	it('approving a pending increases stock', () => {
		const created = service.record(createInput())!;
		service.submitForApproval(created.id);
		const productBefore = productsService.getById('product-001');
		const quantityBefore = productBefore!.inventory!.quantity!;

		const result = service.approve(created.id);

		expect(result!.status).toBe('approved');
		const productAfter = productsService.getById('product-001');
		expect(productAfter!.inventory!.quantity).toBe(quantityBefore + 5);
	});

	it('approving a rejected increases stock', () => {
		const created = service.record(createInput())!;
		service.reject(created.id);
		const productBefore = productsService.getById('product-001');
		const quantityBefore = productBefore!.inventory!.quantity!;

		const result = service.approve(created.id);

		expect(result!.status).toBe('approved');
		const productAfter = productsService.getById('product-001');
		expect(productAfter!.inventory!.quantity).toBe(quantityBefore + 5);
	});

	it('cannot approve an already approved transaction (no double stock)', () => {
		const created = service.record(createInput())!;
		service.approve(created.id);
		const productBefore = productsService.getById('product-001');
		const quantityBefore = productBefore!.inventory!.quantity!;

		const result = service.approve(created.id);

		expect(result).toBeUndefined();
		const productAfter = productsService.getById('product-001');
		expect(productAfter!.inventory!.quantity).toBe(quantityBefore);
	});

	it('rejects a draft transaction', () => {
		const created = service.record(createInput())!;
		const result = service.reject(created.id);
		expect(result!.status).toBe('rejected');
	});

	it('rejects a pending transaction', () => {
		const created = service.record(createInput())!;
		service.submitForApproval(created.id);
		const result = service.reject(created.id);
		expect(result!.status).toBe('rejected');
	});

	it('cannot reject an approved transaction', () => {
		const created = service.record(createInput())!;
		service.approve(created.id);
		const result = service.reject(created.id);
		expect(result).toBeUndefined();
	});

	it('submits a draft for approval (draft → pending)', () => {
		const created = service.record(createInput())!;
		expect(created.status).toBe('draft');

		const result = service.submitForApproval(created.id);
		expect(result!.status).toBe('pending');
	});

	it('cannot submit an already pending transaction', () => {
		const created = service.record(createInput())!;
		service.submitForApproval(created.id);
		const result = service.submitForApproval(created.id);
		expect(result).toBeUndefined();
	});

	it('cannot submit an approved transaction', () => {
		const created = service.record(createInput())!;
		service.approve(created.id);
		const result = service.submitForApproval(created.id);
		expect(result).toBeUndefined();
	});

	it('reopens a rejected transaction (rejected → draft)', () => {
		const created = service.record(createInput())!;
		service.reject(created.id);

		const result = service.reopen(created.id);
		expect(result!.status).toBe('draft');
	});

	it('reopens a pending transaction (pending → draft)', () => {
		const created = service.record(createInput())!;
		service.submitForApproval(created.id);

		const result = service.reopen(created.id);
		expect(result!.status).toBe('draft');
	});

	it('cannot reopen a draft transaction', () => {
		const created = service.record(createInput())!;
		const result = service.reopen(created.id);
		expect(result).toBeUndefined();
	});

	it('cannot reopen an approved transaction', () => {
		const created = service.record(createInput())!;
		service.approve(created.id);
		const result = service.reopen(created.id);
		expect(result).toBeUndefined();
	});

	it('canEdit returns false for approved, true for others', () => {
		expect(service.canEdit('draft')).toBe(true);
		expect(service.canEdit('pending')).toBe(true);
		expect(service.canEdit('rejected')).toBe(true);
		expect(service.canEdit('approved')).toBe(false);
	});

	it('exposes transaction count computed', () => {
		expect(service.totalTransactions()).toBe(0);
		service.record(createInput());
		expect(service.totalTransactions()).toBe(1);
	});
});
