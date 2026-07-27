using e_Estoque_API.Application.Sales.Commands;
using e_Estoque_API.Application.Sales.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using e_Estoque_API.Domain.ValueObjects;
using Moq;
using Xunit;

namespace e_Estoque_API.UnitTest.Sales.Commands.Handlers;

public class UpdateSaleCommandHandlerTest : BaseTest
{
    private readonly Mock<ISaleRepository> _saleRepositoryMock;
    private readonly Mock<ICustomerRepository> _customerRepositoryMock;
    private readonly Mock<IProductRepository> _productRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly UpdateSaleCommandHandler _handler;

    public UpdateSaleCommandHandlerTest()
    {
        _saleRepositoryMock = new Mock<ISaleRepository>();
        _customerRepositoryMock = new Mock<ICustomerRepository>();
        _productRepositoryMock = new Mock<IProductRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new UpdateSaleCommandHandler(
            _saleRepositoryMock.Object,
            _customerRepositoryMock.Object,
            _productRepositoryMock.Object,
            _messageBusMock.Object);
    }

    [Fact]
    public async Task UpdateSaleCommandHandlerSuccess()
    {
        // Arrange
        var saleId = Guid.NewGuid();
        var customerId = Guid.NewGuid();
        var productId = Guid.NewGuid();

        var existingSale = Sale.Create(
            1, 100.0m, 5.0m,
            Core.Enums.SaleType.Unitary,
            Core.Enums.PaymentType.CreditCard,
            DateTime.Now.AddDays(7), DateTime.Now, DateTime.Now,
            customerId,
            new List<SaleProduct> { new SaleProduct(1, productId) });

        var customer = Customer.Create(
            "Test Customer",
            "12345678901",
            "test@customer.com",
            "Test Description",
            "123456789");

        var product = Product.Create(
            "Product 1", "Description 1", "Short Desc 1",
            100.50m, 1.0m, 10.0m, 5.0m, "image1.jpg",
            Guid.NewGuid(), Guid.NewGuid());

        var command = new UpdateSaleCommand
        {
            Id = saleId,
            Quantity = 3,
            TotalPrice = 301.50m,
            TotalTax = 15.0m,
            SaleType = Core.Enums.SaleType.Unitary,
            PaymentType = Core.Enums.PaymentType.Pix,
            DeliveryDate = DateTime.Now.AddDays(14),
            SaleDate = DateTime.Now,
            PaymentDate = DateTime.Now,
            IdCustomer = customerId,
            IdsProducts = new List<Guid> { productId }
        };

        _saleRepositoryMock.Setup(x => x.GetByIdAsync(saleId))
            .ReturnsAsync(existingSale);
        _customerRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync(customer);
        _productRepositoryMock.Setup(x => x.GetByIdAsync(productId))
            .ReturnsAsync(product);
        _saleRepositoryMock.Setup(x => x.UpdateAsync(It.IsAny<Sale>()))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.Equal(saleId, result);
        _saleRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Sale>()), Times.Once);
    }

    [Fact]
    public async Task UpdateSaleCommandHandlerSaleNotFound()
    {
        // Arrange
        var command = new UpdateSaleCommand
        {
            Id = Guid.NewGuid(),
            Quantity = 1,
            TotalPrice = 100.0m,
            TotalTax = 5.0m,
            IdCustomer = Guid.NewGuid(),
            IdsProducts = new List<Guid> { Guid.NewGuid() }
        };

        _saleRepositoryMock.Setup(x => x.GetByIdAsync(command.Id))
            .ReturnsAsync((Sale?)null);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _saleRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Sale>()), Times.Never);
    }

    [Fact]
    public async Task UpdateSaleCommandHandlerCustomerNotFound()
    {
        // Arrange
        var saleId = Guid.NewGuid();
        var customerId = Guid.NewGuid();

        var existingSale = Sale.Create(
            1, 100.0m, 5.0m,
            Core.Enums.SaleType.Unitary,
            Core.Enums.PaymentType.CreditCard,
            DateTime.Now.AddDays(7), DateTime.Now, DateTime.Now,
            customerId,
            new List<SaleProduct> { new SaleProduct(1, Guid.NewGuid()) });

        var command = new UpdateSaleCommand
        {
            Id = saleId,
            Quantity = 1,
            TotalPrice = 100.0m,
            TotalTax = 5.0m,
            IdCustomer = customerId,
            IdsProducts = new List<Guid> { Guid.NewGuid() }
        };

        _saleRepositoryMock.Setup(x => x.GetByIdAsync(saleId))
            .ReturnsAsync(existingSale);
        _customerRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync((Customer?)null);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _saleRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Sale>()), Times.Never);
    }
}
