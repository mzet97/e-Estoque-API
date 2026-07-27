using e_Estoque_API.Application.Extensions;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Events;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using MediatR;

namespace e_Estoque_API.Application.Sales.Commands.Handlers;

public class UpdateSaleCommandHandler : IRequestHandler<UpdateSaleCommand, Guid>
{
    private readonly ISaleRepository _saleRepository;
    private readonly ICustomerRepository _customerRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMessageBusClient _messageBus;

    public UpdateSaleCommandHandler(
        ISaleRepository saleRepository,
        ICustomerRepository customerRepository,
        IProductRepository productRepository,
        IMessageBusClient messageBus)
    {
        _saleRepository = saleRepository;
        _customerRepository = customerRepository;
        _productRepository = productRepository;
        _messageBus = messageBus;
    }

    public async Task<Guid> Handle(UpdateSaleCommand request, CancellationToken cancellationToken)
    {
        var sale = await _saleRepository.GetByIdAsync(request.Id);

        if (sale is null)
        {
            var notification = new NotificationError("Sale not found", "Sale not found");
            var routingKey = notification.GetType().Name.ToDashCase();
            _messageBus.Publish(notification, routingKey, "notification-service");
            throw new NotFoundException("Sale not found");
        }

        var customer = await _customerRepository.GetByIdAsync(request.IdCustomer);

        if (customer is null)
        {
            var notification = new NotificationError("Customer not found", "Customer not found");
            var routingKey = notification.GetType().Name.ToDashCase();
            _messageBus.Publish(notification, routingKey, "notification-service");
            throw new NotFoundException("Customer not found");
        }

        var products = new List<Product>();
        foreach (var idProduct in request.IdsProducts)
        {
            var product = await _productRepository.GetByIdAsync(idProduct);
            if (product is null)
            {
                var notification = new NotificationError("Product not found", "Product not found");
                var routingKey = notification.GetType().Name.ToDashCase();
                _messageBus.Publish(notification, routingKey, "notification-service");
                throw new NotFoundException("Product not found");
            }

            products.Add(product);
        }

        sale.Update(
            request.Quantity,
            request.TotalPrice,
            request.TotalTax,
            request.SaleType,
            request.PaymentType,
            request.DeliveryDate,
            request.SaleDate,
            request.PaymentDate,
            request.IdCustomer,
            request.IdsProducts.Select(x => new SaleProduct(request.Quantity, x)).ToList()
        );

        if (!sale.IsValid())
        {
            var errors = String.Join(",", sale.GetErrors());
            var notification = new NotificationError("Validate Sales has error", errors);
            var routingKey = notification.GetType().Name.ToDashCase();

            _messageBus.Publish(notification, routingKey, "notification-service");

            throw new ValidationException(errors);
        }

        await _saleRepository.UpdateAsync(sale);

        foreach (var @event in sale.Events)
        {
            var routingKey = @event.GetType().Name.ToDashCase();
            _messageBus.Publish(@event, routingKey, "sale-service");
        }

        return sale.Id;
    }
}
