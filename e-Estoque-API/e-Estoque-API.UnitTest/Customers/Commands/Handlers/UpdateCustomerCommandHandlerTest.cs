using e_Estoque_API.Application.Customers.Commands;
using e_Estoque_API.Application.Customers.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using e_Estoque_API.Domain.ValueObjects;
using Moq;

namespace e_Estoque_API.UnitTest.Customers.Commands.Handlers;

public class UpdateCustomerCommandHandlerTest : BaseTest
{
    private readonly Mock<ICustomerRepository> _customerRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly UpdateCustomerCommandHandler _handler;

    public UpdateCustomerCommandHandlerTest()
    {
        _customerRepositoryMock = new Mock<ICustomerRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new UpdateCustomerCommandHandler(_customerRepositoryMock.Object, _messageBusMock.Object);
    }

    [Fact]
    public async Task UpdateCustomerCommandHandlerSuccess()
    {
        // Arrange
        var customerId = Guid.NewGuid();
        var existingCustomer = Customer.Create(
            "Old Customer Name",
            "12345678901",
            "old@example.com",
            "Old Description",
            "11888888888",
            new CustomerAddress(
                "Old Street",
                "100",
                "Old Complement",
                "Old Neighborhood",
                "Old District",
                "Old City",
                "Brazil",
                "12345678",
                "OldLatitude",
                "OldLongitude"
            )
        );

        var command = new UpdateCustomerCommand
        {
            Id = customerId,
            Name = "Updated Customer Name",
            DocId = "98765432109",
            Email = "updated@example.com",
            Description = "Updated Description",
            PhoneNumber = "11999999999",
            CustomerAddress = new CustomerAddress(
                "Updated Street",
                "200",
                "Updated Complement",
                "Updated Neighborhood",
                "Updated District",
                "Updated City",
                "Brazil",
                "87654321",
                "UpdatedLatitude",
                "UpdatedLongitude"
            )
        };

        _customerRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync(existingCustomer);

        _customerRepositoryMock.Setup(x => x.UpdateAsync(existingCustomer))
            .Returns(Task.CompletedTask);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.Equal(existingCustomer.Id, result);
        _customerRepositoryMock.Verify(x => x.GetByIdAsync(customerId), Times.Once);
        _customerRepositoryMock.Verify(x => x.UpdateAsync(existingCustomer), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.AtLeastOnce);
    }

    [Fact]
    public async Task UpdateCustomerCommandHandlerNotFound()
    {
        // Arrange
        var customerId = Guid.NewGuid();
        var command = new UpdateCustomerCommand
        {
            Id = customerId,
            Name = "Updated Customer Name",
            DocId = "98765432109",
            Email = "updated@example.com",
            Description = "Updated Description",
            PhoneNumber = "11999999999",
            CustomerAddress = new CustomerAddress(
                "Updated Street",
                "200",
                "Updated Complement",
                "Updated Neighborhood",
                "Updated District",
                "Updated City",
                "Brazil",
                "87654321",
                "UpdatedLatitude",
                "UpdatedLongitude"
            )
        };

        _customerRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync((Customer?)null);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _customerRepositoryMock.Verify(x => x.GetByIdAsync(customerId), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.Once);
    }

    [Fact]
    public async Task UpdateCustomerCommandHandlerValidationFailure()
    {
        // Arrange
        var customerId = Guid.NewGuid();
        var existingCustomer = Customer.Create(
            "Old Customer Name",
            "12345678901",
            "old@example.com",
            "Old Description",
            "11888888888",
            new CustomerAddress(
                "Old Street",
                "100",
                "Old Complement",
                "Old Neighborhood",
                "Old District",
                "Old City",
                "Brazil",
                "12345678",
                "OldLatitude",
                "OldLongitude"
            )
        );

        var command = new UpdateCustomerCommand
        {
            Id = customerId,
            Name = "", // Invalid name
            DocId = "",
            Email = "invalid-email",
            Description = "",
            PhoneNumber = "",
            CustomerAddress = new CustomerAddress(
                "", // Invalid street
                "",
                "",
                "",
                "",
                "",
                "",
                "",
                "",
                ""
            )
        };

        _customerRepositoryMock.Setup(x => x.GetByIdAsync(customerId))
            .ReturnsAsync(existingCustomer);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act & Assert
        await Assert.ThrowsAsync<ValidationException>(() => _handler.Handle(command, CancellationToken.None));
        _customerRepositoryMock.Verify(x => x.GetByIdAsync(customerId), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.Once);
    }
}