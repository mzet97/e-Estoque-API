using e_Estoque_API.Application.Customers.Queries;
using e_Estoque_API.Application.Customers.Queries.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Domain.ValueObjects;
using e_Estoque_API.Infrastructure.MessageBus;
using Moq;
using Xunit;

namespace e_Estoque_API.UnitTest.Customers.Queries.Handlers;

public class GetByIdCustomerQueryHandlerTest : BaseTest
{
    private readonly Mock<ICustomerRepository> _customerRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly GetByICustomerQueryHandler _handler;

    public GetByIdCustomerQueryHandlerTest()
    {
        _customerRepositoryMock = new Mock<ICustomerRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new GetByICustomerQueryHandler(_customerRepositoryMock.Object, _messageBusMock.Object);
    }

    [Fact]
    public async Task GetByIdCustomerQueryHandlerSuccess()
    {
        // Arrange
        var customerId = Guid.NewGuid();
        var customerAddress = new CustomerAddress(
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
        
        var customer = Customer.Create("Test Customer", "12345678901", "test@customer.com", "Test Description", "123456789", customerAddress);
        
        var query = new GetByIdCustomerQuery(customerId);

        _customerRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync(customer);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.True(result.Success);
        Assert.NotNull(result.Data);
        Assert.Equal(customer.Name, result.Data.Name);
        Assert.Equal(customer.Email, result.Data.Email);
        _customerRepositoryMock.Verify(x => x.GetByIdAsync(customerId), Times.Once);
    }

    [Fact]
    public async Task GetByIdCustomerQueryHandlerNotFound()
    {
        // Arrange
        var customerId = Guid.NewGuid();
        var query = new GetByIdCustomerQuery(customerId);

        _customerRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync((Customer?)null);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(query, CancellationToken.None));
        _customerRepositoryMock.Verify(x => x.GetByIdAsync(customerId), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), "noticiation-service"), Times.Once);
    }
}