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

public class CreateSaleCommandHandlerTest : BaseTest
{
    private readonly Mock<ISaleRepository> _saleRepositoryMock;
    private readonly Mock<ICompanyRepository> _companyRepositoryMock;
    private readonly Mock<IProductRepository> _productRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly CreateSaleCommandHandler _handler;

    public CreateSaleCommandHandlerTest()
    {
        _saleRepositoryMock = new Mock<ISaleRepository>();
        _companyRepositoryMock = new Mock<ICompanyRepository>();
        _productRepositoryMock = new Mock<IProductRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new CreateSaleCommandHandler(
            _saleRepositoryMock.Object,
            _companyRepositoryMock.Object,
            _messageBusMock.Object,
            _productRepositoryMock.Object);
    }

    [Fact]
    public async Task CreateSaleCommandHandlerSuccess()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var customerId = Guid.NewGuid();
        var productId1 = Guid.NewGuid();
        var productId2 = Guid.NewGuid();

        var companyAddress = new CompanyAddress(
            "Test Street",
            "123",
            "Apt 1",
            "Test Neighborhood",
            "Test District",
            "Test City",
            "Test Country",
            "12345-678",
            "-23.5505",
            "-46.6333"
        );
        var company = Company.Create(
            "Test Company",
            "12345678901234",
            "test@company.com",
            "Test Description",
            "123456789",
            companyAddress);

        var product1 = Product.Create(
            "Product 1",
            "Description 1",
            "Short Desc 1",
            100.50m,
            1.0m,
            10.0m,
            5.0m,
            "image1.jpg",
            Guid.NewGuid(),
            companyId);

        var product2 = Product.Create(
            "Product 2",
            "Description 2",
            "Short Desc 2",
            200.75m,
            2.0m,
            15.0m,
            8.0m,
            "image2.jpg",
            Guid.NewGuid(),
            companyId);

        var command = new CreateSaleCommand
        {
            Quantity = 2,
            TotalPrice = 301.25m,
            TotalTax = 13.0m,
            SaleType = Core.Enums.SaleType.Unitary,
            PaymentType = Core.Enums.PaymentType.CreditCard,
            DeliveryDate = DateTime.Now.AddDays(7),
            SaleDate = DateTime.Now,
            PaymentDate = DateTime.Now,
            IdCustomer = customerId,
            IdsProducts = new List<Guid> { productId1, productId2 }
        };

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync(company);
        
        _companyRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync(company); // Using company as customer for simplicity
        
        _productRepositoryMock.Setup(x => x.GetByIdAsync(productId1))
            .ReturnsAsync(product1);
        
        _productRepositoryMock.Setup(x => x.GetByIdAsync(productId2))
            .ReturnsAsync(product2);
        
        _saleRepositoryMock.Setup(x => x.AddAsync(It.IsAny<Sale>()))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.IsType<Guid>(result);
        _saleRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Sale>()), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.AtLeastOnce);
    }

    [Fact]
    public async Task CreateSaleCommandHandlerCompanyNotFound()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var customerId = Guid.NewGuid();
        var productId = Guid.NewGuid();

        var command = new CreateSaleCommand
        {
            Quantity = 1,
            TotalPrice = 100.0m,
            TotalTax = 5.0m,
            SaleType = Core.Enums.SaleType.Unitary,
            PaymentType = Core.Enums.PaymentType.CreditCard,
            DeliveryDate = DateTime.Now.AddDays(7),
            SaleDate = DateTime.Now,
            PaymentDate = DateTime.Now,
            IdCustomer = customerId,
            IdsProducts = new List<Guid> { productId }
        };

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync((Company?)null);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _saleRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Sale>()), Times.Never);
    }

    [Fact]
    public async Task CreateSaleCommandHandlerCustomerNotFound()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var customerId = Guid.NewGuid();
        var productId = Guid.NewGuid();

        var companyAddress = new CompanyAddress(
            "Test Street",
            "123",
            "Apt 1",
            "Test Neighborhood",
            "Test District",
            "Test City",
            "Test Country",
            "12345-678",
            "-23.5505",
            "-46.6333"
        );
        var company = Company.Create(
            "Test Company",
            "12345678901234",
            "test@company.com",
            "Test Description",
            "123456789",
            companyAddress);

        var command = new CreateSaleCommand
        {
            Quantity = 1,
            TotalPrice = 100.0m,
            TotalTax = 5.0m,
            SaleType = Core.Enums.SaleType.Unitary,
            PaymentType = Core.Enums.PaymentType.CreditCard,
            DeliveryDate = DateTime.Now.AddDays(7),
            SaleDate = DateTime.Now,
            PaymentDate = DateTime.Now,
            IdCustomer = customerId,
            IdsProducts = new List<Guid> { productId }
        };

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync(company);
        
        _companyRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync((Company?)null);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _saleRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Sale>()), Times.Never);
    }

    [Fact]
    public async Task CreateSaleCommandHandlerProductNotFound()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var customerId = Guid.NewGuid();
        var productId = Guid.NewGuid();

        var companyAddress = new CompanyAddress(
            "Test Street",
            "123",
            "Apt 1",
            "Test Neighborhood",
            "Test District",
            "Test City",
            "Test Country",
            "12345-678",
            "-23.5505",
            "-46.6333"
        );
        var company = Company.Create(
            "Test Company",
            "12345678901234",
            "test@company.com",
            "Test Description",
            "123456789",
            companyAddress);

        var command = new CreateSaleCommand
        {
            Quantity = 1,
            TotalPrice = 100.0m,
            TotalTax = 5.0m,
            SaleType = Core.Enums.SaleType.Unitary,
            PaymentType = Core.Enums.PaymentType.CreditCard,
            DeliveryDate = DateTime.Now.AddDays(7),
            SaleDate = DateTime.Now,
            PaymentDate = DateTime.Now,
            IdCustomer = customerId,
            IdsProducts = new List<Guid> { productId }
        };

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync(company);
        
        _companyRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync(company);
        
        _productRepositoryMock.Setup(x => x.GetByIdAsync(productId))
            .ReturnsAsync((Product?)null);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _saleRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Sale>()), Times.Never);
    }
}