import { TestBed } from '@angular/core/testing';
import { StockOutService } from './stock-out.service';
import { ProductsService } from '../products/products.service';
import type { StockOutRecordInput, TransactionStatus } from './inventory.models';

const createInput = (overrides: Partial<StockOutRecordInput> = {}): StockOutRecordInput => ({
	productId: 'product-001',
	quantity: 5,
	reference: 'SHIP-001',
	notes: 'Test notes',
	...overrides
});

describe('StockOutService', () => {
	let service: StockOutService;
	let productsService: ProductsService;

	beforeEach(() => {
		TestBed.resetTestingModule();
		service = TestBed.inject(StockOutService);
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

	it('cannot edit an approved transaction', () => {
		const created = service.record(createInput())!;
		service.approve(created.id);

		const result = service.edit(created.id, { ...createInput(), quantity: 99 });
		expect(result).toBeUndefined();
	});

	it('approving a draft decreases stock', () => {
		const created = service.record(createInput())!;
		const productBefore = productsService.getById('product-001');
		const quantityBefore = productBefore!.inventory!.quantity!;

		const result = service.approve(created.id);

		expect(result).toBeDefined();
		expect(result!.status).toBe('approved');
		expect(result!.approvedAt).not.toBeNull();

		const productAfter = productsService.getById('product-001');
		expect(productAfter!.inventory!.quantity).toBe(quantityBefore - 5);
	});

	it('cannot approve when quantity exceeds available stock', () => {
		// product-001 has 24 units. Try to approve 100.
		const created = service.record({ ...createInput(), quantity: 100 })!;
		const productBefore = productsService.getById('product-001');
		const quantityBefore = productBefore!.inventory!.quantity!;

		const result = service.approve(created.id);

		expect(result).toBeUndefined();
		const productAfter = productsService.getById('product-001');
		expect(productAfter!.inventory!.quantity).toBe(quantityBefore);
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

	it('reopens a rejected transaction (rejected → draft)', () => {
		const created = service.record(createInput())!;
		service.reject(created.id);

		const result = service.reopen(created.id);
		expect(result!.status).toBe('draft');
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
});
