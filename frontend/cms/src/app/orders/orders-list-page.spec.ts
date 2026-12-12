import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OrdersListPage } from './orders-list-page';
import { OrdersService } from './orders.service';

describe('OrdersListPage', () => {
  beforeEach(() => TestBed.resetTestingModule());

  it('displays customer name and phone number for each order', async () => {
    await TestBed.configureTestingModule({
      imports: [OrdersListPage],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(OrdersListPage);
    const page = fixture.componentInstance as unknown as {
      orders: () => Array<{ customerName: string; phoneNumber: string; customerId: string }>;
      visibleOrders: () => Array<{ customerName: string; phoneNumber: string }>;
    };
    fixture.detectChanges();

    const allOrders = page.orders();
    expect(allOrders.length).toBeGreaterThan(0);

    allOrders.forEach(order => {
      expect(order.customerName).toBeTruthy();
      expect(order.phoneNumber).toBeTruthy();
      expect(order.customerId).toBeTruthy();
    });

    const visible = page.visibleOrders();
    visible.forEach(order => {
      expect(order.customerName).toBeTruthy();
      expect(order.phoneNumber).toBeTruthy();
    });
  });

  it('orders reference valid customers', async () => {
    await TestBed.configureTestingModule({
      imports: [OrdersListPage],
      providers: [provideRouter([])]
    }).compileComponents();
    const fixture = TestBed.createComponent(OrdersListPage);
    const page = fixture.componentInstance as unknown as {
      orders: () => Array<{ customerId: string }>;
    };
    fixture.detectChanges();

    const ordersService = TestBed.inject(OrdersService);
    page.orders().forEach(order => {
      expect(ordersService.customerExists(order.customerId)).toBe(true);
    });
  });
});
