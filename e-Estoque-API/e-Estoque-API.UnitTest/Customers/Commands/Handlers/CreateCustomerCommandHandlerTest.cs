using e_Estoque_API.Application.Customers.Commands;
using e_Estoque_API.Application.Customers.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using e_Estoque_API.Domain.ValueObjects;
using Microsoft.Extensions.DependencyInjection;
using Moq;

namespace e_Estoque_API.UnitTest.Customers.Commands.Handlers;

public class CreateCustomerCommandHandlerTest : BaseTest
{
    private readonly Mock<ICustomerRepository> _customerRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly CreateCustomerCommandHandler _handler;

    public CreateCustomerCommandHandlerTest()
    {
        _customerRepositoryMock = new Mock<ICustomerRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new CreateCustomerCommandHandler(_customerRepositoryMock.Object, _messageBusMock.Object);
    }

    [Fact]
    public async Task CreateCustomerCommandHandlerSuccess()
    {
        // Arrange
        var command = new CreateCustomerCommand
        {
            Name = "Valid Customer Name",
            DocId = "12345678901",
            Email = "customer@example.com",
            Description = "Valid Customer Description",
            PhoneNumber = "11999999999",
            CustomerAddress = new CustomerAddress(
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
         };

        _customerRepositoryMock.Setup(x => x.AddAsync(It.IsAny<Customer>()))
            .Returns(Task.CompletedTask);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.NotEqual(Guid.Empty, result);
        _customerRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Customer>()), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.AtLeastOnce);
    }

    [Fact]
    public async Task CreateCustomerCommandHandlerValidationFailure()
    {
        // Arrange
        var command = new CreateCustomerCommand
        {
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

        // Act & Assert
        await Assert.ThrowsAsync<ValidationException>(() => _handler.Handle(command, CancellationToken.None));
    }
}