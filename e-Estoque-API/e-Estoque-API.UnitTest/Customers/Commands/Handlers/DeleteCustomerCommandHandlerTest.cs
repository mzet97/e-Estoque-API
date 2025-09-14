using e_Estoque_API.Application.Customers.Commands;
using e_Estoque_API.Application.Customers.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using e_Estoque_API.Domain.ValueObjects;
using MediatR;
using Moq;

namespace e_Estoque_API.UnitTest.Customers.Commands.Handlers;

public class DeleteCustomerCommandHandlerTest : BaseTest
{
    private readonly Mock<ICustomerRepository> _customerRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly DeleteCustomerCommandHandler _handler;

    public DeleteCustomerCommandHandlerTest()
    {
        _customerRepositoryMock = new Mock<ICustomerRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new DeleteCustomerCommandHandler(_customerRepositoryMock.Object, _messageBusMock.Object);
    }

    [Fact]
    public async Task DeleteCustomerCommandHandlerSuccess()
    {
        // Arrange
        var customerId = Guid.NewGuid();
        var existingCustomer = Customer.Create(
            "Customer Name",
            "12345678901",
            "customer@example.com",
            "Customer Description",
            "11999999999",
            new CustomerAddress(
                "Test Street",
                "123",
                "Complement",
                "Neighborhood",
                "District",
                "Test City",
                "Brazil",
                "12345678",
                "Latitude",
                "Longitude"
            )
        );

        var command = new DeleteCustomerCommand(customerId);

        _customerRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync(existingCustomer);

        _customerRepositoryMock.Setup(x => x.RemoveAsync(existingCustomer.Id))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.Equal(Unit.Value, result);
        _customerRepositoryMock.Verify(x => x.GetByIdAsync(customerId), Times.Once);
        _customerRepositoryMock.Verify(x => x.RemoveAsync(existingCustomer.Id), Times.Once);
    }

    [Fact]
    public async Task DeleteCustomerCommandHandlerCustomerNotFound()
    {
        // Arrange
        var customerId = Guid.NewGuid();
        var command = new DeleteCustomerCommand(customerId);

        _customerRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync((Customer)null);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _customerRepositoryMock.Verify(x => x.GetByIdAsync(customerId), Times.Once);
        _customerRepositoryMock.Verify(x => x.RemoveAsync(It.IsAny<Guid>()), Times.Never);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.Once);
    }
}